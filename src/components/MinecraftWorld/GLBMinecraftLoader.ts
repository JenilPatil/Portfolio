import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { WorldPhysicsEngine } from './WorldPhysicsEngine';
import { createParkAnimals } from './VoxelAnimals';

export interface VoxelWorldRig {
  group: THREE.Group;
  physics: WorldPhysicsEngine;
  interactiveObjects: THREE.Object3D[];
  checkProximity: (charPos: THREE.Vector3) => string | null;
  update: (delta: number, time: number) => void;
  isLoaded: boolean;
  spawnPoint: THREE.Vector3;
  worldRadius: number;
}

export function loadGLBMinecraftWorld(onLoaded?: (rig: VoxelWorldRig) => void): VoxelWorldRig {
  const group = new THREE.Group();
  group.name = 'MinecraftGLBWorld';

  const physics = new WorldPhysicsEngine();
  const interactiveObjects: THREE.Object3D[] = [];
  const spawnPoint = new THREE.Vector3(0, 0, 40);

  const goldBlockMat = new THREE.MeshStandardMaterial({
    color: 0xfcee4b,
    metalness: 0.8,
    roughness: 0.25,
    emissive: 0xd4af37,
    emissiveIntensity: 0.4
  });
  const diamondBlockMat = new THREE.MeshStandardMaterial({
    color: 0x4dedf4,
    metalness: 0.6,
    roughness: 0.2,
    emissive: 0x00bcd4,
    emissiveIntensity: 0.5
  });
  const cobbleMat = new THREE.MeshStandardMaterial({ color: 0x787878, roughness: 0.9 });

  const stationsGroup = new THREE.Group();
  group.add(stationsGroup);

  const STATIONS_INFO = [
    { id: 'intro', posRatio: new THREE.Vector3(0, 0, 0.35), title: 'Central Park Plaza' },
    { id: 'education', posRatio: new THREE.Vector3(-0.25, 0, 0.16), title: 'Education Campus' },
    { id: 'skills', posRatio: new THREE.Vector3(0.25, 0, 0.16), title: 'Redstone Tech Lab' },
    { id: 'experience', posRatio: new THREE.Vector3(-0.28, 0, -0.2), title: 'Edso Services HQ' },
    { id: 'projects', posRatio: new THREE.Vector3(0.28, 0, -0.2), title: 'Project City Hub' },
    { id: 'sky-island', posRatio: new THREE.Vector3(0, 0, -0.36), title: 'Grand Fountain & Certs' },
    { id: 'contact', posRatio: new THREE.Vector3(0, 0, 0.08), title: 'Contact Terminal' }
  ];

  let calculatedStations: { id: string; pos: THREE.Vector3; title: string }[] = [];

  const rig: VoxelWorldRig = {
    group,
    physics,
    interactiveObjects,
    isLoaded: false,
    spawnPoint,
    worldRadius: 80,
    checkProximity: (charPos: THREE.Vector3) => {
      for (const st of calculatedStations) {
        if (charPos.distanceTo(st.pos) < 6.0) {
          return st.id;
        }
      }
      return null;
    },
    update: (_delta: number, time: number) => {
      interactiveObjects.forEach((gem, idx) => {
        gem.rotation.y = time * 1.5 + idx;
        gem.rotation.x = Math.sin(time * 2 + idx) * 0.2;
        gem.position.y = 1.8 + Math.sin(time * 2.5 + idx) * 0.15;
      });
    }
  };

  const loader = new GLTFLoader();
  loader.load(
    '/minecraft_park.glb',
    (gltf) => {
      const model = gltf.scene;
      model.name = 'MinecraftParkGLB';

      // 1. Raw measurements
      const rawBox = new THREE.Box3().setFromObject(model);
      const rawSize = new THREE.Vector3();
      rawBox.getSize(rawSize);
      const maxDim = Math.max(rawSize.x, rawSize.z);

      // 2. Scale up so the park spans 110 meters (1:1 Minecraft block scale)
      const targetWorldSpan = 110;
      const scaleFactor = maxDim > 0 ? targetWorldSpan / maxDim : 1;
      model.scale.set(scaleFactor, scaleFactor, scaleFactor);
      model.updateMatrixWorld(true);

      // 3. Find true upper walkway surface inside the GLB
      const centerScaled = new THREE.Vector3();
      const scaledOverallBox = new THREE.Box3().setFromObject(model);
      scaledOverallBox.getCenter(centerScaled);

      let maxPathSurfaceY = -Infinity;
      const worldMeshes: THREE.Object3D[] = [];
      const ladderMeshes: THREE.Object3D[] = [];
      const bellMeshes: { mesh: THREE.Object3D; ringTime: number }[] = [];

      model.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.castShadow = true;
          mesh.receiveShadow = true;

          const nameLower = (mesh.name || '').toLowerCase();
          const matName = Array.isArray(mesh.material)
            ? mesh.material.map((m) => m.name || '').join(' ').toLowerCase()
            : ((mesh.material as THREE.Material)?.name || '').toLowerCase();

          if (nameLower.includes('ladder') || matName.includes('ladder')) {
            ladderMeshes.push(mesh);
          } else if (nameLower.includes('bell') || matName.includes('bell')) {
            const bellEntry = { mesh, ringTime: 0 };
            bellMeshes.push(bellEntry);
            mesh.userData = {
              type: 'bell',
              ring: () => {
                bellEntry.ringTime = 1.5;
              }
            };
            interactiveObjects.push(mesh);
          }

          worldMeshes.push(mesh);

          const box = new THREE.Box3().setFromObject(mesh);
          const sz = new THREE.Vector3();
          box.getSize(sz);
          if (sz.x > 8.0 && sz.z > 8.0 && sz.y < 5.0) {
            if (box.max.y > maxPathSurfaceY) {
              maxPathSurfaceY = box.max.y;
            }
          }
        }
      });

      // Animate ringing bells
      const origUpdate = rig.update;
      rig.update = (delta: number, time: number) => {
        origUpdate(delta, time);
        for (const b of bellMeshes) {
          if (b.ringTime > 0) {
            b.ringTime = Math.max(0, b.ringTime - delta);
            b.mesh.rotation.z = Math.sin(b.ringTime * 28) * 0.25 * (b.ringTime / 1.5);
          } else {
            b.mesh.rotation.z = THREE.MathUtils.lerp(b.mesh.rotation.z, 0, 0.2);
          }
        }
      };

      if (!isFinite(maxPathSurfaceY)) {
        maxPathSurfaceY = scaledOverallBox.min.y + (scaledOverallBox.max.y - scaledOverallBox.min.y) * 0.15;
      }

      // Align model so the walkable ground sits at Y = 0.0
      model.position.x = -centerScaled.x;
      model.position.y = -maxPathSurfaceY;
      model.position.z = -centerScaled.z;
      model.updateMatrixWorld(true);

      rig.worldRadius = targetWorldSpan / 2;

      physics.setWorldMeshes(worldMeshes);
      physics.setLadderMeshes(ladderMeshes);

      // Hide any floating animal/mob meshes baked into the GLB
      const groundCandidates = worldMeshes.filter((m) => {
        const b = new THREE.Box3().setFromObject(m);
        const s = new THREE.Vector3();
        b.getSize(s);
        const n = (m.name || '').toLowerCase();
        return (s.x > 6.0 || s.z > 6.0) && !n.includes('leaf') && !n.includes('leaves') && !n.includes('tree');
      });
      physics.setWorldMeshes(groundCandidates);

      model.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          const b = new THREE.Box3().setFromObject(mesh);
          const s = new THREE.Vector3();
          b.getSize(s);
          const n = (mesh.name || '').toLowerCase();
          const isAnimalNamed = n.includes('cow') || n.includes('sheep') || n.includes('pig') || n.includes('chicken') || n.includes('animal') || n.includes('mob');
          if (isAnimalNamed || (s.x < 3.0 && s.y < 3.0 && s.z < 3.0 && b.min.y > -5)) {
            const center = new THREE.Vector3();
            b.getCenter(center);
            const gY = physics.getGroundHeight(center.x, 1.0, center.z);
            if (b.min.y > gY + 0.35 && b.min.y < gY + 12.0 && !n.includes('lantern') && !n.includes('lamp') && !n.includes('bell') && !n.includes('leaf') && !n.includes('leaves') && !n.includes('tree')) {
              mesh.visible = false;
            }
          }
        }
      });

      physics.setWorldMeshes(worldMeshes);

      const parkAnimals = createParkAnimals(physics);
      group.add(parkAnimals.group);

      const prevUpdate = rig.update;
      rig.update = (delta: number, time: number) => {
        prevUpdate(delta, time);
        parkAnimals.update(delta, time);
      };

      // 4. Solid Ground Floor Barrier (safety net below GLB ground)
      physics.addBoxCollider(
        new THREE.Vector3(-100, -20, -150),
        new THREE.Vector3(100, -10.0, 150),
        'solid',
        'MainParkGroundFloor'
      );

      // Perimeter outer fence boundaries so player stays inside park
      const r = targetWorldSpan * 0.46;
      physics.addBoxCollider(new THREE.Vector3(-r - 10, -2, -r), new THREE.Vector3(-r, 20, r), 'solid', 'FenceWest');
      physics.addBoxCollider(new THREE.Vector3(r, -2, -r), new THREE.Vector3(r + 10, 20, r), 'solid', 'FenceEast');
      physics.addBoxCollider(new THREE.Vector3(-r, -2, -r - 10), new THREE.Vector3(r, 20, -r), 'solid', 'FenceNorth');
      physics.addBoxCollider(new THREE.Vector3(-r, -2, r), new THREE.Vector3(r, 20, r + 10), 'solid', 'FenceSouth');

      group.add(model);

      // 5. Place interactive monoliths in a tight horizontal line near the fountain
      calculatedStations = STATIONS_INFO.map((st, idx) => {
        const posX = (-0.12 + idx * 0.04) * targetWorldSpan;
        const posZ = -0.14 * targetWorldSpan;
        const posY = physics.getGroundHeight(posX, 20, posZ);
        const pos = new THREE.Vector3(posX, posY, posZ);

        const pGroup = new THREE.Group();
        pGroup.position.copy(pos);

        const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), cobbleMat);
        base.position.set(0, 0.6, 0);
        base.castShadow = true;

        const gemGeo = new THREE.BoxGeometry(0.8, 0.8, 0.8);
        const isGold = st.id === 'contact' || st.id === 'sky-island';
        const gem = new THREE.Mesh(gemGeo, isGold ? goldBlockMat : diamondBlockMat);
        gem.position.set(0, 1.8, 0);
        gem.userData = { stationId: st.id, title: st.title };

        // Wooden Sign Plate (Minecraft Oak Sign)
        const signCanvas = document.createElement('canvas');
        signCanvas.width = 256;
        signCanvas.height = 96;
        const ctx = signCanvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#9c7848';
          ctx.fillRect(0, 0, 256, 96);
          ctx.strokeStyle = '#5c4020';
          ctx.lineWidth = 8;
          ctx.strokeRect(4, 4, 248, 88);
          ctx.fillStyle = '#1e140a';
          ctx.font = 'bold 28px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const label = st.id === 'welcome' ? 'PARK' : st.id.toUpperCase();
          ctx.fillText(label, 128, 48);
        }
        const signTex = new THREE.CanvasTexture(signCanvas);
        const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.85 });
        const signBoard = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.5, 0.08), signMat);
        signBoard.position.set(0, 1.15, 0.65);

        // Vertical Minecraft Beacon Beam so all 7 stations are clearly visible
        const beamMat = new THREE.MeshBasicMaterial({
          color: isGold ? 0xfacc15 : 0x38bdf8,
          transparent: true,
          opacity: 0.28,
          depthWrite: false
        });
        const beam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 18, 0.28), beamMat);
        beam.position.set(0, 11.2, 0);

        pGroup.add(base, gem, signBoard, beam);
        stationsGroup.add(pGroup);
        interactiveObjects.push(gem);

        return { id: st.id, pos, title: st.title };
      });

      // 6. Spawn character on the open entrance pathway ground (not on tower roof)
      const spawnX = 0;
      const spawnZ = targetWorldSpan * 0.22;
      const spawnY = physics.getGroundHeight(spawnX, 1.5, spawnZ);
      spawnPoint.set(spawnX, spawnY, spawnZ);
      rig.isLoaded = true;

      if (onLoaded) onLoaded(rig);
    },
    undefined,
    (err) => {
      console.error('Error loading /minecraft_park.glb:', err);
    }
  );

  return rig;
}

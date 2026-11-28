import * as THREE from 'three';
import { createModernGlassBedroom, createWatersideDockHut } from './VoxelHouses';
import { WorldPhysicsEngine } from './WorldPhysicsEngine';

export interface VoxelWorldBuilderRig {
  group: THREE.Group;
  physics: WorldPhysicsEngine;
  update: (delta: number, time: number) => void;
  interactiveObjects: THREE.Object3D[];
  checkProximity: (charPos: THREE.Vector3) => string | null;
}

export function createVoxelWorld(): VoxelWorldBuilderRig {
  const group = new THREE.Group();
  group.name = 'VoxelWorld';

  const physics = new WorldPhysicsEngine();
  const interactiveObjects: THREE.Object3D[] = [];

  // --- 1. Shared Voxel Materials (Minecraft Palette) ---
  const grassTopMat = new THREE.MeshStandardMaterial({ color: 0x5c8e32, roughness: 0.85 });
  const dirtMat = new THREE.MeshStandardMaterial({ color: 0x866043, roughness: 0.95 });
  const woodPlankMat = new THREE.MeshStandardMaterial({ color: 0x9c724a, roughness: 0.8 });
  const woodLogMat = new THREE.MeshStandardMaterial({ color: 0x66472b, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3e761c, roughness: 0.75, transparent: true, opacity: 0.95 });
  const cobblestoneMat = new THREE.MeshStandardMaterial({ color: 0x787878, roughness: 0.9 });
  const stoneBrickMat = new THREE.MeshStandardMaterial({ color: 0x8a8a8a, roughness: 0.85 });
  const redRoofMat = new THREE.MeshStandardMaterial({ color: 0xa83232, roughness: 0.8 });
  const blueRoofMat = new THREE.MeshStandardMaterial({ color: 0x2a59a8, roughness: 0.8 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xdff0ff, transparent: true, opacity: 0.5, roughness: 0.1, transmission: 0.7 });
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x2c68c2, transparent: true, opacity: 0.82, roughness: 0.1 });
  const goldBlockMat = new THREE.MeshStandardMaterial({ color: 0xfcee4b, metalness: 0.8, roughness: 0.25, emissive: 0xd4af37, emissiveIntensity: 0.3 });
  const diamondBlockMat = new THREE.MeshStandardMaterial({ color: 0x4dedf4, metalness: 0.6, roughness: 0.2, emissive: 0x00bcd4, emissiveIntensity: 0.4 });
  const redstoneBlockMat = new THREE.MeshStandardMaterial({ color: 0xe82c2c, emissive: 0xff0000, emissiveIntensity: 0.5, roughness: 0.3 });

  // Helper to build blocky voxel trees and register their trunks as colliders
  function buildVoxelTree(x: number, y: number, z: number, height = 4) {
    const tree = new THREE.Group();
    tree.position.set(x, y, z);

    const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.8, height, 0.8), woodLogMat);
    trunk.position.set(0, height / 2, 0);
    trunk.castShadow = true;
    tree.add(trunk);

    const leaf1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.2, 3.2), leafMat);
    leaf1.position.set(0, height - 0.4, 0);
    const leaf2 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.2, 2.4), leafMat);
    leaf2.position.set(0, height + 0.6, 0);
    const leaf3 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 1.4), leafMat);
    leaf3.position.set(0, height + 1.6, 0);
    leaf1.castShadow = leaf2.castShadow = leaf3.castShadow = true;
    tree.add(leaf1, leaf2, leaf3);

    group.add(tree);

    // Register tree trunk collider
    physics.addBoxCollider(
      new THREE.Vector3(x - 0.4, y, z - 0.4),
      new THREE.Vector3(x + 0.4, y + height, z + 0.4),
      'solid',
      'Tree'
    );
  }

  // Helper to build voxel house
  function buildVoxelHouse(x: number, y: number, z: number, w = 6, h = 5, d = 7, roofColor = redRoofMat) {
    const houseGroup = new THREE.Group();
    houseGroup.position.set(x, y, z);

    const foundation = new THREE.Mesh(new THREE.BoxGeometry(w, 1, d), cobblestoneMat);
    foundation.position.set(0, 0.5, 0);
    foundation.receiveShadow = true;
    foundation.castShadow = true;
    houseGroup.add(foundation);

    const walls = new THREE.Mesh(new THREE.BoxGeometry(w - 0.4, h - 1, d - 0.4), woodPlankMat);
    walls.position.set(0, (h - 1) / 2 + 1, 0);
    walls.castShadow = true;
    walls.receiveShadow = true;
    houseGroup.add(walls);

    // Corner Log Pillars
    const pillarGeo = new THREE.BoxGeometry(1, h + 0.2, 1);
    const p1 = new THREE.Mesh(pillarGeo, woodLogMat);
    p1.position.set(-w / 2 + 0.4, (h + 0.2) / 2, -d / 2 + 0.4);
    const p2 = new THREE.Mesh(pillarGeo, woodLogMat);
    p2.position.set(w / 2 - 0.4, (h + 0.2) / 2, -d / 2 + 0.4);
    const p3 = new THREE.Mesh(pillarGeo, woodLogMat);
    p3.position.set(-w / 2 + 0.4, (h + 0.2) / 2, d / 2 - 0.4);
    const p4 = new THREE.Mesh(pillarGeo, woodLogMat);
    p4.position.set(w / 2 - 0.4, (h + 0.2) / 2, d / 2 - 0.4);
    p1.castShadow = p2.castShadow = p3.castShadow = p4.castShadow = true;
    houseGroup.add(p1, p2, p3, p4);

    // Pitched Voxel Roof
    const roofLayers = Math.ceil(w / 2) + 1;
    for (let r = 0; r < roofLayers; r++) {
      const rw = w + 1.2 - r * 1.4;
      const rd = d + 0.8;
      const rMesh = new THREE.Mesh(new THREE.BoxGeometry(Math.max(1, rw), 0.7, rd), roofColor);
      rMesh.position.set(0, h + 0.35 + r * 0.7, 0);
      rMesh.castShadow = true;
      houseGroup.add(rMesh);
    }

    group.add(houseGroup);

    // Register house solid collider
    physics.addBoxCollider(
      new THREE.Vector3(x - w / 2, y, z - d / 2),
      new THREE.Vector3(x + w / 2, y + h, z + d / 2),
      'solid',
      'House'
    );

    return houseGroup;
  }

  // --- 2. Build Open Terrain, Grass, Waterscape & Boardwalk ---
  const groundGeo = new THREE.BoxGeometry(320, 2, 400);
  const groundMesh = new THREE.Mesh(groundGeo, dirtMat);
  groundMesh.position.set(0, -1, -120);
  groundMesh.receiveShadow = true;
  group.add(groundMesh);

  const grassTopGeo = new THREE.BoxGeometry(320, 0.4, 400);
  const grassTopMesh = new THREE.Mesh(grassTopGeo, grassTopMat);
  grassTopMesh.position.set(0, 0.2, -120);
  grassTopMesh.receiveShadow = true;
  group.add(grassTopMesh);

  // Large Scenic Lake (Matching Reference 1)
  const lakeGeo = new THREE.BoxGeometry(160, 0.6, 70);
  const lakeMesh = new THREE.Mesh(lakeGeo, waterMat);
  lakeMesh.position.set(20, 0.15, 12);
  group.add(lakeMesh);
  physics.addBoxCollider(
    new THREE.Vector3(20 - 80, -2, 12 - 35),
    new THREE.Vector3(20 + 80, 0.35, 12 + 35),
    'water',
    'Scenic Lake'
  );

  // River
  const riverGeo = new THREE.BoxGeometry(240, 0.6, 18);
  const riverMesh = new THREE.Mesh(riverGeo, waterMat);
  riverMesh.position.set(0, 0.1, -30);
  group.add(riverMesh);
  physics.addBoxCollider(
    new THREE.Vector3(-120, -2, -39),
    new THREE.Vector3(120, 0.35, -21),
    'water',
    'River'
  );

  // Broad Yellow Wooden Boardwalk Pier (Matching Reference 1 foreground)
  const mainBoardwalkGeo = new THREE.BoxGeometry(7.0, 0.4, 38.0);
  const mainBoardwalkMat = new THREE.MeshStandardMaterial({ color: 0xdfa13d, roughness: 0.75 });
  const mainBoardwalk = new THREE.Mesh(mainBoardwalkGeo, mainBoardwalkMat);
  mainBoardwalk.position.set(6, 0.35, 12);
  mainBoardwalk.castShadow = mainBoardwalk.receiveShadow = true;
  group.add(mainBoardwalk);

  physics.addBoxCollider(
    new THREE.Vector3(6 - 3.5, 0, 12 - 19),
    new THREE.Vector3(6 + 3.5, 0.55, 12 + 19),
    'solid',
    'Main Boardwalk'
  );

  // Wooden Arch Bridge across river with walk steps
  const bridge = new THREE.Group();
  bridge.position.set(4, 0.6, -30);
  const bridgePlanks = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.5, 20), woodPlankMat);
  bridgePlanks.castShadow = bridgePlanks.receiveShadow = true;
  const bridgeFenceL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.2, 20), woodLogMat);
  bridgeFenceL.position.set(-2.85, 0.6, 0);
  const bridgeFenceR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.2, 20), woodLogMat);
  bridgeFenceR.position.set(2.85, 0.6, 0);
  bridge.add(bridgePlanks, bridgeFenceL, bridgeFenceR);
  group.add(bridge);

  physics.addBoxCollider(
    new THREE.Vector3(4 - 3.0, 0, -30 - 10),
    new THREE.Vector3(4 + 3.0, 0.85, -30 + 10),
    'solid',
    'Wooden River Bridge'
  );

  // --- 3. DISTRICT 1: Authentic Minecraft Village Houses (Matching References) ---
  // A. Reference 2: Modern 2-Storey Glass Bedroom Villa
  const modernGlassHouse = createModernGlassBedroom(-14, 0, 6, Math.PI / 6);
  group.add(modernGlassHouse);
  physics.addBoxCollider(
    new THREE.Vector3(-18, 0, 2),
    new THREE.Vector3(-10, 7, 10),
    'solid',
    'Modern Glass Bedroom Villa'
  );

  // B. Reference 1: Waterside Dock Hut with Thatch Roof & Pier
  const dockHut = createWatersideDockHut(18, 0, -2, -Math.PI / 12);
  group.add(dockHut);
  physics.addBoxCollider(
    new THREE.Vector3(14, 0, -6),
    new THREE.Vector3(22, 6, 2),
    'solid',
    'Dock Hut'
  );

  const dockHut2 = createWatersideDockHut(2, 0, -14, Math.PI / 4);
  group.add(dockHut2);
  physics.addBoxCollider(
    new THREE.Vector3(-2, 0, -18),
    new THREE.Vector3(6, 6, -10),
    'solid',
    'Village Hut 2'
  );

  buildVoxelHouse(-16, 0, -18, 7, 5, 8, redRoofMat);
  buildVoxelHouse(16, 0, -18, 7, 5, 8, blueRoofMat);

  // Dense Village & Forest Trees
  buildVoxelTree(-6, 0, 18, 4.5);
  buildVoxelTree(22, 0, 14, 5.5);
  buildVoxelTree(-24, 0, -2, 5.0);
  buildVoxelTree(26, 0, -16, 5.0);
  buildVoxelTree(-8, 0, -8, 4.0);
  buildVoxelTree(8, 0, -6, 4.5);
  buildVoxelTree(-20, 0, 12, 5.0);
  buildVoxelTree(-26, 0, 22, 6.0);
  buildVoxelTree(28, 0, 24, 5.5);
  buildVoxelTree(32, 0, -8, 5.0);

  // --- 4. DISTRICT 2: Educational University Campus (Z: -35 -> -60) ---
  const campus = new THREE.Group();
  campus.position.set(-16, 0, -48);
  const mainHall = new THREE.Mesh(new THREE.BoxGeometry(18, 10, 14), stoneBrickMat);
  mainHall.position.set(0, 5, 0);
  mainHall.castShadow = true;
  const tower = new THREE.Mesh(new THREE.BoxGeometry(5, 18, 5), cobblestoneMat);
  tower.position.set(0, 9, 7);
  tower.castShadow = true;
  const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(3.5, 5, 4), redRoofMat);
  towerRoof.position.set(0, 20.5, 7);
  towerRoof.rotation.y = Math.PI / 4;
  campus.add(mainHall, tower, towerRoof);
  group.add(campus);

  physics.addBoxCollider(
    new THREE.Vector3(-25, 0, -55),
    new THREE.Vector3(-7, 12, -41),
    'solid',
    'University Campus'
  );

  buildVoxelTree(14, 0, -42, 5);
  buildVoxelTree(18, 0, -52, 6);

  // --- 5. DISTRICT 3: Technology Lab & Redstone Workshop (Z: -65 -> -95) ---
  const techLab = new THREE.Group();
  techLab.position.set(16, 0, -78);
  const labBuilding = new THREE.Mesh(new THREE.BoxGeometry(16, 8, 16), stoneBrickMat);
  labBuilding.position.set(0, 4, 0);
  labBuilding.castShadow = true;

  const serverBlock1 = new THREE.Mesh(new THREE.BoxGeometry(2, 4, 1.5), redstoneBlockMat);
  serverBlock1.position.set(-3, 2, 9);
  const serverBlock2 = new THREE.Mesh(new THREE.BoxGeometry(2, 4, 1.5), diamondBlockMat);
  serverBlock2.position.set(0, 2, 9);
  const serverBlock3 = new THREE.Mesh(new THREE.BoxGeometry(2, 4, 1.5), goldBlockMat);
  serverBlock3.position.set(3, 2, 9);

  techLab.add(labBuilding, serverBlock1, serverBlock2, serverBlock3);
  group.add(techLab);

  physics.addBoxCollider(
    new THREE.Vector3(8, 0, -86),
    new THREE.Vector3(24, 9, -70),
    'solid',
    'Technology Lab'
  );

  // --- 6. DISTRICT 4: Enterprise Business District — Edso Services HQ (Z: -100 -> -130) ---
  const corporateHQ = new THREE.Group();
  corporateHQ.position.set(-18, 0, -112);
  const hqTower = new THREE.Mesh(new THREE.BoxGeometry(16, 22, 16), stoneBrickMat);
  hqTower.position.set(0, 11, 0);
  hqTower.castShadow = true;
  const glassFacade = new THREE.Mesh(new THREE.BoxGeometry(16.2, 18, 12), glassMat);
  glassFacade.position.set(0, 11, 0);
  corporateHQ.add(hqTower, glassFacade);
  group.add(corporateHQ);

  physics.addBoxCollider(
    new THREE.Vector3(-26, 0, -120),
    new THREE.Vector3(-10, 23, -104),
    'solid',
    'Edso Services HQ'
  );

  // --- 7. DISTRICT 5: Project City (Service Hub & VoyageVilla) (Z: -135 -> -175) ---
  const serviceHubCenter = new THREE.Group();
  serviceHubCenter.position.set(18, 0, -142);
  const shMain = new THREE.Mesh(new THREE.BoxGeometry(18, 9, 16), stoneBrickMat);
  shMain.position.set(0, 4.5, 0);
  shMain.castShadow = true;
  const shSign = new THREE.Mesh(new THREE.BoxGeometry(12, 2.5, 1.2), goldBlockMat);
  shSign.position.set(0, 10, 7.5);
  serviceHubCenter.add(shMain, shSign);
  group.add(serviceHubCenter);

  physics.addBoxCollider(
    new THREE.Vector3(9, 0, -150),
    new THREE.Vector3(27, 10, -134),
    'solid',
    'Service Hub Center'
  );

  const voyageVilla = new THREE.Group();
  voyageVilla.position.set(-18, 0, -168);
  const vvHouse = new THREE.Mesh(new THREE.BoxGeometry(16, 8, 14), woodPlankMat);
  vvHouse.position.set(0, 4, 0);
  vvHouse.castShadow = true;
  const vvPool = new THREE.Mesh(new THREE.BoxGeometry(12, 0.5, 10), waterMat);
  vvPool.position.set(0, 0.3, 12);
  voyageVilla.add(vvHouse, vvPool);
  group.add(voyageVilla);

  physics.addBoxCollider(
    new THREE.Vector3(-26, 0, -175),
    new THREE.Vector3(-10, 9, -161),
    'solid',
    'VoyageVilla Resort'
  );

  // --- 8. DISTRICT 6: Sky Island Archipelago & Navigable Stairways (Z: -200 -> -240, Y: +16 -> +28) ---
  const balloonMeshes: THREE.Group[] = [];

  function buildSkyIsland(x: number, y: number, z: number, w: number, d: number) {
    const island = new THREE.Group();
    island.position.set(x, y, z);
    const top = new THREE.Mesh(new THREE.BoxGeometry(w, 1.5, d), grassTopMat);
    top.position.set(0, 0, 0);
    top.castShadow = top.receiveShadow = true;
    const baseCone = new THREE.Mesh(new THREE.BoxGeometry(w - 2, 4, d - 2), dirtMat);
    baseCone.position.set(0, -2.5, 0);
    island.add(top, baseCone);
    group.add(island);

    // Collider for floating landmass
    physics.addBoxCollider(
      new THREE.Vector3(x - w / 2, y - 0.75, z - d / 2),
      new THREE.Vector3(x + w / 2, y + 0.75, z + d / 2),
      'solid',
      'Sky Island'
    );
  }

  buildSkyIsland(0, 14, -200, 20, 20);
  buildSkyIsland(14, 22, -225, 24, 24);
  buildSkyIsland(-14, 20, -235, 18, 18);

  // Navigable Stair Ramp up to Sky Island
  for (let step = 0; step < 28; step++) {
    const rampStep = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.5, 2.0), woodPlankMat);
    const stepX = Math.sin(step * 0.25) * 4;
    const stepY = 0.25 + step * 0.5;
    const stepZ = -180 - step * 1.8;
    rampStep.position.set(stepX, stepY, stepZ);
    rampStep.castShadow = rampStep.receiveShadow = true;
    group.add(rampStep);

    physics.addBoxCollider(
      new THREE.Vector3(stepX - 1.75, stepY - 0.25, stepZ - 1.0),
      new THREE.Vector3(stepX + 1.75, stepY + 0.25, stepZ + 1.0),
      'solid',
      'Sky Ascent Ramp'
    );
  }

  function buildHotAirBalloon(x: number, y: number, z: number, colorMat: THREE.Material) {
    const bGroup = new THREE.Group();
    bGroup.position.set(x, y, z);
    const env = new THREE.Mesh(new THREE.BoxGeometry(6, 7, 6), colorMat);
    env.position.set(0, 0, 0);
    env.castShadow = true;
    bGroup.add(env);
    const bsk = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 1.6), woodPlankMat);
    bsk.position.set(0, -4.5, 0);
    bsk.castShadow = true;
    bGroup.add(bsk);
    group.add(bGroup);
    balloonMeshes.push(bGroup);
  }

  buildHotAirBalloon(-8, 30, -220, redRoofMat);
  buildHotAirBalloon(10, 34, -240, blueRoofMat);

  // --- 9. DISTRICT 7: Destination Observatory & Golden Beacon (Z: -260, Y: +12) ---
  const destination = new THREE.Group();
  destination.position.set(0, 11, -260);
  const destPlatform = new THREE.Mesh(new THREE.BoxGeometry(20, 2, 20), stoneBrickMat);
  destPlatform.position.set(0, 0, 0);
  destPlatform.receiveShadow = true;
  const beaconPyramid = new THREE.Mesh(new THREE.BoxGeometry(6, 1.5, 6), diamondBlockMat);
  beaconPyramid.position.set(0, 1.5, 0);
  const beaconCore = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), goldBlockMat);
  beaconCore.position.set(0, 3, 0);
  destination.add(destPlatform, beaconPyramid, beaconCore);
  group.add(destination);

  physics.addBoxCollider(
    new THREE.Vector3(-10, 10, -270),
    new THREE.Vector3(10, 12, -250),
    'solid',
    'Destination Platform'
  );

  // --- 10. Interactive Voxel Monolith Pedestals ---
  const STATIONS_POSITIONS = [
    { id: 'intro', pos: new THREE.Vector3(2.5, 0, -10), title: 'Village Center' },
    { id: 'education', pos: new THREE.Vector3(6.5, 0.5, -35), title: 'Academy Campus' },
    { id: 'skills', pos: new THREE.Vector3(-6.5, 2, -65), title: 'Tech Lab' },
    { id: 'experience', pos: new THREE.Vector3(4.5, 3, -100), title: 'Edso Services HQ' },
    { id: 'projects', pos: new THREE.Vector3(8.5, 2, -135), title: 'Project City' },
    { id: 'sky-island', pos: new THREE.Vector3(6.5, 23, -225), title: 'Sky Island' },
    { id: 'contact', pos: new THREE.Vector3(2.5, 12, -260), title: 'Destination Beacon' }
  ];

  STATIONS_POSITIONS.forEach((st) => {
    const pGroup = new THREE.Group();
    pGroup.position.copy(st.pos);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), cobblestoneMat);
    base.position.set(0, 0.6, 0);
    base.castShadow = true;

    const gemGeo = new THREE.BoxGeometry(0.8, 0.8, 0.8);
    const isGold = st.id === 'contact' || st.id === 'sky-island';
    const gem = new THREE.Mesh(gemGeo, isGold ? goldBlockMat : diamondBlockMat);
    gem.position.set(0, 1.8, 0);
    gem.userData = { stationId: st.id, title: st.title };

    pGroup.add(base, gem);
    group.add(pGroup);
    interactiveObjects.push(gem);
  });

  return {
    group,
    physics,
    interactiveObjects,
    checkProximity: (charPos: THREE.Vector3) => {
      for (const st of STATIONS_POSITIONS) {
        if (charPos.distanceTo(st.pos) < 6.5) {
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

      balloonMeshes.forEach((b, idx) => {
        b.position.y += Math.sin(time * 1.8 + idx) * 0.015;
        b.rotation.y = Math.sin(time * 0.5 + idx) * 0.05;
      });
    }
  };
}

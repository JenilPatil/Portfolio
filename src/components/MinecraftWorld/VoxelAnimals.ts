import * as THREE from 'three';
import { WorldPhysicsEngine } from './WorldPhysicsEngine';

export type AnimalType = 'sheep' | 'cow' | 'pig' | 'chicken' | 'wolf' | 'llama';

interface AnimalInstance {
  group: THREE.Group;
  legs: THREE.Object3D[];
  head: THREE.Object3D;
  origin: THREE.Vector3;
  angle: number;
  speed: number;
  phase: number;
  wanderRadius: number;
}

export interface AnimalManager {
  group: THREE.Group;
  update: (delta: number, time: number) => void;
}

function buildAnimalMesh(type: AnimalType): { group: THREE.Group; legs: THREE.Object3D[]; head: THREE.Object3D } {
  const group = new THREE.Group();
  const legs: THREE.Object3D[] = [];
  let head: THREE.Object3D = new THREE.Group();

  if (type === 'sheep') {
    const woolMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xebbe9b, roughness: 0.85 });
    const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const noseMat = new THREE.MeshBasicMaterial({ color: 0xf472b6 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.65, 1.05), woolMat);
    body.position.set(0, 0.7, 0);
    body.castShadow = true;
    group.add(body);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.85, 0.6);
    const hMesh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.5), skinMat);
    hMesh.castShadow = true;
    const headWool = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.42), woolMat);
    headWool.position.set(0, 0.18, -0.06);
    const eyeLW = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.03), eyeWhiteMat);
    eyeLW.position.set(-0.14, 0.04, 0.25);
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.04), eyeMat);
    eyeL.position.set(-0.15, 0.04, 0.255);
    const eyeRW = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.03), eyeWhiteMat);
    eyeRW.position.set(0.14, 0.04, 0.25);
    const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.04), eyeMat);
    eyeR.position.set(0.15, 0.04, 0.255);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.03), noseMat);
    mouth.position.set(0, -0.11, 0.25);
    headGroup.add(hMesh, headWool, eyeLW, eyeL, eyeRW, eyeR, mouth);
    group.add(headGroup);
    head = headGroup;

    const legGeo = new THREE.BoxGeometry(0.18, 0.45, 0.18);
    [[-0.2, -0.32], [0.2, -0.32], [-0.2, 0.32], [0.2, 0.32]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, skinMat);
      leg.position.set(lx, 0.225, lz);
      leg.castShadow = true;
      group.add(leg);
      legs.push(leg);
    });
  } else if (type === 'cow') {
    const brownMat = new THREE.MeshStandardMaterial({ color: 0x4a3222, roughness: 0.85 });
    const patchMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 });
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.6 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.7, 1.2), brownMat);
    body.position.set(0, 0.78, 0);
    body.castShadow = true;
    const patch = new THREE.Mesh(new THREE.BoxGeometry(0.77, 0.35, 0.45), patchMat);
    patch.position.set(0, 0.82, 0.1);
    group.add(body, patch);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.95, 0.68);
    const hMesh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.45), brownMat);
    const cowEyeW = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const cowEyeB = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const cEyeL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.04), cowEyeW);
    cEyeL.position.set(-0.15, 0.08, 0.23);
    const cPupL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.05), cowEyeB);
    cPupL.position.set(-0.16, 0.08, 0.235);
    const cEyeR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.04), cowEyeW);
    cEyeR.position.set(0.15, 0.08, 0.23);
    const cPupR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.05), cowEyeB);
    cPupR.position.set(0.16, 0.08, 0.235);
    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), patchMat);
    muzzle.position.set(0, -0.1, 0.24);
    const hornL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.08), hornMat);
    hornL.position.set(-0.22, 0.28, 0);
    const hornR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.08), hornMat);
    hornR.position.set(0.22, 0.28, 0);
    headGroup.add(hMesh, cEyeL, cPupL, cEyeR, cPupR, muzzle, hornL, hornR);
    group.add(headGroup);
    head = headGroup;

    const legGeo = new THREE.BoxGeometry(0.2, 0.5, 0.2);
    [[-0.22, -0.38], [0.22, -0.38], [-0.22, 0.38], [0.22, 0.38]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, brownMat);
      leg.position.set(lx, 0.25, lz);
      leg.castShadow = true;
      group.add(leg);
      legs.push(leg);
    });
  } else if (type === 'pig') {
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf4a4b8, roughness: 0.8 });
    const snoutMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.75 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.52, 0.9), pinkMat);
    body.position.set(0, 0.55, 0);
    body.castShadow = true;
    group.add(body);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.68, 0.52);
    const hMesh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), pinkMat);
    const pigEyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const pEyeL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.04), pigEyeMat);
    pEyeL.position.set(-0.14, 0.06, 0.23);
    const pEyeR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.04), pigEyeMat);
    pEyeR.position.set(0.14, 0.06, 0.23);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.1), snoutMat);
    snout.position.set(0, -0.05, 0.24);
    headGroup.add(hMesh, pEyeL, pEyeR, snout);
    group.add(headGroup);
    head = headGroup;

    const legGeo = new THREE.BoxGeometry(0.16, 0.32, 0.16);
    [[-0.18, -0.28], [0.18, -0.28], [-0.18, 0.28], [0.18, 0.28]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, pinkMat);
      leg.position.set(lx, 0.16, lz);
      leg.castShadow = true;
      group.add(leg);
      legs.push(leg);
    });
  } else if (type === 'chicken') {
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6 });
    const combMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.7 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.48), whiteMat);
    body.position.set(0, 0.38, 0);
    body.castShadow = true;
    group.add(body);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.58, 0.22);
    const hMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.24), whiteMat);
    const beak = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.12), beakMat);
    beak.position.set(0, -0.02, 0.16);
    const comb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.12), combMat);
    comb.position.set(0, 0.16, 0.02);
    headGroup.add(hMesh, beak, comb);
    group.add(headGroup);
    head = headGroup;

    const legGeo = new THREE.BoxGeometry(0.08, 0.22, 0.08);
    [[-0.1, 0], [0.1, 0]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, beakMat);
      leg.position.set(lx, 0.11, lz);
      group.add(leg);
      legs.push(leg);
    });
  } else if (type === 'llama') {
    const llamaMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 });
    const carpetMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.7 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.65, 1.15), llamaMat);
    body.position.set(0, 0.85, 0);
    body.castShadow = true;
    const carpet = new THREE.Mesh(new THREE.BoxGeometry(0.71, 0.35, 0.65), carpetMat);
    carpet.position.set(0, 0.92, 0);
    group.add(body, carpet);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.35, 0.5);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.6, 0.36), llamaMat);
    neck.position.set(0, -0.15, 0);
    const hMesh = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.36, 0.48), llamaMat);
    hMesh.position.set(0, 0.22, 0.1);
    const earL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.08), llamaMat);
    earL.position.set(-0.14, 0.46, 0);
    const earR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.08), llamaMat);
    earR.position.set(0.14, 0.46, 0);
    const lEyeL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.04), eyeMat);
    lEyeL.position.set(-0.14, 0.24, 0.35);
    const lEyeR = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.04), eyeMat);
    lEyeR.position.set(0.14, 0.24, 0.35);
    headGroup.add(neck, hMesh, earL, earR, lEyeL, lEyeR);
    group.add(headGroup);
    head = headGroup;

    const legGeo = new THREE.BoxGeometry(0.18, 0.55, 0.18);
    [[-0.2, -0.36], [0.2, -0.36], [-0.2, 0.36], [0.2, 0.36]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, llamaMat);
      leg.position.set(lx, 0.275, lz);
      leg.castShadow = true;
      group.add(leg);
      legs.push(leg);
    });
  } else {
    // Wolf / Dog
    const furMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 });
    const collarMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.8), furMat);
    body.position.set(0, 0.5, 0);
    body.castShadow = true;
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.12), collarMat);
    collar.position.set(0, 0.55, 0.36);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.4), furMat);
    tail.position.set(0, 0.58, -0.52);
    tail.rotation.x = 0.5;
    group.add(body, collar, tail);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.62, 0.48);
    const hMesh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), furMat);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.16), furMat);
    snout.position.set(0, -0.08, 0.24);
    const wEyeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.04), eyeMat);
    wEyeL.position.set(-0.1, 0.06, 0.19);
    const wEyeR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.04), eyeMat);
    wEyeR.position.set(0.1, 0.06, 0.19);
    const earL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.06), furMat);
    earL.position.set(-0.12, 0.24, 0);
    const earR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.06), furMat);
    earR.position.set(0.12, 0.24, 0);
    headGroup.add(hMesh, snout, wEyeL, wEyeR, earL, earR);
    group.add(headGroup);
    head = headGroup;

    const legGeo = new THREE.BoxGeometry(0.14, 0.34, 0.14);
    [[-0.14, -0.26], [0.14, -0.26], [-0.14, 0.26], [0.14, 0.26]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, furMat);
      leg.position.set(lx, 0.17, lz);
      leg.castShadow = true;
      group.add(leg);
      legs.push(leg);
    });
  }

  group.scale.setScalar(1.35);
  return { group, legs, head };
}

export function createParkAnimals(physics?: WorldPhysicsEngine): AnimalManager {
  const group = new THREE.Group();
  group.name = 'MinecraftParkAnimals';

  const specs: { type: AnimalType; x: number; z: number }[] = [
    { type: 'sheep', x: -12, z: 10 },
    { type: 'sheep', x: 14, z: -8 },
    { type: 'cow', x: -18, z: -14 },
    { type: 'cow', x: 16, z: 14 },
    { type: 'pig', x: -8, z: -20 },
    { type: 'pig', x: 10, z: 22 },
    { type: 'chicken', x: -5, z: 16 },
    { type: 'chicken', x: 8, z: -16 },
    { type: 'wolf', x: -14, z: 2 }
  ];

  const animals: AnimalInstance[] = specs.map((spec, idx) => {
    const built = buildAnimalMesh(spec.type);
    const y = physics ? physics.getGroundHeight(spec.x, 20, spec.z) : 0;
    built.group.position.set(spec.x, y, spec.z);
    group.add(built.group);

    return {
      ...built,
      origin: new THREE.Vector3(spec.x, y, spec.z),
      angle: idx * 1.1,
      speed: 0.4 + (idx % 3) * 0.15,
      phase: idx * 0.7,
      wanderRadius: 2.5 + (idx % 2) * 1.5
    };
  });

  return {
    group,
    update: (delta: number, time: number) => {
      for (const a of animals) {
        a.angle += delta * a.speed * 0.5;
        const nx = a.origin.x + Math.cos(a.angle) * a.wanderRadius;
        const nz = a.origin.z + Math.sin(a.angle) * a.wanderRadius;
        const ny = a.origin.y;

        const dx = nx - a.group.position.x;
        const dz = nz - a.group.position.z;
        a.group.position.set(nx, ny, nz);
        a.group.rotation.y = Math.atan2(dx, dz);

        const walk = Math.sin(time * 5 + a.phase);
        a.legs.forEach((leg, i) => {
          leg.rotation.x = (i % 2 === 0 ? walk : -walk) * 0.45;
        });
        a.head.rotation.x = Math.sin(time * 2 + a.phase) * 0.12;
      }
    }
  };
}

export const createVoxelAnimals = createParkAnimals;

import * as THREE from 'three';

export interface VoxelHouseOptions {
  x: number;
  y: number;
  z: number;
  type: 'cozy-cottage' | 'dock-hut' | 'glass-bedroom' | 'modern-cabin';
  rotationY?: number;
}

export function createModernGlassBedroom(x: number, y: number, z: number, rotationY = 0): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.rotation.y = rotationY;

  // Materials
  const stoneBrickMat = new THREE.MeshStandardMaterial({ color: 0x7c7c7c, roughness: 0.9 });
  const woodPlankMat = new THREE.MeshStandardMaterial({ color: 0xa0734a, roughness: 0.8 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x543d2b, roughness: 0.9 });
  const roofSlateMat = new THREE.MeshStandardMaterial({ color: 0x4f5b66, roughness: 0.7 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.45,
    roughness: 0.1,
    transmission: 0.8
  });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.8, transparent: true, opacity: 0.95 });
  const bedRedMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.7 });
  const bedWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 });
  const lanternGlowMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.9, roughness: 0.3 });

  // 1. Lower Level: Stone brick base & hedge perimeter
  const lowerBase = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 6), stoneBrickMat);
  lowerBase.position.set(0, 1.5, 0);
  lowerBase.castShadow = lowerBase.receiveShadow = true;
  group.add(lowerBase);

  // Lower glass window cutout
  const lowerWindow = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.8, 0.4), glassMat);
  lowerWindow.position.set(0, 1.6, 3.01);
  group.add(lowerWindow);

  // Hedge wrapping around ground floor
  const hedgeL = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.0, 7.2), leafMat);
  hedgeL.position.set(-3.4, 1.0, 0);
  const hedgeR = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.0, 7.2), leafMat);
  hedgeR.position.set(3.4, 1.0, 0);
  const hedgeBack = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.0, 1.2), leafMat);
  hedgeBack.position.set(0, 1.0, -3.4);
  hedgeL.castShadow = hedgeR.castShadow = hedgeBack.castShadow = true;
  group.add(hedgeL, hedgeR, hedgeBack);

  // Exterior Wooden Staircase to Upper Deck
  for (let i = 0; i < 6; i++) {
    const stairStep = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 0.7), darkWoodMat);
    stairStep.position.set(-3.4, 0.25 + i * 0.5, -2.0 + i * 0.8);
    stairStep.castShadow = stairStep.receiveShadow = true;
    group.add(stairStep);
  }

  // 2. Upper Level: Cantilevered Oak Bedroom with Wrap-around Panoramic Glass
  const upperFloor = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.5, 7.5), woodPlankMat);
  upperFloor.position.set(0, 3.25, 0.3);
  upperFloor.castShadow = upperFloor.receiveShadow = true;
  group.add(upperFloor);

  // Corner wood pillars
  const pillar1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 3.2, 0.8), darkWoodMat);
  pillar1.position.set(-3.2, 4.8, -3.0);
  const pillar2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 3.2, 0.8), darkWoodMat);
  pillar2.position.set(3.2, 4.8, -3.0);
  pillar1.castShadow = pillar2.castShadow = true;
  group.add(pillar1, pillar2);

  // Back wood wall
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.0, 3.0, 0.6), woodPlankMat);
  backWall.position.set(0, 4.8, -3.1);
  group.add(backWall);

  // Panoramic Corner Glass Panels (front and sides)
  const glassFront = new THREE.Mesh(new THREE.BoxGeometry(6.6, 2.6, 0.2), glassMat);
  glassFront.position.set(0, 4.8, 3.6);
  const glassLeft = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.6, 6.4), glassMat);
  glassLeft.position.set(-3.4, 4.8, 0.4);
  const glassRight = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.6, 6.4), glassMat);
  glassRight.position.set(3.4, 4.8, 0.4);
  group.add(glassFront, glassLeft, glassRight);

  // Modern Flat Slate Overhang Roof
  const roof = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.6, 8.4), roofSlateMat);
  roof.position.set(0, 6.4, 0.3);
  roof.castShadow = true;
  group.add(roof);

  // 3. Interior Bedroom Decor: Red Bed, Nightstand, Lantern
  const bedBase = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 3.4), bedRedMat);
  bedBase.position.set(1.2, 3.6, 0.5);
  const bedPillows = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.25, 0.9), bedWhiteMat);
  bedPillows.position.set(1.2, 3.9, -0.7);
  group.add(bedBase, bedPillows);

  // Hanging Lanterns
  const lantern1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.5), lanternGlowMat);
  lantern1.position.set(3.6, 2.8, 3.4);
  const lantern2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.5), lanternGlowMat);
  lantern2.position.set(-3.6, 2.8, 3.4);
  group.add(lantern1, lantern2);

  // Front Stepping Stone Path
  for (let s = 0; s < 5; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.15, 0.8), woodPlankMat);
    step.position.set(0, 0.1, 4.2 + s * 1.3);
    step.receiveShadow = true;
    group.add(step);
  }

  return group;
}

export function createWatersideDockHut(x: number, y: number, z: number, rotationY = 0): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.rotation.y = rotationY;

  const woodLogMat = new THREE.MeshStandardMaterial({ color: 0x543d2b, roughness: 0.9 });
  const woodPlankMat = new THREE.MeshStandardMaterial({ color: 0x9c724a, roughness: 0.8 });
  const cobbleMat = new THREE.MeshStandardMaterial({ color: 0x6e6e6e, roughness: 0.95 });
  const thatchRoofMat = new THREE.MeshStandardMaterial({ color: 0xc89d47, roughness: 0.9 });
  const lanternMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.0 });

  // Cobblestone & Log Foundation
  const base = new THREE.Mesh(new THREE.BoxGeometry(7, 4.5, 8), cobbleMat);
  base.position.set(0, 2.25, 0);
  base.castShadow = base.receiveShadow = true;
  group.add(base);

  // Corner wood logs
  const logGeo = new THREE.BoxGeometry(1.1, 5, 1.1);
  const l1 = new THREE.Mesh(logGeo, woodLogMat);
  l1.position.set(-3.2, 2.5, -3.6);
  const l2 = new THREE.Mesh(logGeo, woodLogMat);
  l2.position.set(3.2, 2.5, -3.6);
  const l3 = new THREE.Mesh(logGeo, woodLogMat);
  l3.position.set(-3.2, 2.5, 3.6);
  const l4 = new THREE.Mesh(logGeo, woodLogMat);
  l4.position.set(3.2, 2.5, 3.6);
  group.add(l1, l2, l3, l4);

  // Thatch Straw Pitched Roof
  for (let r = 0; r < 5; r++) {
    const rw = 8.5 - r * 1.5;
    const rmesh = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.8, 9.2), thatchRoofMat);
    rmesh.position.set(0, 4.6 + r * 0.75, 0);
    rmesh.castShadow = true;
    group.add(rmesh);
  }

  // Wooden Boardwalk Pier Extending into Water
  const dockPier = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.4, 16.0), woodPlankMat);
  dockPier.position.set(0, 0.3, 10.0);
  dockPier.castShadow = dockPier.receiveShadow = true;
  group.add(dockPier);

  // Dock Pier support stilts
  for (let st = 0; st < 3; st++) {
    const stiltL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 3.0, 0.5), woodLogMat);
    stiltL.position.set(-1.8, -1.0, 5.0 + st * 4.5);
    const stiltR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 3.0, 0.5), woodLogMat);
    stiltR.position.set(1.8, -1.0, 5.0 + st * 4.5);
    group.add(stiltL, stiltR);
  }

  // Lantern post
  const lPost = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.0, 0.3), woodLogMat);
  lPost.position.set(1.6, 1.2, 17.0);
  const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.5), lanternMat);
  lantern.position.set(1.6, 2.2, 17.0);
  group.add(lPost, lantern);

  return group;
}

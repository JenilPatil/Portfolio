import * as THREE from 'three';

export interface VoxelCharacterRig {
  group: THREE.Group;
  update: (
    delta: number,
    isMoving: boolean,
    isSprinting: boolean,
    isCrouching: boolean,
    isJumping: boolean,
    isFlying: boolean,
    isSitting?: boolean,
    isClimbing?: boolean
  ) => void;
  setPosition: (x: number, y: number, z: number) => void;
  setRotation: (angleY: number) => void;
}

export function createVoxelCharacter(): VoxelCharacterRig {
  const group = new THREE.Group();
  group.name = 'VoxelCharacter';

  // --- Materials matching the blue-hoodie Minecraft skin ---
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.8 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.9 });
  const hairDarkMat = new THREE.MeshStandardMaterial({ color: 0x26150a, roughness: 0.9 });
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x1e1b18 });

  const hoodieMat = new THREE.MeshStandardMaterial({ color: 0x0f4c9c, roughness: 0.7 });
  const hoodieBrightMat = new THREE.MeshStandardMaterial({ color: 0x1d70d6, roughness: 0.65 });
  const hoodieDarkMat = new THREE.MeshStandardMaterial({ color: 0x082854, roughness: 0.75 });
  const jEmblemMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.35,
    roughness: 0.3
  });

  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
  const shoeBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.55 });
  const shoeSoleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });

  // Pelvis / Hip Pivot (legs extend 0.73m down to local Y = 0.0)
  const pelvis = new THREE.Group();
  pelvis.position.y = 0.73;
  group.add(pelvis);

  // Torso
  const torsoGroup = new THREE.Group();
  const torsoMesh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.25), hoodieMat);
  torsoMesh.position.y = 0.375;
  torsoMesh.castShadow = true;
  torsoGroup.add(torsoMesh);

  // Bright blue chest gradient panel + dark hoodie drawstrings
  const chestPanel = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.52, 0.02), hoodieBrightMat);
  chestPanel.position.set(0, 0.38, 0.125);
  const cordL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.36, 0.03), hoodieDarkMat);
  cordL.position.set(-0.08, 0.52, 0.13);
  const cordR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.36, 0.03), hoodieDarkMat);
  cordR.position.set(0.08, 0.52, 0.13);
  const pocketMesh = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.03), hoodieDarkMat);
  pocketMesh.position.set(0, 0.14, 0.13);
  torsoGroup.add(chestPanel, cordL, cordR, pocketMesh);

  // Back Hood + Crisp "J" Emblem on the back (rotated PI so it reads properly from behind)
  const hoodBack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.14), hoodieDarkMat);
  hoodBack.position.set(0, 0.68, -0.13);
  torsoGroup.add(hoodBack);

  const jGroup = new THREE.Group();
  jGroup.position.set(0, 0.36, -0.135);
  jGroup.rotation.y = Math.PI;
  const jTop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.02), jEmblemMat);
  jTop.position.set(0, 0.14, 0);
  const jStem = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.02), jEmblemMat);
  jStem.position.set(0.03, 0.02, 0);
  const jHook = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.02), jEmblemMat);
  jHook.position.set(-0.02, -0.1, 0);
  const jTip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.02), jEmblemMat);
  jTip.position.set(-0.06, -0.06, 0);
  jGroup.add(jTop, jStem, jHook, jTip);
  torsoGroup.add(jGroup);

  pelvis.add(torsoGroup);

  // Head
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.75;
  torsoGroup.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), skinMat);
  headMesh.position.y = 0.25;
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Eyes (matching skin)
  const eyeLW = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.02), eyeWhiteMat);
  eyeLW.position.set(-0.13, 0.22, 0.252);
  const pupilL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.03), pupilMat);
  pupilL.position.set(-0.11, 0.22, 0.254);

  const eyeRW = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.02), eyeWhiteMat);
  eyeRW.position.set(0.13, 0.22, 0.252);
  const pupilR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.03), pupilMat);
  pupilR.position.set(0.11, 0.22, 0.254);

  const mouthMat = new THREE.MeshBasicMaterial({ color: 0x7c3f2c });
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.02), mouthMat);
  mouth.position.set(0, 0.1, 0.252);
  headGroup.add(eyeLW, pupilL, eyeRW, pupilR, mouth);

  // Spiky Black Hair with Bright Blue Tips (matching reference)
  const hairBlackMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.85 });
  const hairBlueMat = new THREE.MeshStandardMaterial({ color: 0x2585ff, roughness: 0.7 });

  // Main black hair cap & back
  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.1, 0.52), hairBlackMat);
  hairTop.position.set(0, 0.47, 0);
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.34, 0.06), hairBlackMat);
  hairBack.position.set(0, 0.30, -0.24);
  const hairSideL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.46), hairBlackMat);
  hairSideL.position.set(-0.25, 0.35, -0.01);
  const hairSideR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.46), hairBlackMat);
  hairSideR.position.set(0.25, 0.35, -0.01);

  // Spiky stepped ridges on top
  const spike1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.44), hairBlackMat);
  spike1.position.set(-0.15, 0.54, 0.01);
  const spike2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.46), hairBlackMat);
  spike2.position.set(0.0, 0.55, 0.02);
  const spike3 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.42), hairBlackMat);
  spike3.position.set(0.15, 0.535, 0.0);

  // Jagged front bangs with bright blue tips
  const bangL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.04), hairBlackMat);
  bangL.position.set(-0.18, 0.38, 0.252);
  const bangLTip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.045), hairBlueMat);
  bangLTip.position.set(-0.18, 0.31, 0.254);

  const bangMid = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.04), hairBlackMat);
  bangMid.position.set(-0.02, 0.37, 0.252);
  const bangMidTip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.045), hairBlueMat);
  bangMidTip.position.set(-0.02, 0.29, 0.254);

  const bangR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.04), hairBlackMat);
  bangR.position.set(0.15, 0.39, 0.252);
  const bangRTip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.045), hairBlueMat);
  bangRTip.position.set(0.15, 0.33, 0.254);

  // Side blue highlights (all along left & right)
  const sideBlueL = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.09, 0.08), hairBlueMat);
  sideBlueL.position.set(-0.252, 0.24, 0.14);
  const sideBlueL2 = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.08, 0.1), hairBlueMat);
  sideBlueL2.position.set(-0.252, 0.23, -0.08);

  const sideBlueR = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.09, 0.08), hairBlueMat);
  sideBlueR.position.set(0.252, 0.24, 0.14);
  const sideBlueR2 = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.08, 0.1), hairBlueMat);
  sideBlueR2.position.set(0.252, 0.23, -0.08);

  // Back blue tips (visible in third-person view)
  const backBlue1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.065), hairBlueMat);
  backBlue1.position.set(-0.16, 0.15, -0.242);
  const backBlue2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.065), hairBlueMat);
  backBlue2.position.set(0.01, 0.14, -0.242);
  const backBlue3 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.065), hairBlueMat);
  backBlue3.position.set(0.17, 0.16, -0.242);

  headGroup.add(
    hairTop, hairBack, hairSideL, hairSideR,
    spike1, spike2, spike3,
    bangL, bangLTip, bangMid, bangMidTip, bangR, bangRTip,
    sideBlueL, sideBlueL2, sideBlueR, sideBlueR2,
    backBlue1, backBlue2, backBlue3
  );

  // Left Arm & Hand
  const armL = new THREE.Group();
  armL.position.set(-0.37, 0.65, 0);
  const armLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.55, 0.24), hoodieMat);
  armLMesh.position.y = -0.275;
  armLMesh.castShadow = true;
  const handL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.22), skinMat);
  handL.position.y = -0.65;
  handL.castShadow = true;
  armL.add(armLMesh, handL);
  torsoGroup.add(armL);

  // Right Arm & Hand
  const armR = new THREE.Group();
  armR.position.set(0.37, 0.65, 0);
  const armRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.55, 0.24), hoodieMat);
  armRMesh.position.y = -0.275;
  armRMesh.castShadow = true;
  const handR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.22), skinMat);
  handR.position.y = -0.65;
  handR.castShadow = true;
  armR.add(armRMesh, handR);
  torsoGroup.add(armR);

  // Left Leg & Sneaker
  const legL = new THREE.Group();
  legL.position.set(-0.13, 0, 0);
  const legLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.55, 0.24), pantsMat);
  legLMesh.position.y = -0.275;
  legLMesh.castShadow = true;
  const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.14, 0.28), shoeBlueMat);
  shoeL.position.set(0, -0.62, 0.02);
  shoeL.castShadow = true;
  const soleL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.3), shoeSoleMat);
  soleL.position.set(0, -0.71, 0.02);
  legL.add(legLMesh, shoeL, soleL);
  pelvis.add(legL);

  // Right Leg & Sneaker
  const legR = new THREE.Group();
  legR.position.set(0.13, 0, 0);
  const legRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.55, 0.24), pantsMat);
  legRMesh.position.y = -0.275;
  legRMesh.castShadow = true;
  const shoeR = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.14, 0.28), shoeBlueMat);
  shoeR.position.set(0, -0.62, 0.02);
  shoeR.castShadow = true;
  const soleR = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.3), shoeSoleMat);
  soleR.position.set(0, -0.71, 0.02);
  legR.add(legRMesh, shoeR, soleR);
  pelvis.add(legR);

  let animTime = 0;

  return {
    group,
    setPosition: (x: number, y: number, z: number) => {
      group.position.set(x, y, z);
    },
    setRotation: (angleY: number) => {
      group.rotation.y = angleY;
    },
    update: (
      delta: number,
      isMoving: boolean,
      isSprinting: boolean,
      isCrouching: boolean,
      isJumping: boolean,
      isFlying: boolean,
      isSitting = false,
      isClimbing = false
    ) => {
      const walkRate = isSprinting ? 16 : 10;
      animTime += isMoving ? delta * walkRate : delta * 2;

      if (isSitting) {
        pelvis.position.y = 0.36;
        torsoGroup.rotation.x = 0.05;
        headGroup.rotation.x = 0;
        armL.rotation.x = -0.35;
        armR.rotation.x = -0.35;
        legL.rotation.x = -1.45;
        legR.rotation.x = -1.45;
        headGroup.rotation.y = Math.sin(animTime * 0.8) * 0.1;
        return;
      }

      if (isCrouching) {
        pelvis.position.y = 0.55;
        torsoGroup.rotation.x = 0.35;
        headGroup.rotation.x = -0.25;
      } else {
        pelvis.position.y = 0.73;
        torsoGroup.rotation.x = 0;
        headGroup.rotation.x = 0;
      }

      if (isClimbing) {
        const climbPhase = isMoving ? animTime * 1.2 : 0;
        armL.rotation.x = -1.4 + Math.sin(climbPhase) * 0.6;
        armR.rotation.x = -1.4 - Math.sin(climbPhase) * 0.6;
        legL.rotation.x = -0.3 - Math.sin(climbPhase) * 0.5;
        legR.rotation.x = -0.3 + Math.sin(climbPhase) * 0.5;
        return;
      }

      if (isFlying) {
        pelvis.position.y = isCrouching ? 0.55 : 0.73 + Math.sin(animTime * 2.5) * 0.08;
        armL.rotation.x = 0.4 + Math.sin(animTime * 2) * 0.15;
        armR.rotation.x = 0.4 - Math.sin(animTime * 2) * 0.15;
        legL.rotation.x = -0.35;
        legR.rotation.x = 0.35;
      } else if (isJumping) {
        armL.rotation.x = THREE.MathUtils.lerp(armL.rotation.x, -0.3, 0.15);
        armR.rotation.x = THREE.MathUtils.lerp(armR.rotation.x, 0.3, 0.15);
        legL.rotation.x = THREE.MathUtils.lerp(legL.rotation.x, 0.25, 0.15);
        legR.rotation.x = THREE.MathUtils.lerp(legR.rotation.x, -0.25, 0.15);
      } else if (isMoving) {
        const stride = Math.sin(animTime);
        const armAmp = isSprinting ? 1.3 : 0.9;
        const legAmp = isSprinting ? 1.2 : 0.8;

        armL.rotation.x = -stride * armAmp;
        armR.rotation.x = stride * armAmp;
        legL.rotation.x = stride * legAmp;
        legR.rotation.x = -stride * legAmp;

        if (!isCrouching) {
          pelvis.position.y = 0.73 + Math.abs(Math.sin(animTime)) * (isSprinting ? 0.09 : 0.05);
        }
        headGroup.rotation.y = Math.sin(animTime * 0.5) * 0.08;
      } else {
        armL.rotation.x = THREE.MathUtils.lerp(armL.rotation.x, 0, 0.15);
        armR.rotation.x = THREE.MathUtils.lerp(armR.rotation.x, 0, 0.15);
        legL.rotation.x = THREE.MathUtils.lerp(legL.rotation.x, 0, 0.15);
        legR.rotation.x = THREE.MathUtils.lerp(legR.rotation.x, 0, 0.15);
        if (!isCrouching) {
          pelvis.position.y = 0.73 + Math.sin(animTime * 2) * 0.02;
        }
        headGroup.rotation.y = Math.sin(animTime * 1.2) * 0.12;
      }
    }
  };
}

import * as THREE from 'three';

export interface VoxelCollider {
  box: THREE.Box3;
  type: 'solid' | 'water';
  name?: string;
}

export class WorldPhysicsEngine {
  private colliders: VoxelCollider[] = [];
  private worldMeshes: THREE.Object3D[] = [];
  private ladderMeshes: THREE.Object3D[] = [];
  private raycaster = new THREE.Raycaster();

  // Minecraft Movement Constants
  public readonly WALK_SPEED = 5.2;
  public readonly SPRINT_SPEED = 7.4;
  public readonly SNEAK_SPEED = 2.2;
  public readonly SWIM_SPEED = 3.2;
  public readonly CLIMB_SPEED = 4.0;
  public readonly JUMP_VELOCITY = 9.5;
  public readonly GRAVITY = 24.0;
  public readonly TERMINAL_VELOCITY = -35.0;
  public readonly STEP_HEIGHT = 0.65;

  // Player dimensions
  public readonly PLAYER_WIDTH = 0.5;
  public readonly PLAYER_HEIGHT_STAND = 1.8;
  public readonly PLAYER_HEIGHT_CROUCH = 1.4;

  public clearColliders() {
    this.colliders = [];
    this.worldMeshes = [];
    this.ladderMeshes = [];
  }

  public setWorldMeshes(meshes: THREE.Object3D[]) {
    this.worldMeshes = meshes;
  }

  public setLadderMeshes(ladders: THREE.Object3D[]) {
    this.ladderMeshes = ladders;
  }

  public addBoxCollider(min: THREE.Vector3, max: THREE.Vector3, type: 'solid' | 'water' = 'solid', name?: string) {
    this.colliders.push({
      box: new THREE.Box3(min.clone(), max.clone()),
      type,
      name
    });
  }

  public checkInWater(position: THREE.Vector3): boolean {
    const feetPos = new THREE.Vector3(position.x, position.y + 0.1, position.z);
    for (const col of this.colliders) {
      if (col.type === 'water' && col.box.containsPoint(feetPos)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Raycast downward to find the highest walkable surface at (x, z) within step-up range of currentY.
   */
  public getGroundHeight(x: number, currentY: number, z: number): number {
    if (this.worldMeshes.length === 0) return 0.0;

    const down = new THREE.Vector3(0, -1, 0);
    const rayStartY = currentY + this.STEP_HEIGHT + 0.5;
    const r = this.PLAYER_WIDTH * 0.35;
    const offsets = [
      [0, 0],
      [-r, -r],
      [r, -r],
      [-r, r],
      [r, r]
    ];

    let bestY = -10.0;
    let found = false;

    for (const [ox, oz] of offsets) {
      this.raycaster.set(new THREE.Vector3(x + ox, rayStartY, z + oz), down);
      this.raycaster.far = 30;
      const hits = this.raycaster.intersectObjects(this.worldMeshes, false);
      for (const hit of hits) {
        if (hit.point.y <= currentY + this.STEP_HEIGHT) {
          if (!found || hit.point.y > bestY) {
            bestY = hit.point.y;
            found = true;
          }
          break;
        }
      }
    }

    return found ? bestY : 0.0;
  }

  /**
   * Check if the player is touching a ladder mesh.
   */
  public checkOnLadder(position: THREE.Vector3): boolean {
    if (this.ladderMeshes.length === 0) return false;
    const dirs = [
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(-1, 0, 0),
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(0, 0, -1)
    ];
    const origin = new THREE.Vector3(position.x, position.y + 0.8, position.z);
    for (const dir of dirs) {
      this.raycaster.set(origin, dir);
      this.raycaster.far = 0.65;
      const hits = this.raycaster.intersectObjects(this.ladderMeshes, false);
      if (hits.length > 0) return true;
    }
    return false;
  }

  private checkHorizontalMeshCollision(x: number, y: number, z: number, dirX: number, dirZ: number): boolean {
    if (this.worldMeshes.length === 0) return false;
    const len = Math.hypot(dirX, dirZ);
    if (len < 0.001) return false;
    const dir = new THREE.Vector3(dirX / len, 0, dirZ / len);
    const halfW = this.PLAYER_WIDTH * 0.55;

    for (const h of [0.75, 1.45]) {
      this.raycaster.set(new THREE.Vector3(x, y + h, z), dir);
      this.raycaster.far = halfW + 0.12;
      const hits = this.raycaster.intersectObjects(this.worldMeshes, false);
      if (hits.length > 0) return true;
    }
    return false;
  }

  /**
   * Physics update allowing free movement on the ground plane while sliding smoothly along obstacles.
   */
  public updatePlayerPosition(
    position: THREE.Vector3,
    velocity: THREE.Vector3,
    _isCrouching: boolean,
    delta: number,
    climbInput: number = 0
  ): { isGrounded: boolean; inWater: boolean; onLadder: boolean } {
    const inWater = this.checkInWater(position);
    const onLadder = this.checkOnLadder(position);
    let isGrounded = false;

    // Apply gravity (disabled on ladder)
    if (onLadder) {
      velocity.y = climbInput * this.CLIMB_SPEED;
    } else if (inWater) {
      velocity.y = Math.max(-2.0, velocity.y - 4.0 * delta);
    } else {
      velocity.y = Math.max(this.TERMINAL_VELOCITY, velocity.y - this.GRAVITY * delta);
    }

    const halfW = this.PLAYER_WIDTH / 2;

    // 1. Move X axis (Sample above step height 0.7m to 1.6m)
    if (Math.abs(velocity.x) > 0.001) {
      const nextX = position.x + velocity.x * delta;
      const testMinX = new THREE.Vector3(nextX - halfW, position.y + 0.7, position.z - halfW);
      const testMaxX = new THREE.Vector3(nextX + halfW, position.y + 1.6, position.z + halfW);
      const boxX = new THREE.Box3(testMinX, testMaxX);

      let blockedX = this.checkHorizontalMeshCollision(position.x, position.y, position.z, velocity.x, 0);
      if (!blockedX) {
        for (const col of this.colliders) {
          if (col.type === 'solid' && boxX.intersectsBox(col.box)) {
            blockedX = true;
            break;
          }
        }
      }

      if (!blockedX) {
        position.x = nextX;
      } else {
        velocity.x = 0;
      }
    }

    // 2. Move Z axis
    if (Math.abs(velocity.z) > 0.001) {
      const nextZ = position.z + velocity.z * delta;
      const testMinZ = new THREE.Vector3(position.x - halfW, position.y + 0.7, nextZ - halfW);
      const testMaxZ = new THREE.Vector3(position.x + halfW, position.y + 1.6, nextZ + halfW);
      const boxZ = new THREE.Box3(testMinZ, testMaxZ);

      let blockedZ = this.checkHorizontalMeshCollision(position.x, position.y, position.z, 0, velocity.z);
      if (!blockedZ) {
        for (const col of this.colliders) {
          if (col.type === 'solid' && boxZ.intersectsBox(col.box)) {
            blockedZ = true;
            break;
          }
        }
      }

      if (!blockedZ) {
        position.z = nextZ;
      } else {
        velocity.z = 0;
      }
    }

    // 3. Move Y axis & Grounding against GLB meshes
    const groundY = this.getGroundHeight(position.x, position.y, position.z);
    const nextY = position.y + velocity.y * delta;

    if (!onLadder && velocity.y <= 0 && nextY <= groundY + 0.05) {
      position.y = groundY;
      velocity.y = 0;
      isGrounded = true;
    } else if (onLadder && velocity.y <= 0 && nextY <= groundY + 0.05 && climbInput <= 0) {
      position.y = groundY;
      velocity.y = 0;
      isGrounded = true;
    } else {
      position.y = Math.max(-10.0, nextY);
      isGrounded = false;
    }

    // Friction damping
    if (isGrounded || onLadder) {
      velocity.x *= 0.65;
      velocity.z *= 0.65;
    } else if (inWater) {
      velocity.x *= 0.75;
      velocity.z *= 0.75;
    } else {
      velocity.x *= 0.92;
      velocity.z *= 0.92;
    }

    return { isGrounded, inWater, onLadder };
  }
}

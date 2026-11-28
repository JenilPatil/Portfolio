import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { VOXEL_STATIONS } from './VoxelSpline';
import { loadGLBMinecraftWorld } from './GLBMinecraftLoader';
import { createVoxelCharacter } from './VoxelCharacter';
import { MinecraftHUD } from './MinecraftHUD';
import { MinecraftModal } from './MinecraftModal';

export const MinecraftCanvas3D: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  // Progress along the world for UI indicators
  const [progress, setProgress] = useState<number>(0);

  // View Perspective: Third-person vs First-person
  const [viewPerspective, setViewPerspective] = useState<'third' | 'first'>('third');
  const viewPerspectiveRef = useRef<'third' | 'first'>('third');

  // Active Station & Modal State
  const [activeStationId, setActiveStationId] = useState<string | null>(null);
  const activeStationIdRef = useRef<string | null>(null);
  const [modalStationId, setModalStationId] = useState<string | null>(null);
  const modalStationIdRef = useRef<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const soundEnabledRef = useRef<boolean>(true);

  // Free Roam Character State
  const charPosRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0.4, 30));
  const charVelocityRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));
  const charRotationRef = useRef<number>(0);
  const isGroundedRef = useRef<boolean>(true);
  const inWaterRef = useRef<boolean>(false);
  const onLadderRef = useRef<boolean>(false);
  const isSittingRef = useRef<boolean>(false);

  // Camera Orbit State & Smooth Zoom Distance
  const cameraYawRef = useRef<number>(0);
  const cameraPitchRef = useRef<number>(0.15); // Standard behind-the-back pitch angle
  const cameraDistRef = useRef<number>(5.5); // Comfortable default character third-person distance
  const targetCamDistRef = useRef<number>(5.5);
  const isDraggingRef = useRef<boolean>(false);
  const prevMousePosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Keyboard Inputs
  const keysRef = useRef<{
    forward: boolean;
    backward: boolean;
    left: boolean;
    right: boolean;
    jump: boolean;
    crouch: boolean;
    sprint: boolean;
  }>({
    forward: false,
    backward: false,
    left: false,
    right: false,
    jump: false,
    crouch: false,
    sprint: false
  });

  // Fast Travel Target
  const fastTravelTargetRef = useRef<THREE.Vector3 | null>(null);

  // Sync refs
  useEffect(() => {
    viewPerspectiveRef.current = viewPerspective;
  }, [viewPerspective]);

  useEffect(() => {
    activeStationIdRef.current = activeStationId;
  }, [activeStationId]);

  useEffect(() => {
    modalStationIdRef.current = modalStationId;
  }, [modalStationId]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // Audio effects
  const playClickSound = useCallback(() => {
    if (!soundEnabledRef.current) return;
    try {
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.05);
    } catch {
      // Audio context restricted before gesture
    }
  }, []);

  // Fast Travel directly to any discovered station
  const handleFastTravel = useCallback((stationId: string) => {
    const idx = VOXEL_STATIONS.findIndex((s) => s.id === stationId);
    if (idx === -1) return;
    const alignedX = (-0.12 + idx * 0.04) * 110;
    const alignedZ = -0.14 * 110 + 2.5;
    fastTravelTargetRef.current = new THREE.Vector3(alignedX, 0.5, alignedZ);
    playClickSound();
  }, [playClickSound]);

  const handleOpenModal = useCallback((stationId: string) => {
    setModalStationId(stationId);
    playClickSound();
  }, [playClickSound]);

  const handleCloseModal = useCallback(() => {
    setModalStationId(null);
    playClickSound();
  }, [playClickSound]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  const handleTogglePerspective = useCallback(() => {
    setViewPerspective((prev) => (prev === 'third' ? 'first' : 'third'));
    playClickSound();
  }, [playClickSound]);

  // Three.js Engine Setup
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth || 800;
    const height = container.clientHeight || window.innerHeight || 600;

    // 1. Scene & Camera & Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x7ec0ee); // Minecraft Sky Blue
    scene.fog = new THREE.FogExp2(0x7ec0ee, 0.0035);

    const camera = new THREE.PerspectiveCamera(
      window.innerWidth <= 1024 ? 68 : 55,
      width / height,
      0.5,
      750
    );
    if (window.innerWidth <= 1024) {
      targetCamDistRef.current = 7.5;
      cameraDistRef.current = 7.5;
    }

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // 2. Sun, Sky & Ambient Lighting
    const ambientLight = new THREE.AmbientLight(0xfff6e5, 0.85);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0x7ec0ee, 0x4d7c0f, 0.5);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfffaed, 1.5);
    sunLight.position.set(60, 120, 50);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 450;
    const d = 160;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    // Blocky Sun in Sky
    const sunGeo = new THREE.BoxGeometry(18, 18, 18);
    const sunMat = new THREE.MeshBasicMaterial({ color: 0xfffcd0 });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.position.set(180, 200, 120);
    scene.add(sunMesh);

    // 3. Load Provided Minecraft GLB World
    const worldRig = loadGLBMinecraftWorld((loadedRig) => {
      charPosRef.current.copy(loadedRig.spawnPoint);
    });
    scene.add(worldRig.group);
    const physics = worldRig.physics;

    // 5. Voxel Character
    const characterRig = createVoxelCharacter();
    scene.add(characterRig.group);

    // 6. Raycaster & Mouse Drag Orbit Controls
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handlePointerDown = (event: MouseEvent) => {
      if (modalStationIdRef.current) return;

      isDraggingRef.current = true;
      prevMousePosRef.current = { x: event.clientX, y: event.clientY };

      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(worldRig.interactiveObjects, true);

      if (intersects.length > 0) {
        let obj: THREE.Object3D | null = intersects[0].object;
        while (obj && obj !== worldRig.group) {
          if (obj.userData && obj.userData.stationId) {
            const stId = obj.userData.stationId as string;
            setModalStationId(stId);
            playClickSound();
            return;
          }
          if (obj.userData && obj.userData.type === 'bell') {
            if (typeof obj.userData.ring === 'function') obj.userData.ring();
            playClickSound();
            return;
          }
          obj = obj.parent;
        }
      }
    };

    const handlePointerMove = (event: MouseEvent) => {
      if (!isDraggingRef.current || modalStationIdRef.current) return;
      const deltaX = event.clientX - prevMousePosRef.current.x;
      const deltaY = event.clientY - prevMousePosRef.current.y;
      prevMousePosRef.current = { x: event.clientX, y: event.clientY };

      cameraYawRef.current -= deltaX * 0.005;
      cameraPitchRef.current = Math.max(-0.4, Math.min(0.85, cameraPitchRef.current + deltaY * 0.0035));
    };

    const handlePointerUp = () => {
      isDraggingRef.current = false;
    };

    let pinchDist = 0;

    const handleTouchStart = (event: TouchEvent) => {
      if (modalStationIdRef.current) return;
      const target = event.target as HTMLElement;
      if (target && target.closest('button')) return;
      if (event.touches.length === 1) {
        isDraggingRef.current = true;
        prevMousePosRef.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
      } else if (event.touches.length === 2) {
        isDraggingRef.current = false;
        pinchDist = Math.hypot(
          event.touches[0].clientX - event.touches[1].clientX,
          event.touches[0].clientY - event.touches[1].clientY
        );
      }
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (modalStationIdRef.current) return;
      if (event.touches.length === 2) {
        const newDist = Math.hypot(
          event.touches[0].clientX - event.touches[1].clientX,
          event.touches[0].clientY - event.touches[1].clientY
        );
        if (pinchDist > 0) {
          const diff = pinchDist - newDist;
          targetCamDistRef.current = Math.max(2.5, Math.min(18.0, targetCamDistRef.current + diff * 0.02));
        }
        pinchDist = newDist;
        return;
      }
      if (!isDraggingRef.current || event.touches.length !== 1) return;
      const deltaX = event.touches[0].clientX - prevMousePosRef.current.x;
      const deltaY = event.touches[0].clientY - prevMousePosRef.current.y;
      prevMousePosRef.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
      cameraYawRef.current -= deltaX * 0.006;
      cameraPitchRef.current = Math.max(-0.5, Math.min(1.1, cameraPitchRef.current + deltaY * 0.005));
    };

    const handleTouchEnd = () => {
      isDraggingRef.current = false;
    };

    // Smooth Mouse Wheel Zoom In / Zoom Out
    const handleWheel = (e: WheelEvent) => {
      if (modalStationIdRef.current) return; // Allow normal scroll when modal is open
      e.preventDefault();
      const zoomDelta = e.deltaY * 0.006;
      targetCamDistRef.current = Math.max(2.5, Math.min(18.0, targetCamDistRef.current + zoomDelta));
    };

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd);
    window.addEventListener('wheel', handleWheel, { passive: false });

    // 7. Keyboard Inputs
    const handleKeyDown = (e: KeyboardEvent) => {
      if (modalStationIdRef.current) {
        if (e.key === 'Escape') setModalStationId(null);
        return;
      }

      const key = e.key.toLowerCase();
      if (key === 'w' || e.code === 'KeyW' || e.key === 'ArrowUp') keysRef.current.forward = true;
      if (key === 's' || e.code === 'KeyS' || e.key === 'ArrowDown') keysRef.current.backward = true;
      if (key === 'a' || e.code === 'KeyA' || e.key === 'ArrowLeft') keysRef.current.left = true;
      if (key === 'd' || e.code === 'KeyD' || e.key === 'ArrowRight') keysRef.current.right = true;
      if (e.code === 'Space' || e.key === ' ') keysRef.current.jump = true;
      if (e.code === 'KeyC') {
        isSittingRef.current = !isSittingRef.current;
      }
      if (e.shiftKey || e.code === 'ShiftLeft' || e.code === 'ShiftRight') keysRef.current.crouch = true;
      if (e.ctrlKey || e.code === 'ControlLeft' || e.code === 'ControlRight') keysRef.current.sprint = true;

      if (key === 'e') {
        if (activeStationIdRef.current) {
          setModalStationId(activeStationIdRef.current);
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === 'w' || e.code === 'KeyW' || e.key === 'ArrowUp') keysRef.current.forward = false;
      if (key === 's' || e.code === 'KeyS' || e.key === 'ArrowDown') keysRef.current.backward = false;
      if (key === 'a' || e.code === 'KeyA' || e.key === 'ArrowLeft') keysRef.current.left = false;
      if (key === 'd' || e.code === 'KeyD' || e.key === 'ArrowRight') keysRef.current.right = false;
      if (e.code === 'Space' || e.key === ' ') keysRef.current.jump = false;
      if (!e.shiftKey) keysRef.current.crouch = false;
      if (!e.ctrlKey) keysRef.current.sprint = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // 8. Resize Listener
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth || 800;
      const h = container.clientHeight || window.innerHeight || 600;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    // 9. Main Physics, Animation & Render Loop
    let animationFrameId: number;
    let lastTime = performance.now();
    const clock = new THREE.Clock();

    const animate = (time: number) => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;
      const elapsedTime = clock.getElapsedTime();

      // Smooth camera distance interpolation (Zoom in / out)
      cameraDistRef.current += (targetCamDistRef.current - cameraDistRef.current) * 0.1;

      // If modal is open, freeze player physics but keep ambient world animations
      if (!modalStationIdRef.current) {
        if (fastTravelTargetRef.current) {
          charPosRef.current.lerp(fastTravelTargetRef.current, 0.12);
          charVelocityRef.current.set(0, 0, 0);
          if (charPosRef.current.distanceTo(fastTravelTargetRef.current) < 0.2) {
            fastTravelTargetRef.current = null;
          }
        } else {
          // Apply Minecraft Movement Velocities
          const keys = keysRef.current;
          const targetSpeed = inWaterRef.current
            ? physics.SWIM_SPEED
            : keys.sprint
            ? physics.SPRINT_SPEED
            : keys.crouch
            ? physics.SNEAK_SPEED
            : physics.WALK_SPEED;

          const moveDir = new THREE.Vector3(0, 0, 0);
          if (keys.forward) moveDir.z -= 1;
          if (keys.backward) moveDir.z += 1;
          if (keys.left) moveDir.x -= 1;
          if (keys.right) moveDir.x += 1;

          const isMoving = moveDir.lengthSq() > 0;
          if (isMoving) {
            moveDir.normalize();
            // Transform movement direction relative to camera yaw
            moveDir.applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraYawRef.current);
            charVelocityRef.current.x = moveDir.x * targetSpeed;
            charVelocityRef.current.z = moveDir.z * targetSpeed;
            charRotationRef.current = Math.atan2(moveDir.x, moveDir.z);
          }

          // Cancel sitting if player moves or jumps
          if (moveDir.lengthSq() > 0 || keys.jump) {
            isSittingRef.current = false;
          }

          // Jump Handling
          if (keys.jump && isGroundedRef.current && !onLadderRef.current) {
            charVelocityRef.current.y = inWaterRef.current ? 4.5 : physics.JUMP_VELOCITY;
            isGroundedRef.current = false;
          }

          const climbInput = keys.forward || keys.jump ? 1 : keys.backward ? -1 : 0;

          // Step physics simulation
          const physResult = physics.updatePlayerPosition(
            charPosRef.current,
            charVelocityRef.current,
            keys.crouch,
            delta,
            climbInput
          );

          isGroundedRef.current = physResult.isGrounded;
          inWaterRef.current = physResult.inWater;
          onLadderRef.current = physResult.onLadder;
        }

        // Clamp inside open world boundaries
        charPosRef.current.x = Math.max(-150, Math.min(150, charPosRef.current.x));
        charPosRef.current.z = Math.max(-250, Math.min(150, charPosRef.current.z));

        // Calculate world progress approximation for HUD
        const currentProgress = Math.max(0, Math.min(1, (-charPosRef.current.z + 10) / 200));
        setProgress(currentProgress);

        // Update Character Animations & Rig
        const isMoving =
          Math.abs(charVelocityRef.current.x) > 0.1 || Math.abs(charVelocityRef.current.z) > 0.1;
        characterRig.setPosition(charPosRef.current.x, charPosRef.current.y, charPosRef.current.z);
        characterRig.setRotation(charRotationRef.current);
        characterRig.update(
          delta,
          isMoving || (onLadderRef.current && (keysRef.current.forward || keysRef.current.backward || keysRef.current.jump)),
          keysRef.current.sprint,
          keysRef.current.crouch,
          !isGroundedRef.current && !onLadderRef.current,
          inWaterRef.current || charPosRef.current.y > 14,
          isSittingRef.current,
          onLadderRef.current
        );

        // Update Camera Position & Orientation with Balanced Pitch & Distance
        if (viewPerspectiveRef.current === 'first') {
          // 1st Person Eyes Camera
          camera.position.set(charPosRef.current.x, charPosRef.current.y + 1.5, charPosRef.current.z);
          const lookTarget = new THREE.Vector3(
            charPosRef.current.x - Math.sin(cameraYawRef.current) * 10,
            charPosRef.current.y + 1.5 - Math.sin(cameraPitchRef.current) * 10,
            charPosRef.current.z - Math.cos(cameraYawRef.current) * 10
          );
          camera.lookAt(lookTarget);
        } else {
          // 3rd Person Orbit Camera focused at character eye level
          const camDist = cameraDistRef.current;
          const camX = charPosRef.current.x + Math.sin(cameraYawRef.current) * camDist * Math.cos(cameraPitchRef.current);
          const camY = charPosRef.current.y + 1.6 + Math.sin(cameraPitchRef.current) * camDist;
          const camZ = charPosRef.current.z + Math.cos(cameraYawRef.current) * camDist * Math.cos(cameraPitchRef.current);

          camera.position.set(camX, camY, camZ);
          camera.lookAt(charPosRef.current.x, charPosRef.current.y + 1.1, charPosRef.current.z);
        }
      }

      // Proximity check for interact prompt
      const nearbyStation = worldRig.checkProximity(charPosRef.current);
      setActiveStationId(nearbyStation);

      // Sun Light tracking
      sunLight.position.set(charPosRef.current.x + 50, 120, charPosRef.current.z + 50);
      sunLight.target.position.set(charPosRef.current.x, 0, charPosRef.current.z);
      sunLight.target.updateMatrixWorld();

      // Animate ambient world objects & animals
      worldRig.update(delta, elapsedTime);

      renderer.render(scene, camera);
    };

    animate(performance.now());

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);

      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [playClickSound]);

  return (
    <div className="relative w-full h-screen overflow-hidden select-none bg-[#7ec0ee]">
      <div ref={mountRef} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing" />

      <MinecraftHUD
        progress={progress}
        activeStationId={activeStationId}
        soundEnabled={soundEnabled}
        viewPerspective={viewPerspective}
        onToggleSound={handleToggleSound}
        onZoom={(delta) => {
          targetCamDistRef.current = Math.max(2.5, Math.min(18.0, targetCamDistRef.current + delta));
        }}
        onTouchKey={(key, pressed) => {
          if (key === 'sit') {
            if (pressed) isSittingRef.current = !isSittingRef.current;
          } else {
            keysRef.current[key] = pressed;
          }
        }}
        onTogglePerspective={handleTogglePerspective}
        onResetView={() => {
          cameraYawRef.current = 0;
          cameraPitchRef.current = 0.15;
          const dist = window.innerWidth <= 1024 ? 7.5 : 5.5;
          targetCamDistRef.current = dist;
          cameraDistRef.current = dist;
          isSittingRef.current = false;
          playClickSound();
        }}
        onFastTravel={handleFastTravel}
        onOpenQuickResume={() => handleOpenModal('experience')}
        onOpenModal={handleOpenModal}
      />

      {modalStationId && (
        <MinecraftModal stationId={modalStationId} onClose={handleCloseModal} />
      )}
    </div>
  );
};

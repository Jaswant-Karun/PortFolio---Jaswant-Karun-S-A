import { useFrame } from '@react-three/fiber';
import { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import PlayerAvatar from './PlayerAvatar';
import Bike from '../world/traffic/Bike';

export default function PlayerController({
  speed = 6,
  startPosition = [0, 6.2, 0],
  camera,
  onPositionChange,
  avatarProps = {},
  mounted = false,
  cameraShakeEnabled = true,
  petFootprintsEnabled = false,
}) {
  const ref = useRef();
  const velocity = useRef(new THREE.Vector3());
  const dir = useRef(new THREE.Vector3());
  const [pointerLocked, setPointerLocked] = useState(false);
  const touchState = useRef({
    mode: null,
    startX: 0,
    startY: 0,
    startDistance: 0,
    startYaw: 0,
    startZoom: 0,
    lastX: 0,
    lastY: 0,
  });
  const cameraState = useRef({ yaw: 0, pitch: 0, zoom: 11 });
  const [footprints, setFootprints] = useState([]);
  const footprintTimerRef = useRef(0);
  const footprintSideRef = useRef(false);
  const footprintIdRef = useRef(0);

  // Detect terrain type based on position
  const getTerrainColor = (x, z) => {
    // Road zone: dark gray (around x: -40 to 40, z: -50 to 50)
    if (Math.abs(x) < 40 && Math.abs(z) < 50) {
      return '#4a4a4a'; // Dark road
    }
    // Sand zone: light sand (far left, x < -60)
    if (x < -60) {
      return '#e8d4a8'; // Light sand
    }
    // Water-adjacent sand
    if (x < -55) {
      return '#d4c494'; // Medium sand
    }
    // Grass/nature zones
    return '#7a8a3e'; // Grass green
  };

  // Create left/right shoe silhouette
  const createShoeGeometry = (isLeft) => {
    const shape = new THREE.Shape();
    // Heel
    shape.moveTo(isLeft ? -0.04 : 0.04, -0.035);
    shape.lineTo(isLeft ? -0.06 : 0.06, -0.025);
    shape.lineTo(isLeft ? -0.06 : 0.06, 0.005);
    // Arch
    shape.lineTo(isLeft ? -0.04 : 0.04, 0.02);
    shape.lineTo(isLeft ? -0.02 : 0.02, 0.028);
    // Toe
    shape.lineTo(isLeft ? -0.01 : 0.01, 0.035);
    shape.lineTo(isLeft ? 0.02 : -0.02, 0.032);
    shape.lineTo(isLeft ? 0.04 : -0.04, 0.015);
    // Outer edge
    shape.lineTo(isLeft ? 0.05 : -0.05, -0.01);
    shape.lineTo(isLeft ? 0.04 : -0.04, -0.035);
    shape.lineTo(isLeft ? -0.04 : 0.04, -0.035);
    return new THREE.ShapeGeometry(shape);
  };

  useEffect(() => {
    function onPointerDown(event) {
      if (event.pointerType === 'touch') {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element) || target.tagName !== 'CANVAS') {
        return;
      }

      if (!document.pointerLockElement) {
        document.body.requestPointerLock?.();
      }
    }

    function onPointerLockChange() {
      setPointerLocked(document.pointerLockElement === document.body);
    }

    window.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('pointerlockchange', onPointerLockChange);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
    };
  }, []);

  const keys = useRef({ forward: 0, right: 0, yaw: 0, pitch: 0 });

  useEffect(() => {
    function onKeyDown(e) {
      if (e.code === 'KeyW') keys.current.forward = 1;
      if (e.code === 'KeyS') keys.current.forward = -1;
      if (e.code === 'KeyA') keys.current.right = -1;
      if (e.code === 'KeyD') keys.current.right = 1;
    }
    function onKeyUp(e) {
      if (e.code === 'KeyW' || e.code === 'KeyS') keys.current.forward = 0;
      if (e.code === 'KeyA' || e.code === 'KeyD') keys.current.right = 0;
    }

    function onMouseMove(e) {
      if (!pointerLocked) return;
      cameraState.current.yaw -= e.movementX * 0.0025;
      keys.current.pitch -= e.movementY * 0.0025;
      keys.current.pitch = Math.max(-1.4, Math.min(1.4, keys.current.pitch));
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousemove', onMouseMove);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [pointerLocked]);

  useEffect(() => {
    function getTouchPoint(touch) {
      return { x: touch.clientX, y: touch.clientY };
    }

    function getDistance(a, b) {
      return Math.hypot(b.x - a.x, b.y - a.y);
    }

    function onTouchStart(event) {
      if (event.touches.length === 1) {
        const touch = getTouchPoint(event.touches[0]);
        touchState.current.mode = 'rotate';
        touchState.current.startX = touch.x;
        touchState.current.startY = touch.y;
        touchState.current.lastX = touch.x;
        touchState.current.lastY = touch.y;
        touchState.current.startYaw = cameraState.current.yaw;
      } else if (event.touches.length >= 2) {
        const first = getTouchPoint(event.touches[0]);
        const second = getTouchPoint(event.touches[1]);
        touchState.current.mode = 'pinch';
        touchState.current.startDistance = getDistance(first, second);
        touchState.current.startZoom = cameraState.current.zoom;
        touchState.current.startYaw = cameraState.current.yaw;
      }
    }

    function onTouchMove(event) {
      if (!ref.current || !camera) {
        return;
      }

      if (event.touches.length === 1 && touchState.current.mode === 'rotate') {
        const touch = getTouchPoint(event.touches[0]);
        const deltaX = touch.x - touchState.current.lastX;
        touchState.current.lastX = touch.x;
        touchState.current.lastY = touch.y;
        cameraState.current.yaw -= deltaX * 0.005;
      }

      if (event.touches.length >= 2 && touchState.current.mode === 'pinch') {
        const first = getTouchPoint(event.touches[0]);
        const second = getTouchPoint(event.touches[1]);
        const nextDistance = getDistance(first, second);
        const distanceDelta = touchState.current.startDistance - nextDistance;
        cameraState.current.zoom = Math.max(6, Math.min(20, touchState.current.startZoom + distanceDelta * 0.01));
      }

      event.preventDefault();
    }

    function onTouchEnd(event) {
      if (event.touches.length === 0) {
        touchState.current.mode = null;
        return;
      }

      if (event.touches.length === 1) {
        const touch = getTouchPoint(event.touches[0]);
        touchState.current.mode = 'rotate';
        touchState.current.lastX = touch.x;
        touchState.current.lastY = touch.y;
        touchState.current.startYaw = cameraState.current.yaw;
      }
    }

    window.addEventListener('touchstart', onTouchStart, { passive: false });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('touchcancel', onTouchEnd);

    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [camera]);

  useEffect(() => {
    if (!petFootprintsEnabled) {
      setFootprints([]);
      return undefined;
    }

    const id = window.setInterval(() => {
      setFootprints((prev) => prev.map((item) => ({ ...item, life: item.life - 0.1 })).filter((item) => item.life > 0));
    }, 100);

    return () => window.clearInterval(id);
  }, [petFootprintsEnabled]);

  useFrame((state, dt) => {
    // apply movement
    const k = keys.current;
    const yaw = cameraState.current.yaw;
    dir.current.set(k.right, 0, k.forward).normalize();
    const move = new THREE.Vector3();
    const currentSpeed = mounted ? speed * 2.2 : speed;
    move.copy(dir.current).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw).multiplyScalar(currentSpeed * dt);

    if (ref.current) {
      ref.current.position.add(move);
      if (typeof onPositionChange === 'function') onPositionChange(ref.current.position.clone());

      const moving = move.lengthSq() > 0.000001;
      if (petFootprintsEnabled && moving && !mounted) {
        footprintTimerRef.current += dt;
        if (footprintTimerRef.current >= 0.12) {
          footprintTimerRef.current = 0;
          footprintSideRef.current = !footprintSideRef.current;

          const back = new THREE.Vector3(0, 0, -0.45).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
          const side = new THREE.Vector3(footprintSideRef.current ? 0.16 : -0.16, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
          const pos = ref.current.position.clone().add(back).add(side);
          const terrainColor = getTerrainColor(pos.x, pos.z);

          setFootprints((prev) => [
            ...prev.slice(-28),
            {
              id: footprintIdRef.current++,
              position: [pos.x, 0.03, pos.z],
              rotation: -yaw,
              isLeft: footprintSideRef.current,
              color: terrainColor,
              life: 1.8,
            },
          ]);
        }
      }
    }
    if (camera && ref.current) {
      const moving = Math.abs(k.forward) + Math.abs(k.right) > 0;
      const t = state.clock.elapsedTime;
      const shakeX = cameraShakeEnabled && moving ? Math.sin(t * 14) * 0.08 : 0;
      const shakeY = cameraShakeEnabled && moving ? Math.cos(t * 17) * 0.05 : 0;

      const orbitOffset = new THREE.Vector3(0, 4, cameraState.current.zoom)
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraState.current.yaw)
        .add(new THREE.Vector3(shakeX, shakeY, 0));
      const target = new THREE.Vector3().copy(ref.current.position).add(orbitOffset);
      camera.position.lerp(target, 8 * dt);
      camera.lookAt(ref.current.position);
    }
  });
  return (
    <>
      {petFootprintsEnabled && (
        <group>
          {footprints.map((item) => {
            const shoeGeo = createShoeGeometry(item.isLeft);
            return (
              <mesh key={item.id} position={item.position} rotation={[-Math.PI / 2, item.rotation, 0]}>
                <primitive object={shoeGeo} />
                <meshStandardMaterial color={item.color} transparent opacity={Math.max(item.life / 1.8, 0) * 0.7} depthWrite={false} />
              </mesh>
            );
          })}
        </group>
      )}
      <group ref={ref} position={startPosition}>
        {mounted ? (
          <group>
            <Bike />
          </group>
        ) : (
          <PlayerAvatar color={avatarProps.color} shirt={avatarProps.shirt} scale={avatarProps.scale} />
        )}
      </group>
    </>
  );
}

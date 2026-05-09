import { useFrame } from '@react-three/fiber';
import { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';

export default function PlayerController({ speed = 6, camera }) {
  const ref = useRef();
  const velocity = useRef(new THREE.Vector3());
  const dir = useRef(new THREE.Vector3());
  const [pointerLocked, setPointerLocked] = useState(false);

  useEffect(() => {
    function onPointerDown() {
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
      keys.current.yaw -= e.movementX * 0.0025;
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

  useFrame((state, dt) => {
    // apply movement
    const k = keys.current;
    dir.current.set(k.right, 0, k.forward).normalize();
    const move = new THREE.Vector3();
    move.copy(dir.current).applyAxisAngle(new THREE.Vector3(0, 1, 0), k.yaw).multiplyScalar(speed * dt);

    if (ref.current) ref.current.position.add(move);
    if (camera) {
      const target = new THREE.Vector3().copy(ref.current.position).add(new THREE.Vector3(0, 4, 8).applyAxisAngle(new THREE.Vector3(0, 1, 0), k.yaw));
      camera.position.lerp(target, 8 * dt);
      camera.lookAt(ref.current.position);
    }
  });

  return <mesh ref={ref} position={[0, 1.2, 0]}>
    <sphereGeometry args={[0.25, 16, 16]} />
    <meshStandardMaterial color="#ffb04a" />
  </mesh>;
}

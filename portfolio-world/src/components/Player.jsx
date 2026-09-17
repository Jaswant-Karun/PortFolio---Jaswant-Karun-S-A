import React, { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const MIN = -150;
const MAX = 150;
const MODES = ['follow', 'drone', 'cinematic'];

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

export default function Player({ playerPosRef, onPositionChange }) {
  const groupRef = useRef();
  const keys = useRef({});
  const state = useRef({ x: 0, z: 60, y: 0, vy: 0, faceYaw: 0 });
  const rig = useRef({ yaw: 0, pitch: 0.42, distance: 10, mode: 0 });
  const drag = useRef({ active: false, lastX: 0, lastY: 0 });
  const camTarget = useRef(new THREE.Vector3());
  const lookTarget = useRef(new THREE.Vector3());
  const { gl } = useThree();

  useEffect(() => {
    const down = (e) => {
      keys.current[e.code] = true;
      if (e.code === 'KeyV') {
        rig.current.mode = (rig.current.mode + 1) % MODES.length;
      }
    };
    const up = (e) => {
      keys.current[e.code] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  // Drag-to-look (full 360) + wheel zoom on the canvas.
  useEffect(() => {
    const el = gl.domElement;
    const onPointerDown = (e) => {
      drag.current.active = true;
      drag.current.lastX = e.clientX;
      drag.current.lastY = e.clientY;
    };
    const onPointerMove = (e) => {
      if (!drag.current.active) return;
      const dx = e.clientX - drag.current.lastX;
      const dy = e.clientY - drag.current.lastY;
      drag.current.lastX = e.clientX;
      drag.current.lastY = e.clientY;
      rig.current.yaw -= dx * 0.005;
      rig.current.pitch = clamp(rig.current.pitch + dy * 0.004, 0.08, 1.25);
    };
    const onPointerUp = () => {
      drag.current.active = false;
    };
    const onWheel = (e) => {
      rig.current.distance = clamp(rig.current.distance + e.deltaY * 0.02, 4, 40);
    };
    el.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    el.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      el.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('wheel', onWheel);
    };
  }, [gl]);

  useFrame((s, delta) => {
    const st = state.current;
    const k = keys.current;
    const r = rig.current;
    const speed = k.ShiftLeft || k.ShiftRight ? 26 : 12;

    let fx = 0;
    let fz = 0;
    if (k.KeyW || k.ArrowUp) fz -= 1;
    if (k.KeyS || k.ArrowDown) fz += 1;
    if (k.KeyA || k.ArrowLeft) fx -= 1;
    if (k.KeyD || k.ArrowRight) fx += 1;

    // move relative to the camera yaw so W always goes "into the screen"
    const sin = Math.sin(r.yaw);
    const cos = Math.cos(r.yaw);
    const wx = fx * cos - fz * sin;
    const wz = fx * sin + fz * cos;

    st.x = clamp(st.x + wx * speed * delta, MIN, MAX);
    st.z = clamp(st.z + wz * speed * delta, MIN, MAX);

    if (k.Space && st.y === 0) st.vy = 9;
    st.vy -= 24 * delta;
    st.y += st.vy * delta;
    if (st.y < 0) {
      st.y = 0;
      st.vy = 0;
    }

    if (wx || wz) st.faceYaw = Math.atan2(wx, wz);

    if (groupRef.current) {
      groupRef.current.position.set(st.x, st.y, st.z);
      groupRef.current.rotation.y = st.faceYaw;
    }

    const headY = st.y + 1.6;
    const mode = MODES[r.mode];

    if (mode === 'cinematic') {
      r.yaw += delta * 0.18;
    }

    if (mode === 'drone') {
      camTarget.current.set(st.x, st.y + 70, st.z + 0.01);
      lookTarget.current.set(st.x, st.y, st.z);
    } else {
      const dist = mode === 'cinematic' ? 20 : r.distance;
      const pitch = mode === 'cinematic' ? 0.3 : r.pitch;
      const ox = Math.sin(r.yaw) * Math.cos(pitch) * dist;
      const oy = Math.sin(pitch) * dist;
      const oz = Math.cos(r.yaw) * Math.cos(pitch) * dist;
      camTarget.current.set(st.x + ox, headY + oy, st.z + oz);
      lookTarget.current.set(st.x, headY, st.z);
    }

    s.camera.position.lerp(camTarget.current, 0.14);
    s.camera.lookAt(lookTarget.current);

    if (playerPosRef.current) {
      playerPosRef.current.x = st.x;
      playerPosRef.current.z = st.z;
    }
    if (typeof onPositionChange === 'function') {
      onPositionChange({ x: st.x, z: st.z });
    }
  });

  return (
    <group ref={groupRef}>
      <mesh position={[0, 0.9, 0]}>
        <capsuleGeometry args={[0.4, 1.0, 4, 8]} />
        <meshStandardMaterial color="#ffd76a" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.9, 0]}>
        <sphereGeometry args={[0.35, 16, 16]} />
        <meshStandardMaterial color="#ffe9b0" roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.95, 0.28]}>
        <boxGeometry args={[0.4, 0.16, 0.1]} />
        <meshStandardMaterial color="#2aa7ff" emissive="#2aa7ff" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
}

import React, { useRef, useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { isLand } from '../utils/citySystem';

const MIN = -440;
const MAX = 440;
// Must match the HUD view-mode strip ids.
export const MODES = ['close', 'player', 'drone', 'airplane'];

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

export default function Player({ playerPosRef, onPositionChange, cameraMode = 'close', onCameraModeChange, mounted = false }) {
  const groupRef = useRef();
  const avatarRef = useRef();
  const boatRef = useRef();
  const keys = useRef({});
  const state = useRef({ x: 0, z: 60, y: 0, vy: 0, faceYaw: 0 });
  const rig = useRef({ yaw: 0, pitch: 0.42, distance: 10 });
  const modeRef = useRef(cameraMode);
  const mountedRef = useRef(mounted);
  const drag = useRef({ active: false, lastX: 0, lastY: 0 });
  const camTarget = useRef(new THREE.Vector3());
  const lookTarget = useRef(new THREE.Vector3());
  const { gl } = useThree();

  const boatGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);

  // HUD buttons drive the camera mode; keep the internal ref in sync.
  useEffect(() => {
    modeRef.current = MODES.includes(cameraMode) ? cameraMode : 'close';
  }, [cameraMode]);

  useEffect(() => {
    mountedRef.current = mounted;
  }, [mounted]);

  useEffect(() => {
    const down = (e) => {
      keys.current[e.code] = true;
      if (e.code === 'KeyV') {
        const next = MODES[(MODES.indexOf(modeRef.current) + 1) % MODES.length];
        modeRef.current = next;
        if (typeof onCameraModeChange === 'function') onCameraModeChange(next);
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
  }, [onCameraModeChange]);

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
      rig.current.pitch = clamp(rig.current.pitch + dy * 0.004, 0.05, 1.3);
    };
    const onPointerUp = () => {
      drag.current.active = false;
    };
    const onWheel = (e) => {
      rig.current.distance = clamp(rig.current.distance + e.deltaY * 0.02, 2, 60);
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
    const inBoat = mountedRef.current;
    const onWater = !isLand(st.x, st.z);
    const sprint = k.ShiftLeft || k.ShiftRight;

    // boat: fast on water, sluggish on land. on foot: normal on land, wading in water.
    let speed;
    if (inBoat) speed = onWater ? (sprint ? 44 : 30) : 5;
    else speed = onWater ? (sprint ? 7 : 4.5) : sprint ? 26 : 12;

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

    // vertical: jump on land; boats and swimmers ride the swell
    const t = s.clock.elapsedTime;
    if (inBoat || onWater) {
      st.vy = 0;
      st.y = -0.15 + Math.sin(t * 2.2 + st.x * 0.05) * 0.12;
    } else {
      if (k.Space && st.y <= 0.001) st.vy = 9;
      st.vy -= 24 * delta;
      st.y += st.vy * delta;
      if (st.y < 0) {
        st.y = 0;
        st.vy = 0;
      }
    }

    if (wx || wz) st.faceYaw = Math.atan2(wx, wz);

    if (groupRef.current) {
      groupRef.current.position.set(st.x, st.y, st.z);
      groupRef.current.rotation.y = st.faceYaw;
      groupRef.current.rotation.z = inBoat ? Math.sin(t * 1.8) * 0.05 : 0;
    }
    if (avatarRef.current) avatarRef.current.visible = !inBoat;
    if (boatRef.current) boatRef.current.visible = inBoat;

    const headY = st.y + 1.6;
    const mode = modeRef.current;

    if (mode === 'airplane') {
      r.yaw += delta * 0.12;
    }

    if (mode === 'drone') {
      camTarget.current.set(st.x, st.y + 70, st.z + 0.01);
      lookTarget.current.set(st.x, st.y, st.z);
    } else if (mode === 'airplane') {
      const dist = 150;
      const pitch = 0.72;
      const ox = Math.sin(r.yaw) * Math.cos(pitch) * dist;
      const oy = Math.sin(pitch) * dist;
      const oz = Math.cos(r.yaw) * Math.cos(pitch) * dist;
      camTarget.current.set(st.x + ox, st.y + oy, st.z + oz);
      lookTarget.current.set(st.x, st.y + 4, st.z);
    } else if (mode === 'player') {
      // over-the-shoulder first person
      const dist = 1.6;
      const pitch = 0.08;
      const ox = Math.sin(r.yaw) * Math.cos(pitch) * dist;
      const oy = Math.sin(pitch) * dist;
      const oz = Math.cos(r.yaw) * Math.cos(pitch) * dist;
      camTarget.current.set(st.x + ox, headY + 0.35 + oy, st.z + oz);
      lookTarget.current.set(st.x - ox * 6, headY + 0.2, st.z - oz * 6);
    } else {
      // close third-person (wheel-zoomable)
      const dist = clamp(r.distance, 3, 40);
      const pitch = r.pitch;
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
      {/* walking avatar */}
      <group ref={avatarRef}>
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
      {/* boat hull + cabin + rider when mounted */}
      <group ref={boatRef} visible={false}>
        <mesh geometry={boatGeo} position={[0, 0.35, 0]} scale={[3, 1, 7]}>
          <meshStandardMaterial color="#c0392b" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.55, 3.9]} rotation={[Math.PI / 4, 0, 0]}>
          <coneGeometry args={[1.5, 2.2, 4]} />
          <meshStandardMaterial color="#a5301f" roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.15, -1.4]}>
          <boxGeometry args={[2, 1.1, 2.4]} />
          <meshStandardMaterial color="#ecf0f1" roughness={0.45} />
        </mesh>
        <mesh position={[0, 1.5, 0.6]}>
          <capsuleGeometry args={[0.35, 0.8, 4, 8]} />
          <meshStandardMaterial color="#ffd76a" roughness={0.5} />
        </mesh>
        <mesh position={[0, 2.25, 0.6]}>
          <sphereGeometry args={[0.3, 16, 16]} />
          <meshStandardMaterial color="#ffe9b0" roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

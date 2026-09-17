import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function Citizen({ id, x = 0, z = 0, color = '#ff9d2f', speed = 0.6, stride = 0.45, direction = 1 }) {
  const ref = useRef();
  const offset = useRef(Math.random() * Math.PI * 2);

  useFrame((state) => {
    const t = state.clock.elapsedTime * speed + offset.current;
    if (ref.current) {
      ref.current.position.x = x + Math.sin(t * 0.4) * stride * direction;
      ref.current.position.z = z + Math.cos(t * 0.35) * (stride * 0.6) * direction;
      ref.current.rotation.y = Math.atan2(Math.cos(t * 0.35) * (stride * 0.6), Math.sin(t * 0.4) * stride) + (Math.PI / 2);
      ref.current.position.y = 0.02 + Math.abs(Math.sin(t * 2.6)) * 0.03;
    }
  });

  return (
    <group ref={ref} name={id} position={[x, 0, z]}> 
      <mesh position={[0, 0.62, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.18, 1.06, 8]} />
        <meshStandardMaterial color={color} roughness={0.6} metalness={0.02} />
      </mesh>
      <mesh position={[0, 1.32, 0]} castShadow>
        <sphereGeometry args={[0.22, 10, 10]} />
        <meshStandardMaterial color="#f7fbff" emissive="#f7fbff" emissiveIntensity={0.02} />
      </mesh>
    </group>
  );
}

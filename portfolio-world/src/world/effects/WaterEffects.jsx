import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function WaterSurface({ position = [0, 0, 0], rotation = [-Math.PI / 2, 0, 0], size = [100, 100], color = '#5fb8ff', opacity = 0.96 }) {
  const materialRef = useRef();

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uColor: { value: new THREE.Color(color) },
    uOpacity: { value: opacity }
  }), [color, opacity]);

  const vertexShader = `
    varying vec2 vUv;
    varying vec3 vWorld;
    uniform float uTime;
    void main() {
      vUv = uv;
      vec3 p = position;
      float waveA = sin((p.x * 0.22) + uTime * 1.8) * 0.28;
      float waveB = cos((p.y * 0.18) + uTime * 1.3) * 0.22;
      float waveC = sin((p.x + p.y) * 0.11 + uTime * 2.1) * 0.16;
      p.z += waveA + waveB + waveC;
      vWorld = p;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
  `;

  const fragmentShader = `
    varying vec2 vUv;
    varying vec3 vWorld;
    uniform vec3 uColor;
    uniform float uTime;
    uniform float uOpacity;
    void main() {
      vec3 deep = vec3(0.02, 0.07, 0.17);
      vec3 mid = mix(deep, uColor, 0.72);
      float foamBand = smoothstep(0.55, 0.98, abs(sin(vUv.x * 12.0 + uTime * 1.4)));
      float fresnel = pow(1.0 - abs(normalize(vec3(0.0, 0.0, 1.0)).z), 2.0);
      float shimmer = 0.34 + 0.66 * pow(abs(sin(uTime * 1.7 + vUv.y * 14.0)), 10.0);
      vec3 col = mix(mid, vec3(1.0), shimmer * 0.12);
      col = mix(col, vec3(0.92, 0.98, 1.0), foamBand * 0.16 + fresnel * 0.1);
      gl_FragColor = vec4(col, uOpacity);
    }
  `;

  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <shaderMaterial ref={materialRef} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} transparent />
    </mesh>
  );
}

export function WaterfallCascade({ position = [0, 0, 0], height = 8, width = 3.2, color = '#77ecff' }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[width, height, 0.35]} />
        <meshStandardMaterial color={color} transparent opacity={0.58} emissive={color} emissiveIntensity={0.18} />
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <torusGeometry args={[width * 0.48, 0.16, 12, 28]} />
        <meshStandardMaterial color="#f5fdff" emissive="#dff7ff" emissiveIntensity={0.14} />
      </mesh>
      <mesh position={[0, height * 0.7, 0.24]}>
        <planeGeometry args={[width * 0.9, height * 0.9, 1, 12]} />
        <meshStandardMaterial color="#b5f3ff" opacity={0.36} transparent />
      </mesh>
    </group>
  );
}

export default function WaterEffects() {
  return null;
}

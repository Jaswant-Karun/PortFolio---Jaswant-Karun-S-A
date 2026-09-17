import React, { Suspense, useEffect, useMemo } from 'react';
import * as THREE from 'three';

function hashString(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function randomFactory(seedValue) {
  let seed = seedValue >>> 0;
  return function random() {
    seed += 0x6d2b79f5;
    let value = Math.imul(seed ^ (seed >>> 15), seed | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function getIslandHeight(type) {
  switch (type) {
    case 'city':
    case 'tech-city':
    case 'tech':
      return 3.2;
    case 'tower':
      return 3.0;
    case 'sky':
      return 5.0;
    case 'nature':
      return 2.6;
    case 'lava':
      return 2.7;
    case 'water':
      return 1.9;
    case 'underground':
      return 1.6;
    default:
      return 2.8;
  }
}

function buildIslandShape(radius, seed, type) {
  const random = randomFactory(seed);
  const shape = new THREE.Shape();
  const points = type === 'sky' ? 16 : type === 'water' ? 18 : 14;
  const baseX = radius * (type === 'water' ? 1.15 : 1);
  const baseY = radius * (type === 'water' ? 0.72 : 0.84);

  for (let index = 0; index <= points; index += 1) {
    const angle = (index / points) * Math.PI * 2;
    const wobbleA = 1 + Math.sin(angle * 3 + seed) * 0.18 + Math.cos(angle * 5.1 + seed * 0.11) * 0.12;
    const wobbleB = 1 + Math.cos(angle * 2.3 - seed) * 0.16 + Math.sin(angle * 4.6 + seed * 0.17) * 0.1;
    const stretch = 0.74 + random() * 0.42;
    const x = Math.cos(angle) * baseX * wobbleA * stretch;
    const y = Math.sin(angle) * baseY * wobbleB * (type === 'water' ? 0.8 : 1);

    if (index === 0) {
      shape.moveTo(x, y);
    } else {
      shape.lineTo(x, y);
    }
  }

  shape.closePath();
  return shape;
}

export default function Island({ island, children, islandContent: IslandContent }) {
  const terrainGeometry = useMemo(() => {
    const shape = buildIslandShape(island.radius, hashString(`${island.id}-island`), island.type);
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 4,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.9,
      bevelThickness: 0.9,
      curveSegments: 12,
      steps: 1,
    });
    geometry.center();
    return geometry;
  }, [island.id, island.radius, island.type]);

  useEffect(() => () => terrainGeometry.dispose(), [terrainGeometry]);

  const islandHeight = getIslandHeight(island.type);

  return (
    <group position={[island.position.x, islandHeight, island.position.z]}>
      {/* Island base terrain */}
      <mesh geometry={terrainGeometry} rotation={[-Math.PI / 2, 0, 0]} receiveShadow castShadow>
        <meshStandardMaterial
          color={island.color}
          metalness={0.08}
          roughness={0.92}
          emissive={island.color}
          emissiveIntensity={0.08}
        />
      </mesh>

      {/* Soft water skirt below the island */}
      <mesh position={[0, -5.8, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[island.radius * 1.05, 40]} />
        <meshStandardMaterial color="#2aa7ff" transparent opacity={0.18} />
      </mesh>

      {/* Island content/scenes */}
      <Suspense fallback={null}>
        {IslandContent && <IslandContent island={island} />}
        {children}
      </Suspense>
    </group>
  );
}

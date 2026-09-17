import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { Float, Grid, Text } from '@react-three/drei';


import * as THREE from 'three';
import { ISLANDS, calculateCameraPosition, getIslandsList } from '../utils/islandSystem';
import Fog from '../world/environment/Fog';
import Island from './Island';
import PlayerController from '../player/PlayerController';
import InteractionTerminal from './InteractionTerminal';
import PostProcess from './PostProcess';
import ProjectMuseum from '../world/buildings/ProjectMuseum';
import ResumeBuilding from '../world/buildings/ResumeBuilding';
import Shops from '../world/buildings/Shops';
const rand = (v) => Math.abs(Math.sin(v * 12.9898) * 43758.5453) % 1;
import Skyscrapers from '../world/buildings/Skyscrapers';
import SmallHomes from '../world/buildings/SmallHomes';
import Apartments from '../world/buildings/Apartments';

// Scene imports
import CityScene from '../scenes/CityScene';
import TechCity from '../scenes/TechCity';
import MainWorld from '../scenes/MainWorld';
import LavaZone from '../scenes/LavaZone';
import WaterfallArea from '../scenes/WaterfallArea';

function CameraController({ playerPos, cameraMode }) {
  const { camera } = useThree();
  const targetPos = useMemo(() => calculateCameraPosition(playerPos, cameraMode), [playerPos, cameraMode]);

  useFrame(() => {
    if (camera) {
      const wideMode = cameraMode === 'drone' || cameraMode === 'airplane';
      const nextFov = wideMode ? 82 : cameraMode === 'player' ? 62 : 54;
      if (camera.fov !== nextFov) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }
      camera.position.lerp(
        new THREE.Vector3(targetPos.x, targetPos.y, targetPos.z),
        0.08
      );
      const lookAt = new THREE.Vector3(playerPos.x, playerPos.y + 0.6, playerPos.z);
      camera.lookAt(lookAt);
    }
  });

  return null;
}

const IslandMarkers = React.memo(function IslandMarkers({ islands }) {
  return (
    <>
      {islands.map((island) => (
        <group key={island.id} position={[island.position.x, 12, island.position.z]}>
          <Text fontSize={0.8} color={island.color} anchorX="center" anchorY="middle">
            {island.name}
          </Text>
        </group>
      ))}
    </>
  );
});

function OceanPlane() {
  const matRef = useRef();

  useFrame((state) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
  });

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#2aa7ff') }
    }),
    []
  );

  const vertexShader = `
    varying vec2 vUv;
    uniform float uTime;
    void main() {
      vUv = uv;
      vec3 p = position;
      float w = sin((p.x + uTime*0.8)*0.08) * 0.3 + cos((p.y + uTime*0.6)*0.06) * 0.25;
      p.z += w * 0.4;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
  `;

  const fragmentShader = `
    uniform vec3 uColor;
    uniform float uTime;
    varying vec2 vUv;
    void main() {
      vec3 base = mix(vec3(0.01,0.04,0.12), uColor, 0.75);
      float glint = 0.3 + 0.7 * pow(abs(sin(uTime*1.2 + vUv.x*4.0)), 10.0);
      vec3 col = mix(base, vec3(0.8,0.95,1.0), glint * 0.15);
      gl_FragColor = vec4(col, 0.92);
    }
  `;

  return (
    <mesh position={[0, -12, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[600, 600]} />
      <shaderMaterial ref={matRef} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} transparent />
    </mesh>
  );
}

function OceanFishSchool() {
  const fish = useMemo(() => Array.from({ length: 14 }, (_, index) => ({
    angle: index * 0.45,
    radius: 135 + (index % 4) * 9,
    speed: 0.35 + (index % 3) * 0.08,
    y: -0.15 + (index % 2) * 0.12,
    color: ['#8be8ff', '#6ec6ff', '#9be0ff', '#b4f2ff'][index % 4],
  })), []);

  return (
    <group>
      {fish.map((item, index) => (
        <Fish key={index} {...item} />
      ))}
    </group>
  );
}

function Fish({ angle, radius, speed, y, color }) {
  const ref = useRef();
  useFrame((state) => {
    const t = state.clock.elapsedTime * speed;
    if (!ref.current) return;
    const x = Math.cos(angle + t) * radius;
    const z = Math.sin(angle + t) * radius;
    ref.current.position.set(x, y, z);
    ref.current.rotation.y = -angle - t + Math.PI / 2;
    ref.current.position.y += Math.sin(t * 5) * 0.08;
  });

  return (
    <group ref={ref}>
      <mesh>
        <sphereGeometry args={[0.35, 10, 10]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.2} />
      </mesh>
      <mesh position={[-0.5, 0, 0]}>
        <coneGeometry args={[0.22, 0.7, 8]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.1} />
      </mesh>
    </group>
  );
}

// Simple traffic mover used on islands
const TrafficMover = React.memo(function TrafficMover({ config, index }) {
  const ref = useRef();
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (!ref.current) return;
    if (config.lane === 'horizontal') {
      const dir = Math.sign(config.speed || 1);
      const x0 = config.x ?? -60;
      const speed = Math.abs(config.speed || 6) * 0.02;
      const x = ((x0 + t * speed * (index % 2 === 0 ? 1 : -1)) + 2000) % 200 - 100;
      ref.current.position.set(x, 0.42 + (index % 2) * 0.04, config.z ?? 0);
      ref.current.rotation.y = dir < 0 ? Math.PI : 0;
    } else {
      const dir = Math.sign(config.speed || 1);
      const z0 = config.z ?? -60;
      const speed = Math.abs(config.speed || 6) * 0.02;
      const z = ((z0 + t * speed * (index % 2 === 0 ? 1 : -1)) + 2000) % 200 - 100;
      ref.current.position.set(config.x ?? 0, 0.42 + (index % 2) * 0.04, z);
      ref.current.rotation.y = dir < 0 ? Math.PI / 2 : -Math.PI / 2;
    }
  });

  // Simple vehicle geometry placeholder
  return (
    <group ref={ref}>
      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[1.2, 0.5, 0.7]} />
        <meshStandardMaterial color="#ffcf4d" />
      </mesh>
    </group>
  );
});

// Lightweight waterfall used for island features
function Waterfall({ position = [0, 0, 0], height = 6, width = 2.2, color = '#7ee7ff' }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[width, height, 0.32]} />
        <meshStandardMaterial color={color} transparent opacity={0.6} emissive={color} emissiveIntensity={0.22} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <torusGeometry args={[width * 0.45, 0.12, 12, 24]} />
        <meshStandardMaterial color="#f6fdff" emissive="#f0ffff" emissiveIntensity={0.08} />
      </mesh>
    </group>
  );
}

function RoadStrip({ position = [0, 0, 0], length = 18, width = 8.2, rotation = 0 }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[length, width]} />
        <meshStandardMaterial color="#243041" roughness={0.95} metalness={0.03} />
      </mesh>
      <mesh position={[0, 0.022, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[length * 0.96, width * 0.09]} />
        <meshStandardMaterial color="#ffd56b" emissive="#ffcf4d" emissiveIntensity={0.12} />
      </mesh>
      <mesh position={[0, 0.022, width * 0.32]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[length * 0.94, width * 0.06]} />
        <meshStandardMaterial color="#f9fbff" opacity={0.82} transparent />
      </mesh>
      <mesh position={[0, 0.022, -width * 0.32]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[length * 0.94, width * 0.06]} />
        <meshStandardMaterial color="#f9fbff" opacity={0.82} transparent />
      </mesh>
    </group>
  );
}

function BuildingWithWindows({ position = [0, 0, 0], width = 2.4, height = 6, depth = 2.4, color = '#ffffff', index = 0 }) {
  const seed = (index * 12821) % 10000;
  const rand = (v) => Math.abs(Math.sin((v + seed) * 12.9898) * 43758.5453) % 1;
  
  // Determine window layout based on building dimensions
  const windowCountX = Math.max(2, Math.floor(width * 1.2));
  const windowCountY = Math.max(2, Math.floor(height * 0.6));
  const windowSpacingX = width / (windowCountX + 1);
  const windowSpacingY = height / (windowCountY + 1);
  
  return (
    <group position={position}>
      {/* Main building body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={color} metalness={0.12} roughness={0.4} />
      </mesh>
      
      {/* Windows - front face */}
      {Array.from({ length: windowCountY }).map((_, y) =>
        Array.from({ length: windowCountX }).map((_, x) => {
          const litWindow = rand(x + y * 100) > 0.35;
          const wX = -width / 2 + windowSpacingX * (x + 1);
          const wY = -height / 2 + windowSpacingY * (y + 1);
          return (
            <mesh key={`w-f-${x}-${y}`} position={[wX, wY, depth / 2 + 0.01]}>
              <boxGeometry args={[0.28, 0.28, 0.05]} />
              <meshStandardMaterial
                color={litWindow ? '#ffee88' : '#1a1a2e'}
                emissive={litWindow ? '#ffaa00' : '#0a0a10'}
                emissiveIntensity={litWindow ? 0.8 : 0.1}
                metalness={0.6}
                roughness={0.2}
              />
            </mesh>
          );
        })
      )}
      
      {/* Windows - back face */}
      {Array.from({ length: windowCountY }).map((_, y) =>
        Array.from({ length: windowCountX }).map((_, x) => {
          const litWindow = rand(x + y * 100 + 1000) > 0.4;
          const wX = -width / 2 + windowSpacingX * (x + 1);
          const wY = -height / 2 + windowSpacingY * (y + 1);
          return (
            <mesh key={`w-b-${x}-${y}`} position={[wX, wY, -depth / 2 - 0.01]}>
              <boxGeometry args={[0.28, 0.28, 0.05]} />
              <meshStandardMaterial
                color={litWindow ? '#ffee88' : '#1a1a2e'}
                emissive={litWindow ? '#ffaa00' : '#0a0a10'}
                emissiveIntensity={litWindow ? 0.8 : 0.1}
                metalness={0.6}
                roughness={0.2}
              />
            </mesh>
          );
        })
      )}
      
      {/* Door */}
      <mesh position={[0, -height / 2 + 0.5, depth / 2 + 0.01]}>
        <boxGeometry args={[0.35, 1.0, 0.05]} />
        <meshStandardMaterial color="#3d2817" roughness={0.7} metalness={0.1} />
      </mesh>
      
      {/* Door handle */}
      <mesh position={[0.15, -height / 2 + 0.5, depth / 2 + 0.08]}>
        <cylinderGeometry args={[0.05, 0.05, 0.1, 8]} rotation={[0, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#ffd76a" metalness={0.8} />
      </mesh>
    </group>
  );
}

function ProfessionalDistrict({ island, halfWidth = 20, halfHeight = 18 }) {
  const isUrban = island.type === 'city' || island.type === 'tech-city' || island.type === 'tech' || island.type === 'tower';

  if (!isUrban) {
    return null;
  }

  return (
    <group>
      <RoadStrip position={[0, 0.04, -halfHeight * 0.36]} length={halfWidth * 2.1} width={7.2} rotation={0.02} />
      <RoadStrip position={[0, 0.04, halfHeight * 0.08]} length={halfWidth * 1.7} width={6.2} rotation={Math.PI / 2} />
      <RoadStrip position={[-halfWidth * 0.45, 0.04, halfHeight * 0.28]} length={halfHeight * 1.5} width={5.2} rotation={0.86} />
      <RoadStrip position={[halfWidth * 0.48, 0.04, -halfHeight * 0.18]} length={halfHeight * 1.65} width={5.4} rotation={-0.62} />

      <ProjectMuseum position={[-halfWidth * 0.58, 0.08, -halfHeight * 0.18]} />
      <ResumeBuilding position={[halfWidth * 0.1, 0.08, halfHeight * 0.16]} height={18} color="#d7e3ef" />
      <Skyscrapers position={[halfWidth * 0.55, 0.08, -halfHeight * 0.28]} height={28} width={6} color="#bfd0e2" />
      <Shops position={[-halfWidth * 0.05, 0.08, halfHeight * 0.35]} color="#f0c16d" />
      <Apartments position={[halfWidth * 0.56, 0.08, halfHeight * 0.32]} height={14} width={5.2} color="#d9e6f5" />
      <SmallHomes position={[-halfWidth * 0.74, 0.08, halfHeight * 0.4]} count={4} color="#d7c39b" />
    </group>
  );
}

const Tree = React.memo(function Tree({ position = [0, 0, 0], height = 2.4, leafColor = '#7df2a4' }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.22, height, 6]} />
        <meshStandardMaterial color="#6b4a2b" roughness={1} />
      </mesh>
      <mesh position={[0, height + 0.55, 0]} castShadow>
        <sphereGeometry args={[0.72, 10, 10]} />
        <meshStandardMaterial color={leafColor} emissive={leafColor} emissiveIntensity={0.16} roughness={0.9} />
      </mesh>
      <mesh position={[0.28, height + 0.35, 0.18]} castShadow>
        <sphereGeometry args={[0.44, 10, 10]} />
        <meshStandardMaterial color={leafColor} emissive={leafColor} emissiveIntensity={0.1} roughness={0.92} />
      </mesh>
    </group>
  );
});

const TrafficLight = React.memo(function TrafficLight({ position = [0, 0, 0], rotation = 0, colorIndex = 0 }) {
  const colors = ['#ff4d4d', '#ffd84d', '#5dff86'];
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.08, 0.1, 3, 8]} />
        <meshStandardMaterial color="#6b7280" />
      </mesh>
      <mesh position={[0.22, 2.55, 0]}>
        <boxGeometry args={[0.38, 0.8, 0.26]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      {colors.map((color, index) => (
        <mesh key={color} position={[0.22, 2.8 - index * 0.25, 0.15]}>
          <sphereGeometry args={[0.08, 10, 10]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={index === colorIndex ? 1.5 : 0.15}
          />
        </mesh>
      ))}
    </group>
  );
});

function WorldContent({ playerPos, onSelectDistrict, onPlayerMove, cameraMode, lowDetail = false }) {
  const { camera } = useThree();
  const islands = useMemo(() => getIslandsList(), []);
  const buildingDistanceThreshold = lowDetail ? 80 : 200;

  // Generate per-island content (buildings, roads, citizens, traffic, special features)
  const islandContents = useMemo(() => {
    return islands.map((island, idx) => {
      const buildings = [];
      const roads = [];
      const citizens = [];
      const trees = [];
      const traffic = [];
      const bridges = [];
      const lamps = [];
      const lights = [];

      const urbanIsland = island.type === 'city' || island.type === 'tech-city' || island.type === 'tech' || island.type === 'tower';
      // reduce complexity when lowDetail requested
      const cols = lowDetail ? Math.max(6, Math.floor((urbanIsland ? 12 : 6) * 0.5)) : (urbanIsland ? 16 + Math.floor(rand(1) * 8) : 8 + Math.floor(rand(1) * 5));
      const rows = lowDetail ? Math.max(5, Math.floor((urbanIsland ? 12 : 6) * 0.5)) : (urbanIsland ? 15 + Math.floor(rand(2) * 8) : 7 + Math.floor(rand(2) * 5));
      const cell = Math.max(3.8, Math.floor((island.radius * (urbanIsland ? 1.08 : 0.95)) / Math.max(cols, rows)));
      const halfW = (cols - 1) * cell * 0.5;
      const halfH = (rows - 1) * cell * 0.5;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = (c * cell - halfW) + (rand(c + r) - 0.5) * 2;
          const z = (r * cell - halfH) + (rand(c * 3.1 + r) - 0.5) * 2;
          const w = 2.4 + rand(c + r + 5) * 3.0;
          const d = 2.4 + rand(c + r + 7) * 3.0;
          const h = urbanIsland ? 6 + Math.floor(rand(c * 9 + r) * 20) : 3 + Math.floor(rand(c * 9 + r) * 10);
          const color = `hsl(${Math.floor(rand(c + r) * 360)}, 70%, ${urbanIsland ? 42 + Math.floor(rand(c + 1) * 24) : 40 + Math.floor(rand(c + 1) * 30)}%)`;
          buildings.push({ x, z, w, d, h, color });
        }
      }

      for (let r = 0; r <= rows; r++) {
        roads.push({ x: 0, z: r * cell - halfH - cell * 0.5, length: cols * cell + 8, rotation: 0 });
      }
      for (let c = 0; c <= cols; c++) {
        roads.push({ x: c * cell - halfW - cell * 0.5, z: 0, length: rows * cell + 8, rotation: Math.PI / 2 });
      }

      if (island.type === 'city' || island.type === 'tech-city' || island.type === 'tech') {
        bridges.push({ x: 0, z: -halfH - 15, length: cols * cell * 0.85 + 10, height: 5 });
        
        // Add many more lamp posts throughout the city
        for (let l = 0; l < cols; l++) {
          lamps.push({ x: -halfW + l * cell, z: -halfH * 0.6 });
          lamps.push({ x: -halfW + l * cell, z: halfH * 0.6 });
        }
        for (let l = 0; l < rows; l++) {
          lamps.push({ x: -halfW * 0.6, z: -halfH + l * cell });
          lamps.push({ x: halfW * 0.6, z: -halfH + l * cell });
        }
        
        // Add many traffic lights at intersections
        for (let r = 0; r < rows - 2; r += 2) {
          for (let c = 0; c < cols - 2; c += 2) {
            const lx = (c * cell - halfW);
            const lz = (r * cell - halfH);
            lights.push({ x: lx + cell, z: lz, rotation: 0, colorIndex: (idx + r + c) % 3 });
            lights.push({ x: lx, z: lz + cell, rotation: Math.PI / 2, colorIndex: (idx + r + c + 1) % 3 });
          }
        }
      }

      const citizenCountBase = island.type === 'city' || island.type === 'tech-city' || island.type === 'tech' ? 80 + Math.floor(rand(idx + 4) * 60) : 35 + Math.floor(rand(idx + 4) * 40);
      const citizenCount = lowDetail ? Math.max(6, Math.floor(citizenCountBase * 0.18)) : citizenCountBase;
      for (let i = 0; i < citizenCount; i++) {
        const cx = (rand(i + 2) - 0.5) * cols * cell * 0.95;
        const cz = (rand(i + 3) - 0.5) * rows * cell * 0.95;
        citizens.push({ id: `${island.id}-c-${i}`, x: cx, z: cz, color: `hsl(${Math.floor(rand(i) * 360)},80%,55%)`, speed: 0.5 + rand(i) * 0.8, stride: 0.2 + rand(i + 1) * 0.3 });
      }

      if (island.type === 'nature') {
        const treeCount = 26 + Math.floor(rand(idx + 12) * 18);
        for (let i = 0; i < treeCount; i++) {
          trees.push({
            x: (rand(i + 11) - 0.5) * island.radius * 1.2,
            z: (rand(i + 21) - 0.5) * island.radius * 1.2,
            height: 1.8 + rand(i + 31) * 1.7,
            leafColor: ['#7df2a4', '#58c46b', '#a8ff8b', '#3fd19d'][Math.floor(rand(i + 41) * 4)],
          });
        }
      }

      if (island.type === 'city' || island.type === 'tech-city' || island.type === 'tech') {
        const treeCount = 10 + Math.floor(rand(idx + 22) * 10);
        for (let i = 0; i < treeCount; i++) {
          trees.push({
            x: (rand(i + 51) - 0.5) * cols * cell * 0.75,
            z: (rand(i + 61) - 0.5) * rows * cell * 0.75,
            height: 1.2 + rand(i + 71) * 1.0,
            leafColor: ['#7df2a4', '#8fd8ff', '#ffd76a'][Math.floor(rand(i + 81) * 3)],
          });
        }
      }

      const trafficCountBase = urbanIsland ? 18 + Math.floor(rand(idx + 9) * 14) : 6 + Math.floor(rand(idx + 9) * 8);
      const trafficCount = lowDetail ? Math.max(3, Math.floor(trafficCountBase * 0.25)) : trafficCountBase;
      for (let t = 0; t < trafficCount; t++) {
        traffic.push({ lane: t % 2 === 0 ? 'horizontal' : 'vertical', x: (rand(t) - 0.5) * cols * cell * 0.85, z: (rand(t + 1) - 0.5) * rows * cell * 0.85, type: t % 3 === 0 ? 'bike' : t % 3 === 1 ? 'car' : 'hover', speed: 5 + Math.floor(rand(t + 5) * 6) });
      }

      const features = {};
      if (island.type === 'lava') features.lavaPools = [{ x: 8, z: -6, radius: 8 }];
      if (island.type === 'water') features.waterfalls = [{ x: -6, z: 10, height: 8 }];
      if (island.type === 'nature') features.gardens = [{ x: 6, z: 6, w: 10, d: 12 }];
      if (island.type === 'sky') features.clouds = [{ x: -4, z: -2, s: 1.8 }, { x: 7, z: 4, s: 2.2 }];
      if (island.type === 'underground') features.tunnels = [{ x: 0, z: 0, w: 8, d: 14 }];
      if (island.type === 'tower') features.obelisks = [{ x: -6, z: -4, h: 10 }, { x: 6, z: 4, h: 12 }];

      return { islandId: island.id, buildings, roads, citizens, trees, traffic, features, bridges, lamps, lights };
    });
  }, [islands, lowDetail]);

  return (
    <>
      {/* Ocean base */}
      <OceanPlane />

      {/* All islands with generated content */}
      {islands.map((island, i) => {
        const content = islandContents[i];
        return (
          <Island key={island.id} island={island} islandContent={null}>
            <group>
              {content.buildings.map((b, idx) => {
                  const buildingPos = new THREE.Vector3(b.x, 0, b.z);
                  const distance = camera.position.distanceTo(buildingPos);
                  if (distance > buildingDistanceThreshold) return null;
                  return (
                    <group key={`b-${island.id}-${idx}`} position={[b.x, 0.04, b.z]}>
                      <BuildingWithWindows
                        position={[0, b.h / 2, 0]}
                        width={b.w}
                        height={b.h}
                        depth={b.d}
                        color={b.color}
                        index={idx}
                      />
                    </group>
                  );
                })}

              {content.bridges.map((bridge, idx) => (
                <group key={`bridge-${island.id}-${idx}`} position={[bridge.x, 0.6, bridge.z]}>
                  <mesh position={[0, 1.6, 0]}>
                    <boxGeometry args={[bridge.length, 0.35, 4]} />
                    <meshStandardMaterial color="#7f5a3a" roughness={0.8} />
                  </mesh>
                  <mesh position={[-bridge.length * 0.25, 0.4, 0]}>
                    <boxGeometry args={[1.2, bridge.height, 1.2]} />
                    <meshStandardMaterial color="#2f3848" />
                  </mesh>
                  <mesh position={[bridge.length * 0.25, 0.4, 0]}>
                    <boxGeometry args={[1.2, bridge.height, 1.2]} />
                    <meshStandardMaterial color="#2f3848" />
                  </mesh>
                </group>
              ))}
            </group>

            <group>
              {content.roads.map((r, ri) => (
                <RoadStrip key={`road-${island.id}-${ri}`} position={[r.x, 0.03, r.z]} length={r.length} width={8.2} rotation={r.rotation} />
              ))}
            </group>

            <ProfessionalDistrict island={island} halfWidth={island.radius * 0.8} halfHeight={island.radius * 0.72} />

            {content.citizens.map((c) => {
              const citizenPos = new THREE.Vector3(c.x, 0, c.z);
              if (camera.position.distanceTo(citizenPos) > buildingDistanceThreshold) return null;
              return (
                <Float key={`cit-${c.id}`} speed={0.6} rotationIntensity={0.3} floatIntensity={0.15}>
                  <mesh position={[c.x, 0.5, c.z]} castShadow>
                    <cylinderGeometry args={[0.14, 0.2, 0.9, 8]} />
                    <meshStandardMaterial color={c.color} roughness={0.9} />
                  </mesh>
                </Float>
              );
            })}

            {content.trees?.map((tree, ti) => {
              const treePos = new THREE.Vector3(tree.x, 0, tree.z);
              if (camera.position.distanceTo(treePos) > buildingDistanceThreshold) return null;
              return (
                <Tree key={`tree-${island.id}-${ti}`} position={[tree.x, 0.04, tree.z]} height={tree.height} leafColor={tree.leafColor} />
              );
            })}

            {content.traffic.map((t, ti) => {
              const trafficPos = new THREE.Vector3(t.x, 0, t.z);
              if (camera.position.distanceTo(trafficPos) > buildingDistanceThreshold) return null;
              return (
                <group key={`tm-${island.id}-${ti}`}>
                  <TrafficMover config={t} index={ti} />
                </group>
              );
            })}

              {content.lights?.map((light, idx) => (
                <TrafficLight
                  key={`light-${island.id}-${idx}`}
                  position={[light.x, 0, light.z]}
                  rotation={light.rotation}
                  colorIndex={light.colorIndex}
                />
              ))}

            {content.lamps?.map((lamp, idx) => (
              <group key={`lamp-${island.id}-${idx}`} position={[lamp.x, 0, lamp.z]}>
                <mesh position={[0, 1.6, 0]}>
                  <cylinderGeometry args={[0.08, 0.1, 3.2, 8]} />
                  <meshStandardMaterial color="#6f7a88" />
                </mesh>
                <mesh position={[0.5, 3.0, 0]}>
                  <sphereGeometry args={[0.16, 10, 10]} />
                  <meshStandardMaterial color="#ffd76a" emissive="#ffd76a" emissiveIntensity={1.4} />
                </mesh>
              </group>
            ))}

            {content.features.lavaPools && content.features.lavaPools.map((lp, k) => (
              <mesh key={`lava-${island.id}-${k}`} position={[lp.x, 0.1, lp.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <circleGeometry args={[lp.radius, 24]} />
                <meshStandardMaterial color="#ff6b35" emissive="#ff4a1a" emissiveIntensity={0.6} roughness={0.2} metalness={0.1} />
              </mesh>
            ))}

            {content.features.waterfalls && content.features.waterfalls.map((wf, k) => (
              <group key={`wf-${island.id}-${k}`} position={[wf.x, 0.02, wf.z]}>
                <Waterfall position={[0, 0, 0]} height={wf.height} width={3} color="#7ee7ff" />
              </group>
            ))}

            {content.features.gardens && content.features.gardens.map((g, k) => (
              <mesh key={`garden-${island.id}-${k}`} position={[g.x, 0.01, g.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[g.w, g.d]} />
                <meshStandardMaterial color="#4faa4d" roughness={1} />
              </mesh>
            ))}

            {content.features.clouds && content.features.clouds.map((cloud, k) => (
              <group key={`cloud-${island.id}-${k}`} position={[cloud.x, 6, cloud.z]}>
                <mesh scale={cloud.s}>
                  <sphereGeometry args={[1.8, 10, 10]} />
                  <meshStandardMaterial color="#ffffff" transparent opacity={0.85} />
                </mesh>
                <mesh position={[1.3, 0.15, 0.4]} scale={cloud.s * 0.8}>
                  <sphereGeometry args={[1.5, 10, 10]} />
                  <meshStandardMaterial color="#f7fbff" transparent opacity={0.75} />
                </mesh>
              </group>
            ))}

            {content.features.tunnels && content.features.tunnels.map((tunnel, k) => (
              <group key={`tunnel-${island.id}-${k}`} position={[tunnel.x, 0.02, tunnel.z]}>
                <mesh position={[0, 0.5, 0]}>
                  <boxGeometry args={[tunnel.w, 1, tunnel.d]} />
                  <meshStandardMaterial color="#3c334d" roughness={0.95} />
                </mesh>
                <mesh position={[0, 1.1, 0]}>
                  <torusGeometry args={[tunnel.w * 0.35, 0.15, 10, 18]} />
                  <meshStandardMaterial color="#8d7fff" emissive="#8d7fff" emissiveIntensity={0.5} />
                </mesh>
              </group>
            ))}

            {content.features.obelisks && content.features.obelisks.map((ob, k) => (
              <mesh key={`obel-${island.id}-${k}`} position={[ob.x, ob.h / 2, ob.z]} castShadow>
                <cylinderGeometry args={[0.6, 1.2, ob.h, 6]} />
                <meshStandardMaterial color="#ffd9a6" emissive="#ffbe7a" emissiveIntensity={0.18} />
              </mesh>
            ))}
          </Island>
        );
      })}

      {/* Island name markers */}
      <IslandMarkers islands={islands} />

      {/* Grid overlay */}
      <Grid
        position={[0, 0.01, 0]}
        args={[600, 600]}
        cellSize={20}
        cellThickness={0.3}
        cellColor="#1a3a4a"
        sectionSize={100}
        sectionThickness={0.8}
        sectionColor="#3a7aaa"
        fadeDistance={200}
        fadeStrength={0.8}
        infiniteGrid
      />

      <OceanFishSchool />
    </>
  );
}

function SceneContainer({ onSelectDistrict, onPlayerMove, onNpcTalk, avatarProps = {}, cameraMode: controlledCameraMode, onCameraModeChange, lowDetail = false }) {
  const { camera } = useThree();
  const playerRef = useRef();
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 2.4, z: 0 });
  const [cameraMode, setCameraMode] = useState('close');
  const activeCameraMode = controlledCameraMode ?? cameraMode;

  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key === 'v' || e.key === 'V') {
        const modes = ['close', 'player', 'drone', 'airplane'];
        const current = modes.indexOf(activeCameraMode);
        const nextMode = modes[(current + 1) % modes.length];
        if (typeof onCameraModeChange === 'function') {
          onCameraModeChange(nextMode);
        } else {
          setCameraMode(nextMode);
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [activeCameraMode, onCameraModeChange]);

  return (
    <>
      <color attach="background" args={['#87ceeb']} />
      <Fog color="#87ceeb" near={60} far={400} />

      <ambientLight intensity={1.65} />
      <hemisphereLight skyColor="#98e6ff" groundColor="#223241" intensity={1.15} />

      <directionalLight position={[100, 80, 60]} intensity={3.1} castShadow shadowMapSizeWidth={4096} shadowMapSizeHeight={4096} color="#fff7df" />
      <directionalLight position={[-80, 40, -80]} intensity={0.95} color="#ff8dc8" />
      <pointLight position={[0, 18, 0]} intensity={38} distance={120} color="#59d8ff" />
      <pointLight position={[-78, 14, 14]} intensity={26} distance={100} color="#7df2a4" />
      <pointLight position={[54, 12, 58]} intensity={24} distance={100} color="#ff9d2f" />

      <CameraController playerPos={playerPos} cameraMode={activeCameraMode} />

      <WorldContent
        playerPos={playerPos}
        onSelectDistrict={onSelectDistrict}
        onPlayerMove={(pos) => {
          setPlayerPos(pos);
          onPlayerMove?.(pos);
        }}
        cameraMode={activeCameraMode}
        lowDetail={lowDetail}
      />

      <PlayerController
        ref={playerRef}
        startPosition={[0, 6.2, 0]}
        onPositionChange={(pos) => {
          setPlayerPos(pos);
          onPlayerMove?.(pos);
        }}
        onNpcTalk={onNpcTalk}
        avatarProps={avatarProps}
      />

      <InteractionTerminal />

      {!lowDetail && <PostProcess />}

      {/* Camera mode indicator */}
      <Text position={[playerPos.x, playerPos.y + 5, playerPos.z - 8]} fontSize={0.6} color="#ffffff" anchorX="center">
        {activeCameraMode.toUpperCase()} VIEW (Press V to switch)
      </Text>
    </>
  );
}

export default function WorldSceneIslands({ lowDetail = false, ...props }) {
  return (
    <Canvas
      shadows={lowDetail ? false : 'variance'}
      dpr={lowDetail ? 1 : [1, 1.5]}
      camera={{ position: [0, 20, 30], fov: lowDetail ? 55 : 65 }}
      performance={{ min: lowDetail ? 0.25 : 0.5 }}
      style={{ background: '#87ceeb' }}
    >
      <SceneContainer lowDetail={lowDetail} {...props} />
    </Canvas>
  );
}

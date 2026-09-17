import React, { useRef, useMemo } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { Float, Grid, Text } from '@react-three/drei';
import * as THREE from 'three';
import generateCity from '../utils/proceduralCity';
import Citizen from '../world/npcs/Citizen';
import { districts } from '../data/portfolio';
import PlayerController from '../player/PlayerController';
import InteractionTerminal from './InteractionTerminal';
import { WaterSurface as OceanSurface, WaterfallCascade } from '../world/effects/WaterEffects';
import { ArchBridge as WorldArchBridge, SuspensionBridge as WorldSuspensionBridge } from '../world/roads/Bridges';
import Apartments from '../world/buildings/Apartments';
import ProjectMuseum from '../world/buildings/ProjectMuseum';
import ResumeBuilding from '../world/buildings/ResumeBuilding';
import Shops from '../world/buildings/Shops';
import Skyscrapers from '../world/buildings/Skyscrapers';
import SmallHomes from '../world/buildings/SmallHomes';
import Bike from '../world/traffic/Bike';
import Car from '../world/traffic/Car';
import Hover from '../world/traffic/Hover';
import GuideNPC from '../world/npcs/GuideNPC';
import PostProcess from './PostProcess';

function FrameLimiter({ enabled, fps = 30 }) {
  const { invalidate } = useThree();

  React.useEffect(() => {
    if (!enabled) return undefined;
    const tick = 1000 / fps;
    const id = window.setInterval(() => invalidate(), tick);
    return () => window.clearInterval(id);
  }, [enabled, fps, invalidate]);

  return null;
}

function Building({ position, color, height = 4, width = 2.5, label }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, width]} />
        <meshStandardMaterial color={color} metalness={0.15} roughness={0.7} />
      </mesh>
      <mesh position={[0, height + 0.35, 0]}>
        <boxGeometry args={[width * 0.9, 0.35, width * 0.9]} />
        <meshStandardMaterial color="#ffffff" emissive={color} emissiveIntensity={0.35} />
      </mesh>
      <Text position={[0, height + 1.3, 0]} fontSize={0.55} color="#f8fbff" anchorX="center" anchorY="middle">
        {label}
      </Text>
    </group>
  );
}

function QuestNode({ district, onSelect }) {
  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.8}>
      <mesh position={[district.x, 1.2, district.z]} onClick={() => onSelect(district.name)}>
        <octahedronGeometry args={[1]} />
        <meshStandardMaterial color={district.color} emissive={district.color} emissiveIntensity={0.6} />
      </mesh>
      <Text position={[district.x, 2.8, district.z]} fontSize={0.42} color="#ffffff" anchorX="center">
        {district.name}
      </Text>
    </Float>
  );
}

function RoadStrip({ position, length = 18, width = 4.4, rotation = 0 }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[length, width]} />
        <meshStandardMaterial color="#2f3846" roughness={0.98} metalness={0.02} />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[length * 0.94, width * 0.08]} />
        <meshStandardMaterial color="#ffe37d" emissive="#ffcf4d" emissiveIntensity={0.08} />
      </mesh>
      <mesh position={[0, 0.02, width * 0.32]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[length * 0.94, width * 0.05]} />
        <meshStandardMaterial color="#f9fbff" opacity={0.72} transparent />
      </mesh>
      <mesh position={[0, 0.02, -width * 0.32]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[length * 0.94, width * 0.05]} />
        <meshStandardMaterial color="#f9fbff" opacity={0.72} transparent />
      </mesh>
    </group>
  );
}

function GardenPatch({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[3.7, 24]} />
        <meshStandardMaterial color="#4faa4d" roughness={1} />
      </mesh>
      <mesh position={[0, 0.03, 0.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.55, 20]} />
        <meshStandardMaterial color="#f1c96a" roughness={1} />
      </mesh>
      <mesh position={[-1.4, 0.03, -0.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.95, 20]} />
        <meshStandardMaterial color="#74cf5b" roughness={1} />
      </mesh>
    </group>
  );
}

function Tree({ position, height = 2.5, leafColor = '#8ef38a', trunkColor = '#6b4a2b' }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.24, height, 6]} />
        <meshStandardMaterial color={trunkColor} roughness={1} />
      </mesh>
      <mesh position={[0, height + 0.8, 0]} castShadow>
        <sphereGeometry args={[0.82, 12, 12]} />
        <meshStandardMaterial color={leafColor} emissive={leafColor} emissiveIntensity={0.14} roughness={0.9} />
      </mesh>
      <mesh position={[0.35, height + 0.55, 0.2]} castShadow>
        <sphereGeometry args={[0.52, 12, 12]} />
        <meshStandardMaterial color={leafColor} emissive={leafColor} emissiveIntensity={0.1} roughness={0.9} />
      </mesh>
      <mesh position={[-0.35, height + 0.52, -0.15]} castShadow>
        <sphereGeometry args={[0.48, 12, 12]} />
        <meshStandardMaterial color={leafColor} emissive={leafColor} emissiveIntensity={0.1} roughness={0.9} />
      </mesh>
    </group>
  );
}

function WaterChannel({ position, length = 22, width = 5.5, rotation = 0 }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[length, width]} />
        <meshStandardMaterial color="#297fca" emissive="#1c6fb9" emissiveIntensity={0.18} roughness={0.24} metalness={0.12} />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[length * 0.96, width * 0.8]} />
        <meshStandardMaterial color="#69d2ff" opacity={0.22} transparent />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[length * 0.92, width * 0.18]} />
        <meshStandardMaterial color="#d2f8ff" opacity={0.25} transparent />
      </mesh>
    </group>
  );
}

function Waterfall({ position, height = 9, width = 3.2, color = '#7ee7ff' }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[width, height, 0.4]} />
        <meshStandardMaterial color={color} transparent opacity={0.6} emissive={color} emissiveIntensity={0.18} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <torusGeometry args={[width * 0.45, 0.18, 12, 24]} />
        <meshStandardMaterial color="#f6fdff" emissive="#f0ffff" emissiveIntensity={0.12} />
      </mesh>
    </group>
  );
}

function StreetLamp({ position, color = '#ffd76a' }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 2.4, 8]} />
        <meshStandardMaterial color="#6d7584" roughness={0.6} />
      </mesh>
      <mesh position={[0.24, 2.3, 0]}>
        <sphereGeometry args={[0.15, 12, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.3} />
      </mesh>
      <pointLight position={[0.24, 2.3, 0]} intensity={0.8} distance={8} color={color} />
    </group>
  );
}

function SkylineCluster({ position, colors, heights }) {
  return (
    <group position={position}>
      {heights.map((height, index) => (
        <mesh key={`${height}-${index}`} position={[index * 2.5, height / 2, (index % 2) * 0.8]} castShadow receiveShadow>
          <boxGeometry args={[1.8 + (index % 3) * 0.45, height, 1.8 + ((index + 1) % 3) * 0.32]} />
          <meshStandardMaterial color={colors[index % colors.length]} emissive={colors[index % colors.length]} emissiveIntensity={0.08} roughness={0.55} metalness={0.12} />
        </mesh>
      ))}
    </group>
  );
}

function RoundedTower({ position, radius = 1.2, height = 8, color = '#dce9ff' }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius * 0.9, height, 28]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.06} roughness={0.45} metalness={0.08} />
      </mesh>
      <mesh position={[0, height + 0.6, 0]}> 
        <torusGeometry args={[radius * 0.9, 0.18, 12, 36]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.02} />
      </mesh>
    </group>
  );
}

function ArchBridge({ position = [0,0,0], span = 12, height = 2.6, color = '#73503a' }) {
  const curve = new THREE.CubicBezierCurve3(
    new THREE.Vector3(-span/2, 0, 0),
    new THREE.Vector3(-span/4, height * 1.2, 0),
    new THREE.Vector3(span/4, height * 1.2, 0),
    new THREE.Vector3(span/2, 0, 0),
  );

  const points = curve.getPoints(40);
  const arch = new THREE.BufferGeometry().setFromPoints(points);

  return (
    <group position={position} rotation={[-Math.PI/2, 0, 0]}>
      <mesh>
        <tubeGeometry args={[curve, 64, 0.28, 8, false]} />
        <meshStandardMaterial color={color} roughness={0.8} metalness={0.02} />
      </mesh>
      <mesh position={[0, -0.22, 0]}>
        <boxGeometry args={[span + 1.6, 0.24, 2.4]} />
        <meshStandardMaterial color="#2f3848" />
      </mesh>
    </group>
  );
}

function PortCrane({ position = [0,0,0], armLength = 8 }) {
  const armRef = useRef();
  useFrame((state, delta) => {
    if (armRef.current) {
      armRef.current.rotation.y += delta * 0.12;
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, 3.2, 0]}> 
        <boxGeometry args={[0.6, 6.4, 0.6]} />
        <meshStandardMaterial color="#3b3b3b" />
      </mesh>
      <group ref={armRef} position={[0, 5.4, 0]}> 
        <mesh position={[armLength/2, 0, 0]}> 
          <boxGeometry args={[armLength, 0.18, 0.32]} />
          <meshStandardMaterial color="#ffcf4d" emissive="#ffd86b" />
        </mesh>
        <mesh position={[armLength - 0.6, -1.3, 0]}> 
          <boxGeometry args={[0.22, 1.8, 0.22]} />
          <meshStandardMaterial color="#f2e0a8" />
        </mesh>
      </group>
    </group>
  );
}

// Animated water surface using a small shader
function WaterSurface({ position = [0, 0, 0], rotation = [-Math.PI / 2, 0, 0], size = [200, 200], colorHex = '#2aa7ff' }) {
  const matRef = useRef();

  useFrame((state) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
  });

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uColor: { value: new THREE.Color(colorHex) }
  }), [colorHex]);

  const vertexShader = `
    varying vec2 vUv;
    varying vec3 vPos;
    uniform float uTime;
    void main() {
      vUv = uv;
      vec3 p = position;
      float w = sin((p.x + uTime*1.8)*0.25) * 0.5 + cos((p.y + uTime*1.2)*0.16) * 0.35;
      p.z += w * 0.7;
      vPos = p;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
  `;

  const fragmentShader = `
    uniform vec3 uColor;
    uniform float uTime;
    varying vec2 vUv;
    varying vec3 vPos;
    void main() {
      float depth = smoothstep(-1.0, 2.0, vPos.z);
      vec3 base = mix(vec3(0.02,0.06,0.15), uColor, 0.85);
      float glint = 0.35 + 0.65 * pow(abs(sin(uTime*1.5 + vUv.x*8.0)), 12.0);
      vec3 col = mix(base, vec3(1.0,1.0,1.0), glint * depth);
      gl_FragColor = vec4(col, 0.94);
    }
  `;

  return (
    <mesh position={position} rotation={rotation} receiveShadow>
      <planeGeometry args={size} />
      <shaderMaterial ref={matRef} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} transparent />
    </mesh>
  );
}

// Simple suspension-style bridge primitive
function SuspensionBridge({ position = [0, 0, 0], span = 60, height = 10 }) {
  const cableRef = useRef();

  useFrame((state) => {
    if (cableRef.current) cableRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.3) * 0.004;
  });

  const left = new THREE.Vector3(-span / 2, height, 0);
  const right = new THREE.Vector3(span / 2, height, 0);
  const mid = new THREE.Vector3(0, height - 6, 0);
  const curve = new THREE.CatmullRomCurve3([left, mid, right]);
  const tube = new THREE.TubeGeometry(curve, 32, 0.18, 8, false);

  return (
    <group position={position}>
      <mesh position={[-span/2, height/2 - 3, 0]}> 
        <boxGeometry args={[2.2, height - 2, 2.2]} />
        <meshStandardMaterial color={0x6b6b6b} metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[span/2, height/2 - 3, 0]}> 
        <boxGeometry args={[2.2, height - 2, 2.2]} />
        <meshStandardMaterial color={0x6b6b6b} metalness={0.5} roughness={0.4} />
      </mesh>

      <mesh position={[0, -1.2, 0]}> 
        <boxGeometry args={[span * 0.98, 1.0, 6]} />
        <meshStandardMaterial color={0x222831} roughness={0.7} />
      </mesh>

      <mesh ref={cableRef} position={[0, 0, 0]}> 
        <primitive object={tube} />
        <meshStandardMaterial color={0xe6e6e6} metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  );
}

function Scene({
  onSelectDistrict,
  onPlayerMove,
  onNpcTalk,
  avatarProps = {},
  mounted = false,
  cameraShakeEnabled = true,
  petFootprintsEnabled = false,
}) {
  const { camera } = useThree();
  const cityBlueprint = useMemo(() => generateCity(42), []);
  const { clock } = useThree();

  function TrafficMover({ config, index }) {
    const ref = React.useRef();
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

    const V = config.type === 'bike' ? Bike : config.type === 'hover' ? Hover : Car;
    return (
      <group ref={ref}>
        <V />
      </group>
    );
  }

  return (
    <>
      {/* subtle emissive halo to fake bloom and warm center */}
      <Float speed={0.6} rotationIntensity={0.1} floatIntensity={0.5}>
        <mesh position={[0, 8.2, -12]} renderOrder={10}>
          <sphereGeometry args={[3.4, 28, 28]} />
          <meshStandardMaterial color="#ffe6b3" emissive="#ffd86b" emissiveIntensity={0.42} transparent opacity={0.28} side={THREE.DoubleSide} />
        </mesh>
      </Float>
      <ambientLight intensity={1.3} />
      <directionalLight position={[12, 18, 10]} intensity={2.6} castShadow />
      <directionalLight position={[-10, 8, -8]} intensity={0.8} color="#ff8dc8" />
      <fog attach="fog" args={['#8fb8e6', 20, 92]} />

      <color attach="background" args={['#9ec6ea']} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color="#223645" />
      </mesh>

      <Grid
        position={[0, 0.02, 0]}
        args={[140, 140]}
        cellSize={6}
        cellThickness={0.35}
        cellColor="#2f4d67"
        sectionSize={24}
        sectionThickness={0.8}
        sectionColor="#7fd7ff"
        fadeDistance={56}
        fadeStrength={1}
        infiniteGrid
      />

      {/* Procedural city blocks and parks */}
      {cityBlueprint.blocks.map((block) => (
        <group key={block.name} position={[0, 0, 0]}>
          {block.buildings.map((b, idx) => (
            <mesh key={`${block.name}-${idx}`} position={[b.x, b.height / 2, b.z]} castShadow receiveShadow>
              <boxGeometry args={[b.w, b.height, b.d]} />
              <meshStandardMaterial color={b.color} metalness={0.12} roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}

      {cityBlueprint.parks.map((p, i) => (
        <mesh key={`park-${i}`} position={[p.x, 0.01, p.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[p.w, p.d]} />
          <meshStandardMaterial color={p.color} roughness={1} />
        </mesh>
      ))}

      {cityBlueprint.water.map((w, i) => (
        <mesh key={`water-${i}`} position={[w.x, 0.02, w.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[w.w, w.d]} />
          <meshStandardMaterial color={w.color} emissive={w.color} emissiveIntensity={0.18} roughness={0.12} metalness={0.08} transparent opacity={0.9} />
        </mesh>
      ))}

      {/* Citizens */}
      {cityBlueprint.citizens.map((c) => (
        <Citizen key={c.id} id={c.id} x={c.x} z={c.z} color={c.color} speed={c.speed} stride={c.stride} direction={c.direction} />
      ))}

      {/* Traffic movers */}
      {cityBlueprint.traffic.map((t, i) => (
        <TrafficMover key={`traffic-${i}`} config={t} index={i} />
      ))}

      <group position={[-62, 0.02, 0]}>
        <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[18, 120]} />
          <meshStandardMaterial color="#6f603f" roughness={1} />
        </mesh>
        <mesh position={[-1.2, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 120]} />
          <meshStandardMaterial color="#3f7640" roughness={1} />
        </mesh>

        {/* sandy shoreline buffer */}
        <mesh position={[4.6, 0.016, -6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[12, 36]} />
          <meshStandardMaterial color="#e9d9b5" roughness={0.98} metalness={0} />
        </mesh>

        {/* rock clusters along the shoreline */}
        <group position={[6.2, 0.05, -10]}>
          <mesh position={[0, 0, 0]} castShadow>
            <sphereGeometry args={[0.42, 12, 12]} />
            <meshStandardMaterial color="#6b6b6b" roughness={0.85} />
          </mesh>
          <mesh position={[0.9, 0.06, -0.5]} castShadow>
            <sphereGeometry args={[0.28, 10, 10]} />
            <meshStandardMaterial color="#4b4b4b" roughness={0.9} />
          </mesh>
          <mesh position={[-0.8, 0.04, 0.6]} castShadow>
            <sphereGeometry args={[0.34, 10, 10]} />
            <meshStandardMaterial color="#575757" roughness={0.9} />
          </mesh>
        </group>

        <group position={[2.2, 0.04, -22]}>
          <mesh position={[0, 0, 0]} castShadow>
            <sphereGeometry args={[0.34, 10, 10]} />
            <meshStandardMaterial color="#645f5f" roughness={0.9} />
          </mesh>
          <mesh position={[0.6, 0.05, 0.8]} castShadow>
            <sphereGeometry args={[0.22, 8, 8]} />
            <meshStandardMaterial color="#4a4a4a" roughness={0.92} />
          </mesh>
        </group>

        <mesh position={[6.8, 0.02, -32]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[5.2, 28]} />
          <meshStandardMaterial color="#4f88ff" roughness={0.9} />
        </mesh>
      </group>

      <WaterChannel position={[-92, 0.005, -20]} length={54} width={9} rotation={0.02} />
      <WaterChannel position={[-92, 0.005, 18]} length={54} width={9} rotation={-0.04} />
      <WaterfallCascade position={[-86, 0.02, -8]} height={10} width={3.4} color="#85efff" />
      <WaterfallCascade position={[-86, 0.02, 12]} height={8.5} width={3.2} color="#6de6e0" />

      {/* Ocean / harbor edge */}
      <OceanSurface position={[-104, -0.02, -8]} rotation={[-Math.PI / 2, 0, 0]} size={[150, 320]} color="#6cc1ee" opacity={0.98} />

      {/* Simple harbor docks */}
      <group position={[-98, 0.04, -44]}>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}> 
          <planeGeometry args={[28, 12]} />
          <meshStandardMaterial color="#e5b887" />
        </mesh>
        <mesh position={[6.5, 0.6, -3]}>
          <boxGeometry args={[6, 1.1, 1.6]} />
          <meshStandardMaterial color="#c98b4b" />
        </mesh>
      </group>

      <ProjectMuseum position={[-46, 0.04, -9]} />
      <Shops position={[-31, 0.04, 10]} color="#f1c26d" />
      <Apartments position={[-14, 0.04, -41]} height={11.5} width={4.8} color="#dbe7f6" />
      <ResumeBuilding position={[36, 0.04, -38]} height={16} color="#c4d3e1" />
      <Skyscrapers position={[50, 0.04, -21]} height={24} width={5.4} color="#b0c5db" />
      <SmallHomes position={[-24, 0.04, 34]} count={4} color="#d7c39b" />


      <RoadStrip position={[0, 0.03, -12]} length={112} width={5.2} rotation={0} />
      <RoadStrip position={[-8, 0.03, 12]} length={96} width={4.8} rotation={Math.PI / 2} />
      <RoadStrip position={[22, 0.03, 2]} length={70} width={4.4} rotation={0.08} />
      <RoadStrip position={[-24, 0.03, 24]} length={48} width={4.4} rotation={0.92} />

      {/* Intersections and small bridges */}
      <RoadStrip position={[12, 0.03, -4]} length={36} width={5.6} rotation={Math.PI / 2} />
      <RoadStrip position={[-24, 0.03, -2]} length={28} width={5} rotation={0.16} />
      <mesh position={[6, 0.06, -8]}>
        <boxGeometry args={[10, 0.08, 10]} />
        <meshStandardMaterial color="#2b3848" opacity={0.92} transparent />
      </mesh>

      <WorldArchBridge position={[-40, 0.08, 17]} span={22} deckWidth={5.4} color="#8a6246" />
      <WorldSuspensionBridge position={[-42, 0.08, -28]} span={34} height={12} deckWidth={5.6} />

      <group position={[-30, 0.04, -28]}>
        <mesh position={[0, -0.02, 0]}> 
          <boxGeometry args={[14, 0.28, 3]} />
          <meshStandardMaterial color="#6f4d32" />
        </mesh>
        <mesh position={[0, 0.8, 0]}> 
          <boxGeometry args={[14, 1.8, 2.6]} />
          <meshStandardMaterial color="#5c3b26" />
        </mesh>
      </group>

      <GardenPatch position={[-42, 0.05, -22]} scale={1.5} />
      <GardenPatch position={[-18, 0.05, 28]} scale={1.15} />
      <GardenPatch position={[28, 0.05, -20]} scale={1.3} />
      <GardenPatch position={[26, 0.05, 22]} scale={1.1} />

      <Tree position={[-42, 0.05, -19]} height={2.8} leafColor="#7ff0a3" />
      <Tree position={[-37.5, 0.05, -24]} height={3.1} leafColor="#ffd76a" />
      <Tree position={[-16, 0.05, 25]} height={2.9} leafColor="#6ee6d0" />
      <Tree position={[27, 0.05, -23]} height={3.2} leafColor="#ffb24f" />
      <Tree position={[20, 0.05, 26]} height={2.7} leafColor="#8be06c" />
      <Tree position={[33, 0.05, 21]} height={3.0} leafColor="#7dd6ff" />

      <StreetLamp position={[-10, 0.05, -14]} color="#ffe88d" />
      <StreetLamp position={[10, 0.05, -14]} color="#ffce63" />
      <StreetLamp position={[32, 0.05, 6]} color="#9df3ff" />
      <StreetLamp position={[-8, 0.05, 18]} color="#ffd26f" />

      <SkylineCluster
        position={[-42, 0, -18]}
        colors={['#8fd8ff', '#ffd26f', '#ff7bbf', '#7bf0b1']}
        heights={[5, 8, 6, 10, 7, 12]}
      />
      <SkylineCluster
        position={[14, 0, -38]}
        colors={['#dce9ff', '#83b7ff', '#ff9e62', '#7ed8ff']}
        heights={[6, 10, 7, 13, 8, 11]}
      />
      <SkylineCluster
        position={[-4, 0, 34]}
        colors={['#f9fbff', '#8ef1ff', '#ffb2d6', '#7df2a4']}
        heights={[7, 12, 9, 15, 11, 13]}
      />

      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[11.5, 12.7, 48]} />
        <meshBasicMaterial color="#ff9d2f" transparent opacity={0.72} side={THREE.DoubleSide} />
      </mesh>

      {districts.map((district, index) => (
        <group key={district.name} position={[district.x * 1.8, 0, district.z * 1.8]}>
          <Building position={[-5, 0, -4.5]} color={district.color} height={5.5 + index * 1.1} width={2.6} label={district.name} />
          <Building position={[0, 0, 0]} color="#dce9ff" height={3.1 + index * 0.8} width={2.1} label="" />
          <Building position={[3.8, 0, -3.2]} color="#5d7c99" height={4.1 + index * 0.9} width={1.7} label="" />
          <Building position={[-1.9, 0, 3.1]} color="#ffb24f" height={2.8 + index * 0.55} width={1.4} label="" />
          <QuestNode district={district} onSelect={onSelectDistrict} />
        </group>
      ))}

      <Float speed={1.4} rotationIntensity={0.5} floatIntensity={1.15}>
        <mesh position={[0, 8, -12]}>
          <sphereGeometry args={[2.6, 32, 32]} />
          <meshStandardMaterial color="#c8f2ff" emissive="#9de8ff" emissiveIntensity={0.55} roughness={0.2} />
        </mesh>
      </Float>

      <Float speed={1.8} rotationIntensity={0.4} floatIntensity={0.8}>
        <mesh position={[-20, 5.5, 16]}>
          <torusGeometry args={[1.9, 0.3, 12, 24]} />
          <meshStandardMaterial color="#ff8ed1" emissive="#ff4aa8" emissiveIntensity={0.5} roughness={0.35} />
        </mesh>
      </Float>

      <Float speed={1.2} rotationIntensity={0.3} floatIntensity={0.9}>
        <mesh position={[38, 7.2, -6]}>
          <boxGeometry args={[2.5, 3.4, 2.5]} />
          <meshStandardMaterial color="#88dfff" emissive="#88dfff" emissiveIntensity={0.32} />
        </mesh>
      </Float>

      <group position={[-42, 0.12, 12]} rotation={[0, Math.PI * 0.22, 0]}>
        <Car />
        <Text position={[0, 1.95, 0]} fontSize={0.28} color="#f8fbff" anchorX="center">
          Car Prototype
        </Text>
      </group>

      <group position={[26, 0.18, 18]} rotation={[0, -Math.PI * 0.32, 0]}>
        <Hover />
        <Text position={[0, 1.85, 0]} fontSize={0.28} color="#f8fbff" anchorX="center">
          Hover Prototype
        </Text>
      </group>

      <group position={[0, 0.1, -38]} rotation={[0, Math.PI * 0.08, 0]}>
        <Bike />
        <Text position={[0, 1.55, 0]} fontSize={0.28} color="#f8fbff" anchorX="center">
          Bike Prototype
        </Text>
      </group>

      <group position={[8, 0.1, 10]}>
        <InteractionTerminal questId="projects" position={[0, 0, 0]} />
        <Text position={[0, 1.8, 0]} fontSize={0.34} color="#e9fff8" anchorX="center">
          Project Harbor Terminal
        </Text>
      </group>

      <group position={[-10, 0.1, -10]}>
        <InteractionTerminal questId="skills" position={[0, 0, 0]} />
        <Text position={[0, 1.8, 0]} fontSize={0.34} color="#e9fff8" anchorX="center">
          Skill Grid Terminal
        </Text>
      </group>

      <GuideNPC
        name="Harbor Guide"
        position={[-18, 0.1, 8]}
        path={[
          [-18, 0.1, 8],
          [-14, 0.1, 11],
          [-11, 0.1, 7],
          [-15, 0.1, 4],
        ]}
        color="#ff9d2f"
        accent="#8fc9ff"
        message="The Project Harbor terminal unlocks portfolio artifacts. Check the museum after speaking with me."
        onTalk={onNpcTalk}
      />

      <GuideNPC
        name="Tower Mentor"
        position={[28, 0.1, -18]}
        path={[
          [28, 0.1, -18],
          [31, 0.1, -15],
          [34, 0.1, -19],
          [30, 0.1, -22],
        ]}
        color="#7df2a4"
        accent="#ffcf4d"
        message="Experience Tower floors map to the resume and career timeline. Keep exploring to earn more XP."
        onTalk={onNpcTalk}
      />

      <PlayerController
        camera={camera}
        onPositionChange={(pos) => onPlayerMove?.({ x: pos.x, z: pos.z })}
        avatarProps={avatarProps}
        mounted={mounted}
        cameraShakeEnabled={cameraShakeEnabled}
        petFootprintsEnabled={petFootprintsEnabled}
      />
    </>
  );
}

export default function WorldScene({
  onSelectDistrict,
  className,
  onPlayerMove,
  onNpcTalk,
  avatarProps = {},
  mounted = false,
  fpsCapEnabled = false,
  cameraShakeEnabled = true,
  postProcessEnabled = true,
  petFootprintsEnabled = false,
}) {
  return (
    <Canvas className={className} shadows camera={{ position: [18, 20, 18], fov: 42 }} frameloop={fpsCapEnabled ? 'demand' : 'always'}>
      <FrameLimiter enabled={fpsCapEnabled} fps={30} />
      <Scene
        onSelectDistrict={onSelectDistrict}
        onPlayerMove={onPlayerMove}
        onNpcTalk={onNpcTalk}
        avatarProps={avatarProps}
        mounted={mounted}
        cameraShakeEnabled={cameraShakeEnabled}
        petFootprintsEnabled={petFootprintsEnabled}
      />
      {postProcessEnabled && <PostProcess reducedEffects={fpsCapEnabled} />}
    </Canvas>
  );
}
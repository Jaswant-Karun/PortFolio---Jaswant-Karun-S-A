import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { getCityLayout, ROAD_WIDTH, CITY_BOUNDS } from '../utils/citySystem';
import { landmarks } from '../data/portfolio';

// Reusable scratch objects so per-frame instancing never allocates.
const _m = new THREE.Matrix4();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _c = new THREE.Color();

function setInstance(mesh, index, x, y, z, sx, sy, sz, color) {
  _p.set(x, y, z);
  _s.set(sx, sy, sz);
  _m.compose(_p, _q.identity(), _s);
  mesh.setMatrixAt(index, _m);
  if (color) {
    mesh.setColorAt(index, _c.set(color));
  }
}

function InstancedBuildings({ buildings }) {
  const ref = useRef();
  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    buildings.forEach((b, i) => setInstance(mesh, i, b.x, b.h / 2, b.z, b.w, b.h, b.d, b.color));
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [buildings]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, buildings.length]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.72} metalness={0.08} />
    </instancedMesh>
  );
}

function InstancedTrees({ trees }) {
  const trunkRef = useRef();
  const leafRef = useRef();
  useEffect(() => {
    const trunk = trunkRef.current;
    const leaf = leafRef.current;
    if (!trunk || !leaf) return;
    trees.forEach((t, i) => {
      setInstance(trunk, i, t.x, t.height / 2, t.z, 0.3, t.height, 0.3, '#6b4a2b');
      setInstance(leaf, i, t.x, t.height + t.height * 0.4, t.z, t.height * 0.5, t.height * 0.9, t.height * 0.5, '#3f9d4f');
    });
    trunk.instanceMatrix.needsUpdate = true;
    leaf.instanceMatrix.needsUpdate = true;
    if (trunk.instanceColor) trunk.instanceColor.needsUpdate = true;
    if (leaf.instanceColor) leaf.instanceColor.needsUpdate = true;
  }, [trees]);
  return (
    <>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, trees.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.5, 0.6, 1, 6]} />
        <meshStandardMaterial roughness={1} />
      </instancedMesh>
      <instancedMesh ref={leafRef} args={[undefined, undefined, trees.length]} frustumCulled={false}>
        <coneGeometry args={[1, 1, 7]} />
        <meshStandardMaterial roughness={0.9} />
      </instancedMesh>
    </>
  );
}

function InstancedMountains({ mountains }) {
  const bodyRef = useRef();
  const capRef = useRef();
  useEffect(() => {
    const body = bodyRef.current;
    const cap = capRef.current;
    if (!body || !cap) return;
    mountains.forEach((m, i) => {
      setInstance(body, i, m.x, m.height / 2 - 2, m.z, m.radius, m.height, m.radius, '#5a6b52');
      setInstance(cap, i, m.x, m.height * 0.82, m.z, m.radius * 0.32, m.height * 0.24, m.radius * 0.32, '#eef6ff');
    });
    body.instanceMatrix.needsUpdate = true;
    cap.instanceMatrix.needsUpdate = true;
    if (body.instanceColor) body.instanceColor.needsUpdate = true;
    if (cap.instanceColor) cap.instanceColor.needsUpdate = true;
  }, [mountains]);
  return (
    <>
      <instancedMesh ref={bodyRef} args={[undefined, undefined, mountains.length]} frustumCulled={false}>
        <coneGeometry args={[1, 1, 6]} />
        <meshStandardMaterial roughness={1} flatShading />
      </instancedMesh>
      <instancedMesh ref={capRef} args={[undefined, undefined, mountains.length]} frustumCulled={false}>
        <coneGeometry args={[1, 1, 6]} />
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
    </>
  );
}

// Axis-aligned roads: horizontal uses (length,width), vertical swaps to (width,length).
function roadScale(road, axis) {
  const horizontal = road.rotation === 0;
  const long = road.length;
  const wide = road.width;
  if (axis === 'asphalt') return horizontal ? [long, wide] : [wide, long];
  if (axis === 'sidewalk') return horizontal ? [long + 2, wide + 2.4] : [wide + 2.4, long + 2];
  return horizontal ? [long * 0.98, 0.5] : [0.5, long * 0.98];
}

function InstancedRoads({ roads }) {
  const asphaltRef = useRef();
  const walkRef = useRef();
  const lineRef = useRef();
  useEffect(() => {
    const asphalt = asphaltRef.current;
    const walk = walkRef.current;
    const line = lineRef.current;
    if (!asphalt || !walk || !line) return;
    roads.forEach((road, i) => {
      const [aw, ad] = roadScale(road, 'asphalt');
      const [sw, sd] = roadScale(road, 'sidewalk');
      const [lw, ld] = roadScale(road, 'line');
      setInstance(walk, i, road.x, 0.012, road.z, sw, 1, sd, '#8d99a6');
      setInstance(asphalt, i, road.x, 0.03, road.z, aw, 1, ad, '#2b333d');
      setInstance(line, i, road.x, 0.05, road.z, lw, 1, ld, '#ffd56b');
    });
    [asphalt, walk, line].forEach((mesh) => {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    });
  }, [roads]);
  return (
    <>
      <instancedMesh ref={walkRef} args={[undefined, undefined, roads.length]} frustumCulled={false}>
        <boxGeometry args={[1, 0.02, 1]} />
        <meshStandardMaterial roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={asphaltRef} args={[undefined, undefined, roads.length]} frustumCulled={false}>
        <boxGeometry args={[1, 0.02, 1]} />
        <meshStandardMaterial roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={lineRef} args={[undefined, undefined, roads.length]} frustumCulled={false}>
        <boxGeometry args={[1, 0.02, 1]} />
        <meshStandardMaterial emissive="#ffcf4d" emissiveIntensity={0.25} roughness={0.8} />
      </instancedMesh>
    </>
  );
}

function CityWater({ water }) {
  const matRef = useRef();
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uColor: { value: new THREE.Color('#2aa7ff') } }),
    []
  );
  useFrame((state) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
  });
  const vertexShader = `
    varying vec2 vUv;
    uniform float uTime;
    void main() {
      vUv = uv;
      vec3 p = position;
      p.z += sin((p.x + uTime) * 0.35) * 0.06 + cos((p.y + uTime * 0.8) * 0.3) * 0.05;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
  `;
  const fragmentShader = `
    uniform vec3 uColor;
    uniform float uTime;
    varying vec2 vUv;
    void main() {
      vec3 base = mix(vec3(0.02,0.10,0.20), uColor, 0.6);
      float glint = 0.25 + 0.5 * pow(abs(sin(uTime * 1.1 + vUv.x * 6.0)), 8.0);
      vec3 col = mix(base, vec3(0.8,0.95,1.0), glint * 0.2);
      gl_FragColor = vec4(col, 0.9);
    }
  `;
  return (
    <>
      <mesh position={[0, 0.06, water.river.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[water.river.length, water.river.width, 24, 4]} />
        <shaderMaterial ref={matRef} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} transparent />
      </mesh>
      <mesh position={[water.lake.x, 0.06, water.lake.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[water.lake.w, water.lake.d, 16, 16]} />
        <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} transparent />
      </mesh>
    </>
  );
}

function Waterfalls({ waterfalls }) {
  const groupRef = useRef();
  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.children.forEach((child, i) => {
      child.material.opacity = 0.5 + Math.sin(t * 3 + i) * 0.12;
    });
  });
  return (
    <group ref={groupRef}>
      {waterfalls.map((wf, i) => (
        <mesh key={i} position={[wf.x, wf.y, wf.z]} rotation={[0, wf.rotation, 0]}>
          <planeGeometry args={[3, wf.height]} />
          <meshStandardMaterial color="#bfefff" emissive="#7ee7ff" emissiveIntensity={0.4} transparent opacity={0.6} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

// One instanced mesh for the whole crowd; matrices updated per frame from a
// precomputed wander path so streets stay busy without React re-renders.
function RoamingCitizens({ roads, count = 300 }) {
  const ref = useRef();
  const agents = useMemo(() => {
    const list = [];
    let seed = 12345;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < count; i += 1) {
      const road = roads[Math.floor(rnd() * roads.length)];
      const horizontal = road.rotation === 0;
      const along = (rnd() - 0.5) * road.length * 0.9;
      const across = (rnd() - 0.5) * road.width * 0.8;
      list.push({
        x: horizontal ? along : road.x + across,
        z: horizontal ? road.z + across : along,
        radius: 1.5 + rnd() * 4,
        speed: 0.25 + rnd() * 0.5,
        phase: rnd() * Math.PI * 2,
        color: `hsl(${Math.floor(rnd() * 360)}, 70%, 55%)`,
      });
    }
    return list;
  }, [roads, count]);

  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    agents.forEach((a, i) => setInstance(mesh, i, a.x, 0.6, a.z, 1, 1, 1, a.color));
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [agents]);

  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < agents.length; i += 1) {
      const a = agents[i];
      const ang = t * a.speed + a.phase;
      const x = a.x + Math.cos(ang) * a.radius;
      const z = a.z + Math.sin(ang * 0.85) * a.radius;
      const y = 0.6 + Math.abs(Math.sin(t * 4 + a.phase)) * 0.06;
      setInstance(mesh, i, x, y, z, 1, 1, 1, null);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, agents.length]} frustumCulled={false}>
      <capsuleGeometry args={[0.3, 0.8, 4, 8]} />
      <meshStandardMaterial roughness={0.85} />
    </instancedMesh>
  );
}

function LandmarkBuildings({ slots, discovered, onDiscover, playerPosRef }) {
  const discoveredRef = useRef(discovered);
  useEffect(() => {
    discoveredRef.current = discovered;
  }, [discovered]);

  useFrame(() => {
    if (!playerPosRef?.current) return;
    const p = playerPosRef.current;
    for (const landmark of landmarks) {
      if (discoveredRef.current.includes(landmark.id)) continue;
      const slot = slots[landmark.slot];
      if (!slot) continue;
      const dx = slot.x - p.x;
      const dz = slot.z - p.z;
      if (dx * dx + dz * dz < 49) {
        onDiscover(landmark.id);
      }
    }
  });

  return (
    <>
      {landmarks.map((landmark) => {
        const slot = slots[landmark.slot];
        if (!slot) return null;
        const found = discovered.includes(landmark.id);
        return (
          <group key={landmark.id} position={[slot.x, 0, slot.z]}>
            <mesh position={[0, 17, 0]}>
              <boxGeometry args={[10, 34, 10]} />
              <meshStandardMaterial color={landmark.color} emissive={landmark.color} emissiveIntensity={found ? 0.5 : 0.18} roughness={0.4} metalness={0.2} />
            </mesh>
            <mesh position={[0, 40, 0]}>
              <cylinderGeometry args={[0.7, 0.7, 46, 8, 1, true]} />
              <meshBasicMaterial color={landmark.color} transparent opacity={found ? 0.5 : 0.22} side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
            <Text position={[0, 37, 0]} fontSize={2.4} color="#ffffff" anchorX="center" anchorY="middle" outlineWidth={0.12} outlineColor="#000000">
              {landmark.title}
            </Text>
          </group>
        );
      })}
    </>
  );
}

export default function CityWorld({ discovered, onDiscover, playerPosRef }) {
  const layout = useMemo(() => getCityLayout(), []);
  const span = CITY_BOUNDS.max - CITY_BOUNDS.min + 80;

  return (
    <group>
      {/* ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[span, span]} />
        <meshStandardMaterial color="#39443a" roughness={1} />
      </mesh>

      {/* park lawns */}
      {layout.parks.map((park, i) => (
        <mesh key={`park-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[park.x, 0.02, park.z]}>
          <planeGeometry args={[park.size, park.size]} />
          <meshStandardMaterial color="#4faa4d" roughness={1} />
        </mesh>
      ))}

      <InstancedRoads roads={layout.roads} />
      <CityWater water={layout.water} />

      {/* bridges over the river */}
      {layout.bridges.map((b, i) => (
        <mesh key={`bridge-${i}`} position={[b.x, 0.35, b.z]}>
          <boxGeometry args={[ROAD_WIDTH + 2, 0.5, layout.water.river.width + 4]} />
          <meshStandardMaterial color="#7f5a3a" roughness={0.85} />
        </mesh>
      ))}

      <InstancedBuildings buildings={layout.buildings} />
      <InstancedTrees trees={layout.trees} />
      <InstancedMountains mountains={layout.mountains} />
      <Waterfalls waterfalls={layout.waterfalls} />
      <RoamingCitizens roads={layout.roads} count={300} />
      <LandmarkBuildings slots={layout.landmarkSlots} discovered={discovered} onDiscover={onDiscover} playerPosRef={playerPosRef} />
    </group>
  );
}

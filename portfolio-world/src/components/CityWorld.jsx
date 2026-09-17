import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { getCityLayout } from '../utils/citySystem';
import { landmarks } from '../data/portfolio';

// Reusable scratch objects so per-frame instancing never allocates.
const _m = new THREE.Matrix4();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _c = new THREE.Color();
const _axisY = new THREE.Vector3(0, 1, 0);

function setInstance(mesh, index, x, y, z, sx, sy, sz, color, rotY = 0) {
  _p.set(x, y, z);
  _s.set(sx, sy, sz);
  if (rotY) _q.setFromAxisAngle(_axisY, rotY);
  else _q.identity();
  _m.compose(_p, _q, _s);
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
    buildings.forEach((b, i) => setInstance(mesh, i, b.x, b.h / 2, b.z, b.w, b.h, b.d, b.color, b.rot));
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

function InstancedParks({ parks }) {
  const ref = useRef();
  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    parks.forEach((p, i) => setInstance(mesh, i, p.x, 0.14, p.z, p.size, 0.08, p.size, '#4faa4d', p.rot));
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [parks]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, Math.max(1, parks.length)]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={1} />
    </instancedMesh>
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
      setInstance(body, i, m.x, m.height / 2 - 3, m.z, m.radius, m.height, m.radius, '#5a6b52');
      setInstance(cap, i, m.x, m.height * 0.82 - 3, m.z, m.radius * 0.32, m.height * 0.24, m.radius * 0.32, '#eef6ff');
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
      setInstance(walk, i, road.x, 0.13, road.z, road.length + 2, 0.06, road.width + 2.4, '#8d99a6', road.rot);
      setInstance(asphalt, i, road.x, 0.16, road.z, road.length, 0.06, road.width, '#2b333d', road.rot);
      setInstance(line, i, road.x, 0.2, road.z, road.length * 0.98, 0.04, 0.5, '#ffd56b', road.rot);
    });
    [asphalt, walk, line].forEach((mesh) => {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    });
  }, [roads]);
  return (
    <>
      <instancedMesh ref={walkRef} args={[undefined, undefined, roads.length]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={asphaltRef} args={[undefined, undefined, roads.length]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={lineRef} args={[undefined, undefined, roads.length]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial emissive="#ffcf4d" emissiveIntensity={0.25} roughness={0.8} />
      </instancedMesh>
    </>
  );
}

// Extruded island landmasses: grass/dirt top at y=0.1 with a sandy beach rim
// and a cliff dropping into the ocean.
function IslandLand({ islands }) {
  const geometries = useMemo(
    () =>
      islands.flatMap((island) => {
        const make = (points, depth, y) => {
          const shape = new THREE.Shape();
          shape.moveTo(points[0].x, points[0].z);
          for (let i = 1; i < points.length; i += 1) shape.lineTo(points[i].x, points[i].z);
          shape.closePath();
          const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
          geo.rotateX(Math.PI / 2); // extrusion now goes downward from y=0
          geo.translate(0, y, 0);
          return geo;
        };
        return [
          { geo: make(island.shore, 6, 0.05), color: '#d9c48a', key: `beach-${island.id}` },
          { geo: make(island.polygon, 6, 0.1), color: '#4a5d43', key: `land-${island.id}` },
        ];
      }),
    [islands]
  );
  useEffect(
    () => () => {
      geometries.forEach((g) => g.geo.dispose());
    },
    [geometries]
  );
  return (
    <>
      {geometries.map((g) => (
        <mesh key={g.key} geometry={g.geo}>
          <meshStandardMaterial color={g.color} roughness={1} flatShading />
        </mesh>
      ))}
    </>
  );
}

// The open ocean surrounding every island.
function Ocean({ size }) {
  const matRef = useRef();
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uColor: { value: new THREE.Color('#1d6fb8') } }),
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
      p.z += sin((p.x + uTime * 1.4) * 0.12) * 0.35 + cos((p.y + uTime) * 0.1) * 0.3;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
  `;
  const fragmentShader = `
    uniform vec3 uColor;
    uniform float uTime;
    varying vec2 vUv;
    void main() {
      vec3 base = mix(vec3(0.02,0.10,0.22), uColor, 0.62);
      float glint = 0.25 + 0.5 * pow(abs(sin(uTime * 0.9 + vUv.x * 90.0 + vUv.y * 40.0)), 8.0);
      vec3 col = mix(base, vec3(0.8,0.95,1.0), glint * 0.18);
      gl_FragColor = vec4(col, 0.94);
    }
  `;
  return (
    <mesh position={[0, -0.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[size, size, 96, 96]} />
      <shaderMaterial ref={matRef} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} transparent />
    </mesh>
  );
}

// Wooden piers with a moored boat at every island dock.
function Docks({ docks }) {
  return (
    <>
      {docks.map((dock, i) => (
        <group key={`dock-${i}`} position={[dock.x, 0, dock.z]} rotation={[0, dock.rot, 0]}>
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[dock.length, 0.4, 5]} />
            <meshStandardMaterial color="#8a5a2b" roughness={0.9} />
          </mesh>
          {[-dock.length * 0.35, 0, dock.length * 0.35].map((px, j) => (
            <group key={`pilings-${j}`}>
              <mesh position={[px, -0.8, 2]}>
                <cylinderGeometry args={[0.3, 0.35, 2.6, 6]} />
                <meshStandardMaterial color="#5d3d1c" roughness={1} />
              </mesh>
              <mesh position={[px, -0.8, -2]}>
                <cylinderGeometry args={[0.3, 0.35, 2.6, 6]} />
                <meshStandardMaterial color="#5d3d1c" roughness={1} />
              </mesh>
            </group>
          ))}
          {/* moored boat at the seaward end */}
          <group position={[dock.length * 0.42, 0.05, 4.2]} rotation={[0, 0.4, 0]}>
            <mesh position={[0, 0.2, 0]}>
              <boxGeometry args={[2.4, 0.9, 6]} />
              <meshStandardMaterial color="#c0392b" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.95, -0.6]}>
              <boxGeometry args={[1.6, 0.9, 2]} />
              <meshStandardMaterial color="#ecf0f1" roughness={0.5} />
            </mesh>
          </group>
        </group>
      ))}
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
function RoamingCitizens({ roads, count = 340 }) {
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
      const along = (rnd() - 0.5) * road.length * 0.9;
      const across = (rnd() - 0.5) * road.width * 0.8;
      const dirX = Math.cos(road.rot);
      const dirZ = -Math.sin(road.rot);
      const perpX = Math.sin(road.rot);
      const perpZ = Math.cos(road.rot);
      list.push({
        x: road.x + dirX * along + perpX * across,
        z: road.z + dirZ * along + perpZ * across,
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
    agents.forEach((a, i) => setInstance(mesh, i, a.x, 0.7, a.z, 1, 1, 1, a.color));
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
      const y = 0.7 + Math.abs(Math.sin(t * 4 + a.phase)) * 0.06;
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

// Beacon beam of the current objective pulses so it is easy to spot.
function PulsingBeacon({ color }) {
  const ref = useRef();
  useFrame((state) => {
    if (ref.current) {
      ref.current.material.opacity = 0.35 + Math.sin(state.clock.elapsedTime * 3) * 0.25;
    }
  });
  return (
    <mesh ref={ref} position={[0, 40, 0]}>
      <cylinderGeometry args={[0.7, 0.7, 46, 8, 1, true]} />
      <meshBasicMaterial color={color} transparent opacity={0.45} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
}

function LandmarkBuildings({ slots, discovered, onDiscover, playerPosRef, currentTargetId }) {
  const discoveredRef = useRef(discovered);
  const currentRef = useRef(currentTargetId);
  useEffect(() => {
    discoveredRef.current = discovered;
  }, [discovered]);
  useEffect(() => {
    currentRef.current = currentTargetId;
  }, [currentTargetId]);

  useFrame(() => {
    if (!playerPosRef?.current) return;
    const p = playerPosRef.current;
    // strict order: only the current objective can be discovered
    const targetId = currentRef.current;
    if (!targetId || discoveredRef.current.includes(targetId)) return;
    const landmark = landmarks.find((l) => l.id === targetId);
    if (!landmark) return;
    const slot = slots[landmark.slot];
    if (!slot) return;
    const dx = slot.x - p.x;
    const dz = slot.z - p.z;
    if (dx * dx + dz * dz < 64) {
      onDiscover(landmark.id);
    }
  });

  return (
    <>
      {landmarks.map((landmark) => {
        const slot = slots[landmark.slot];
        if (!slot) return null;
        const found = discovered.includes(landmark.id);
        const isTarget = !found && landmark.id === currentTargetId;
        const locked = !found && !isTarget;
        return (
          <group key={landmark.id} position={[slot.x, 0, slot.z]}>
            <mesh position={[0, 17, 0]}>
              <boxGeometry args={[10, 34, 10]} />
              <meshStandardMaterial
                color={locked ? '#5a6270' : landmark.color}
                emissive={locked ? '#2a303a' : landmark.color}
                emissiveIntensity={found ? 0.5 : isTarget ? 0.4 : 0.1}
                roughness={0.4}
                metalness={0.2}
              />
            </mesh>
            {isTarget ? (
              <PulsingBeacon color={landmark.color} />
            ) : (
              <mesh position={[0, 40, 0]}>
                <cylinderGeometry args={[0.7, 0.7, 46, 8, 1, true]} />
                <meshBasicMaterial color={locked ? '#6a7280' : landmark.color} transparent opacity={found ? 0.5 : 0.14} side={THREE.DoubleSide} depthWrite={false} />
              </mesh>
            )}
            <Text position={[0, 37, 0]} fontSize={2.4} color={locked ? '#9aa3ad' : '#ffffff'} anchorX="center" anchorY="middle" outlineWidth={0.12} outlineColor="#000000">
              {landmark.title}
            </Text>
            <Text position={[0, 33.5, 0]} fontSize={1.3} color={isTarget ? '#ffe066' : locked ? '#7d858f' : '#ffe9b0'} anchorX="center" anchorY="middle" outlineWidth={0.08} outlineColor="#000000">
              {found ? slot.islandName : isTarget ? `▼ OBJECTIVE · ${slot.islandName}` : `🔒 Locked · ${slot.islandName}`}
            </Text>
          </group>
        );
      })}
    </>
  );
}

export default function CityWorld({ discovered, onDiscover, playerPosRef, currentTargetId }) {
  const layout = useMemo(() => getCityLayout(), []);

  return (
    <group>
      <Ocean size={layout.ocean.size} />
      <IslandLand islands={layout.islands} />
      <InstancedParks parks={layout.parks} />
      <InstancedRoads roads={layout.roads} />
      <Docks docks={layout.docks} />
      <InstancedBuildings buildings={layout.buildings} />
      <InstancedTrees trees={layout.trees} />
      <InstancedMountains mountains={layout.mountains} />
      <Waterfalls waterfalls={layout.waterfalls} />
      <RoamingCitizens roads={layout.roads} count={340} />
      <LandmarkBuildings slots={layout.landmarkSlots} discovered={discovered} onDiscover={onDiscover} playerPosRef={playerPosRef} currentTargetId={currentTargetId} />
    </group>
  );
}

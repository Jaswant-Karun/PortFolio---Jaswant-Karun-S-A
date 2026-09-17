/**
 * City System - deterministic generator for an ARCHIPELAGO of city islands.
 * Seven irregularly shaped islands (each with its own rotated street grid)
 * sit in a big open ocean. Landmarks are spread across different islands so
 * the player must ride a boat from island to island to find them all.
 *
 * World extents: -450..450 on both X and Z.
 */

export const CITY_BOUNDS = { min: -450, max: 450 };
export const SPAN = CITY_BOUNDS.max - CITY_BOUNDS.min; // 900
export const ROAD_WIDTH = 6;
export const CELL = 25;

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

// Rotate a local point by `a` around Y (three.js convention) and offset.
export function toWorld(cx, cz, lx, lz, a) {
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  return { x: cx + lx * cos + lz * sin, z: cz - lx * sin + lz * cos };
}

// Irregular island definitions: position, base radius, grid rotation.
const ISLAND_DEFS = [
  { id: 0, name: 'Harbor Central', x: 0, z: 0, r: 150, rot: 0 },
  { id: 1, name: 'Northcrest', x: -275, z: -290, r: 100, rot: 0.35 },
  { id: 2, name: 'Eastport', x: 315, z: -190, r: 110, rot: -0.42 },
  { id: 3, name: 'Sunset Bay', x: 215, z: 315, r: 105, rot: 0.62 },
  { id: 4, name: 'Westdock Isle', x: -335, z: 165, r: 95, rot: -0.28 },
  { id: 5, name: 'Mistfall Key', x: 45, z: -345, r: 82, rot: 0.5 },
  { id: 6, name: 'Gullpoint', x: -155, z: 365, r: 76, rot: -0.62 },
];

// Landmark slots: [islandId, localX, localZ] — order matches portfolio `slot`.
// 0 profile, 1 education, 2 projects, 3 contact, 4 achievements,
// 5 leadership, 6 internships, 7 skills.
const LANDMARK_DEFS = [
  { island: 0, lx: -45, lz: -45 },
  { island: 1, lx: 5, lz: -5 },
  { island: 2, lx: 10, lz: 10 },
  { island: 3, lx: 0, lz: 5 },
  { island: 4, lx: -5, lz: 0 },
  { island: 5, lx: 0, lz: 0 },
  { island: 6, lx: 0, lz: 0 },
  { island: 0, lx: 70, lz: 60 },
];

function buildIslandShape(def, random) {
  // Star-shaped blob: 16 vertices with jittered radii -> irregular coastline.
  const verts = 16;
  const radii = [];
  for (let i = 0; i < verts; i += 1) {
    radii.push(def.r * (0.8 + random() * 0.36));
  }
  const polygon = [];
  for (let i = 0; i < verts; i += 1) {
    const ang = (i / verts) * Math.PI * 2 + (random() - 0.5) * 0.14;
    const lx = Math.cos(ang) * radii[i];
    const lz = Math.sin(ang) * radii[i];
    polygon.push(toWorld(def.x, def.z, lx, lz, def.rot));
  }
  return polygon;
}

function expandPolygon(polygon, cx, cz, amount) {
  return polygon.map((p) => {
    const dx = p.x - cx;
    const dz = p.z - cz;
    const len = Math.hypot(dx, dz) || 1;
    return { x: p.x + (dx / len) * amount, z: p.z + (dz / len) * amount };
  });
}

export function pointInPolygon(px, pz, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const xi = polygon[i].x;
    const zi = polygon[i].z;
    const xj = polygon[j].x;
    const zj = polygon[j].z;
    const intersect = zi > pz !== zj > pz && px < ((xj - xi) * (pz - zi)) / (zj - zi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

let cachedLayout = null;

export function getCityLayout() {
  if (cachedLayout) return cachedLayout;

  const random = randomFactory(hashString('jaswant-archipelago-v2'));

  const islands = [];
  const roads = [];
  const buildings = [];
  const trees = [];
  const parks = [];
  const docks = [];

  // ---- islands + their city grids -------------------------------------
  ISLAND_DEFS.forEach((def) => {
    const polygon = buildIslandShape(def, random);
    const shore = expandPolygon(polygon, def.x, def.z, 5);
    const inner = expandPolygon(polygon, def.x, def.z, -8); // buildable area
    const island = { ...def, polygon, shore, inner };
    islands.push(island);

    // local grid covering the island
    const n = Math.max(4, Math.floor((def.r * 1.6) / CELL));
    const half = (n * CELL) / 2;

    const blockInside = [];
    for (let r = 0; r < n; r += 1) {
      blockInside.push([]);
      for (let c = 0; c < n; c += 1) {
        const lx = -half + (c + 0.5) * CELL;
        const lz = -half + (r + 0.5) * CELL;
        const w = toWorld(def.x, def.z, lx, lz, def.rot);
        blockInside[r].push(pointInPolygon(w.x, w.z, inner));
      }
    }

    // roads: one segment per grid line, spanning the on-land blocks
    for (let i = 0; i <= n; i += 1) {
      // horizontal line (along local X): span of inside blocks on nearest row
      const lz = -half + i * CELL;
      let minC = -1;
      let maxC = -1;
      const rowIdx = Math.min(n - 1, Math.max(0, i - 1));
      for (let c = 0; c < n; c += 1) {
        if (blockInside[rowIdx][c]) {
          if (minC < 0) minC = c;
          maxC = c;
        }
      }
      if (minC >= 0) {
        const startX = -half + minC * CELL;
        const endX = -half + (maxC + 1) * CELL;
        const cw = toWorld(def.x, def.z, (startX + endX) / 2, lz, def.rot);
        roads.push({ x: cw.x, z: cw.z, length: endX - startX, width: ROAD_WIDTH, rot: def.rot });
      }
      // vertical line (along local Z) at local x
      const lx = -half + i * CELL;
      const colIdx = Math.min(n - 1, Math.max(0, i - 1));
      let minR = -1;
      let maxR = -1;
      for (let r = 0; r < n; r += 1) {
        if (blockInside[r][colIdx]) {
          if (minR < 0) minR = r;
          maxR = r;
        }
      }
      if (minR >= 0) {
        const startZ = -half + minR * CELL;
        const endZ = -half + (maxR + 1) * CELL;
        const cw = toWorld(def.x, def.z, lx, (startZ + endZ) / 2, def.rot);
        roads.push({ x: cw.x, z: cw.z, length: endZ - startZ, width: ROAD_WIDTH, rot: def.rot + Math.PI / 2 });
      }
    }

    // blocks: parks + buildings
    for (let r = 0; r < n; r += 1) {
      for (let c = 0; c < n; c += 1) {
        if (!blockInside[r][c]) continue;
        const lx = -half + (c + 0.5) * CELL;
        const lz = -half + (r + 0.5) * CELL;
        const w = toWorld(def.x, def.z, lx, lz, def.rot);

        // keep landmark plazas clear
        const nearLandmark = LANDMARK_DEFS.some((slot) => {
          if (slot.island !== def.id) return false;
          const sw = toWorld(def.x, def.z, slot.lx, slot.lz, def.rot);
          return Math.hypot(sw.x - w.x, sw.z - w.z) < 16;
        });

        if (!nearLandmark && random() < 0.13) {
          const size = CELL - ROAD_WIDTH;
          parks.push({ x: w.x, z: w.z, size, rot: def.rot });
          const count = 8 + Math.floor(random() * 7);
          for (let t = 0; t < count; t += 1) {
            trees.push({
              x: w.x + (random() - 0.5) * size * 0.85,
              z: w.z + (random() - 0.5) * size * 0.85,
              height: 2.2 + random() * 2.6,
            });
          }
          continue;
        }
        if (nearLandmark) continue;

        const distFromCenter = Math.hypot(lx, lz) / def.r;
        const heightBias = 1 - distFromCenter * 0.5;
        const count = 2 + Math.floor(random() * 3);
        for (let b = 0; b < count; b += 1) {
          const blx = lx + (random() - 0.5) * (CELL - ROAD_WIDTH) * 0.62;
          const blz = lz + (random() - 0.5) * (CELL - ROAD_WIDTH) * 0.62;
          const bw = toWorld(def.x, def.z, blx, blz, def.rot);
          const hue = Math.floor(random() * 360);
          const light = 40 + Math.floor(random() * 26);
          buildings.push({
            x: bw.x,
            z: bw.z,
            w: 4 + random() * 5,
            d: 4 + random() * 5,
            h: (8 + random() * 26) * (0.6 + heightBias),
            color: `hsl(${hue}, 26%, ${light}%)`,
            rot: def.rot + (random() - 0.5) * 0.12,
          });
        }
      }
    }

    // coastal trees
    for (let t = 0; t < 26; t += 1) {
      const ang = random() * Math.PI * 2;
      const rad = def.r * (0.86 + random() * 0.1);
      const w = toWorld(def.x, def.z, Math.cos(ang) * rad, Math.sin(ang) * rad, def.rot);
      if (pointInPolygon(w.x, w.z, polygon)) {
        trees.push({ x: w.x, z: w.z, height: 2 + random() * 1.8 });
      }
    }

    // dock(s): main island gets two, others one — pier pointing outward
    const dockCount = def.id === 0 ? 2 : 1;
    for (let dIdx = 0; dIdx < dockCount; dIdx += 1) {
      const baseAng = def.id === 0 ? (dIdx === 0 ? Math.PI * 0.55 : -Math.PI * 0.35) : random() * Math.PI * 2;
      const ang = baseAng + (random() - 0.5) * 0.5;
      const dirL = { x: Math.cos(ang), z: Math.sin(ang) };
      const startW = toWorld(def.x, def.z, dirL.x * (def.r * 0.82), dirL.z * (def.r * 0.82), def.rot);
      const endW = toWorld(def.x, def.z, dirL.x * (def.r * 0.82 + 26), dirL.z * (def.r * 0.82 + 26), def.rot);
      docks.push({
        x: (startW.x + endW.x) / 2,
        z: (startW.z + endW.z) / 2,
        endX: endW.x,
        endZ: endW.z,
        length: Math.hypot(endW.x - startW.x, endW.z - startW.z),
        rot: Math.atan2(-(endW.z - startW.z), endW.x - startW.x),
        island: def.id,
      });
    }
  });

  // ---- landmark slots in world space ----------------------------------
  const landmarkSlots = LANDMARK_DEFS.map((slot, index) => {
    const def = ISLAND_DEFS[slot.island];
    const w = toWorld(def.x, def.z, slot.lx, slot.lz, def.rot);
    return { index, x: w.x, z: w.z, island: slot.island, islandName: def.name };
  });

  // ---- mountains: distant ocean ring + a few hills on outer islands ----
  const mountains = [];
  const ringCount = 44;
  for (let i = 0; i < ringCount; i += 1) {
    const angle = (i / ringCount) * Math.PI * 2 + random() * 0.16;
    const radius = 455 + random() * 70;
    mountains.push({
      x: Math.cos(angle) * radius,
      z: Math.sin(angle) * radius,
      height: 38 + random() * 55,
      radius: 26 + random() * 26,
    });
  }
  ISLAND_DEFS.forEach((def) => {
    if (def.id === 0) return;
    const hills = 2 + Math.floor(random() * 2);
    for (let h = 0; h < hills; h += 1) {
      const ang = random() * Math.PI * 2;
      const rad = def.r * (0.5 + random() * 0.3);
      mountains.push({
        x: def.x + Math.cos(ang) * rad,
        z: def.z + Math.sin(ang) * rad,
        height: 16 + random() * 18,
        radius: 12 + random() * 10,
      });
    }
  });

  // waterfalls on five ring mountains facing the archipelago center
  const waterfalls = [];
  const step = Math.max(1, Math.floor(ringCount / 5));
  for (let i = 0; i < ringCount && waterfalls.length < 5; i += step) {
    const m = mountains[i];
    const toCity = Math.atan2(-m.z, -m.x);
    waterfalls.push({
      x: m.x + Math.cos(toCity) * m.radius * 0.55,
      z: m.z + Math.sin(toCity) * m.radius * 0.55,
      y: m.height * 0.55,
      height: m.height * 0.6,
      rotation: toCity + Math.PI / 2,
      seed: random() * 10,
    });
  }

  cachedLayout = {
    islands,
    roads,
    buildings,
    trees,
    parks,
    docks,
    mountains,
    waterfalls,
    landmarkSlots,
    ocean: { size: 1400 },
  };
  return cachedLayout;
}

// True when (x,z) is dry land (any island polygon, small wade margin).
let landPolys = null;
export function isLand(x, z) {
  if (!landPolys) {
    landPolys = getCityLayout().islands.map((island) => expandPolygon(island.polygon, island.x, island.z, -2));
  }
  for (let i = 0; i < landPolys.length; i += 1) {
    if (pointInPolygon(x, z, landPolys[i])) return true;
  }
  return false;
}

// Linear world -> [0..1] projection shared by the 3D world and the minimap.
export function worldToUnit(value) {
  return (value - CITY_BOUNDS.min) / SPAN;
}

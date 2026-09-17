/**
 * City System - deterministic generator for a single large contiguous city.
 * Everything is laid out on a square street grid so the world reads as a real
 * city and the minimap can project world coordinates 1:1.
 */

export const CITY_BOUNDS = { min: -150, max: 150 };
export const GRID = 12; // 12 x 12 blocks
export const ROAD_WIDTH = 6;

const SPAN = CITY_BOUNDS.max - CITY_BOUNDS.min; // 300
export const CELL = SPAN / GRID; // 25 per block+road
const BLOCK_HALF = (CELL - ROAD_WIDTH) / 2; // usable half-size of a block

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

// World center of a grid block (c = column, r = row, both 0..GRID-1)
export function blockCenter(c, r) {
  return {
    x: CITY_BOUNDS.min + (c + 0.5) * CELL,
    z: CITY_BOUNDS.min + (r + 0.5) * CELL,
  };
}

// Blocks reserved for the eight portfolio landmark buildings (spread by quadrant).
const LANDMARK_BLOCKS = [
  { c: 2, r: 2 },
  { c: 9, r: 2 },
  { c: 2, r: 9 },
  { c: 9, r: 9 },
  { c: 5, r: 1 },
  { c: 1, r: 6 },
  { c: 10, r: 5 },
  { c: 6, r: 10 },
];

// Blocks reserved as green parks.
const PARK_BLOCKS = new Set(['4-4', '7-3', '3-7', '8-8', '5-6', '6-4', '2-6', '9-7', '4-9', '7-8']);

// The horizontal road line at this index becomes the river instead of a road.
const RIVER_LINE = 6;
// Block reserved as the lake.
const LAKE_BLOCK = { c: 10, r: 10 };

function isLandmarkBlock(c, r) {
  return LANDMARK_BLOCKS.some((slot) => slot.c === c && slot.r === r);
}

function buildRoads() {
  const roads = [];
  for (let i = 0; i <= GRID; i += 1) {
    const line = CITY_BOUNDS.min + i * CELL;
    // horizontal road (runs along X) unless it is the river line
    if (i !== RIVER_LINE) {
      roads.push({ x: 0, z: line, length: SPAN, width: ROAD_WIDTH, rotation: 0 });
    }
    // vertical road (runs along Z)
    roads.push({ x: line, z: 0, length: SPAN, width: ROAD_WIDTH, rotation: Math.PI / 2 });
  }
  return roads;
}

function buildBuildings(random) {
  const buildings = [];
  for (let r = 0; r < GRID; r += 1) {
    for (let c = 0; c < GRID; c += 1) {
      const key = `${c}-${r}`;
      if (PARK_BLOCKS.has(key)) continue;
      if (isLandmarkBlock(c, r)) continue;
      if (c === LAKE_BLOCK.c && r === LAKE_BLOCK.r) continue;

      const center = blockCenter(c, r);
      // taller toward the city center for a skyline silhouette
      const distFromCenter = Math.max(Math.abs(c - 5.5), Math.abs(r - 5.5)) / 5.5;
      const heightBias = 1 - distFromCenter * 0.55;
      const count = 2 + Math.floor(random() * 3); // 2-4 buildings per block

      for (let b = 0; b < count; b += 1) {
        const ox = (random() - 0.5) * BLOCK_HALF * 1.2;
        const oz = (random() - 0.5) * BLOCK_HALF * 1.2;
        const w = 4 + random() * 5;
        const d = 4 + random() * 5;
        const h = (8 + random() * 26) * (0.6 + heightBias);
        const hue = Math.floor(random() * 360);
        const light = 40 + Math.floor(random() * 26);
        buildings.push({
          x: center.x + ox,
          z: center.z + oz,
          w,
          d,
          h,
          color: `hsl(${hue}, 26%, ${light}%)`,
        });
      }
    }
  }
  return buildings;
}

function buildTrees(random) {
  const trees = [];
  // park clusters
  PARK_BLOCKS.forEach((key) => {
    const [c, r] = key.split('-').map(Number);
    const center = blockCenter(c, r);
    const count = 10 + Math.floor(random() * 8);
    for (let i = 0; i < count; i += 1) {
      trees.push({
        x: center.x + (random() - 0.5) * BLOCK_HALF * 1.7,
        z: center.z + (random() - 0.5) * BLOCK_HALF * 1.7,
        height: 2.2 + random() * 2.4,
      });
    }
  });
  // street trees along a few avenues
  for (let i = 0; i <= GRID; i += 3) {
    const line = CITY_BOUNDS.min + i * CELL + ROAD_WIDTH * 0.75;
    for (let t = -140; t <= 140; t += 12) {
      trees.push({ x: t, z: line, height: 2 + random() * 1.4 });
      trees.push({ x: line, z: t, height: 2 + random() * 1.4 });
    }
  }
  return trees;
}

function buildMountains(random) {
  const mountains = [];
  const count = 40;
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + random() * 0.2;
    const radius = 185 + random() * 40;
    mountains.push({
      x: Math.cos(angle) * radius,
      z: Math.sin(angle) * radius,
      height: 30 + random() * 45,
      radius: 22 + random() * 22,
    });
  }
  return mountains;
}

function buildWaterfalls(mountains, random) {
  // pick a handful of mountains and put a fall on the city-facing slope
  const falls = [];
  const step = Math.max(1, Math.floor(mountains.length / 5));
  for (let i = 0; i < mountains.length; i += step) {
    if (falls.length >= 5) break;
    const m = mountains[i];
    const toCity = Math.atan2(-m.z, -m.x); // direction toward origin
    falls.push({
      x: m.x + Math.cos(toCity) * m.radius * 0.55,
      z: m.z + Math.sin(toCity) * m.radius * 0.55,
      y: m.height * 0.55,
      height: m.height * 0.6,
      rotation: toCity + Math.PI / 2,
      seed: random() * 10,
    });
  }
  return falls;
}

let cachedLayout = null;

export function getCityLayout() {
  if (cachedLayout) return cachedLayout;

  const random = randomFactory(hashString('jaswant-city-v1'));

  const roads = buildRoads();
  const buildings = buildBuildings(random);
  const trees = buildTrees(random);
  const mountains = buildMountains(random);
  const waterfalls = buildWaterfalls(mountains, random);

  const riverZ = CITY_BOUNDS.min + RIVER_LINE * CELL;
  const lakeCenter = blockCenter(LAKE_BLOCK.c, LAKE_BLOCK.r);
  const water = {
    river: { z: riverZ, width: 12, length: SPAN },
    lake: { x: lakeCenter.x, z: lakeCenter.z, w: 34, d: 34 },
  };

  // bridges where vertical roads cross the river
  const bridges = [];
  for (let i = 0; i <= GRID; i += 1) {
    bridges.push({ x: CITY_BOUNDS.min + i * CELL, z: riverZ });
  }

  const parks = Array.from(PARK_BLOCKS).map((key) => {
    const [c, r] = key.split('-').map(Number);
    const center = blockCenter(c, r);
    return { x: center.x, z: center.z, size: BLOCK_HALF * 2 };
  });

  const landmarkSlots = LANDMARK_BLOCKS.map((slot, index) => {
    const center = blockCenter(slot.c, slot.r);
    return { index, x: center.x, z: center.z };
  });

  cachedLayout = { roads, buildings, trees, mountains, waterfalls, water, bridges, parks, landmarkSlots };
  return cachedLayout;
}

// Linear world -> [0..1] projection shared by the 3D world and the minimap.
export function worldToUnit(value) {
  return (value - CITY_BOUNDS.min) / SPAN;
}

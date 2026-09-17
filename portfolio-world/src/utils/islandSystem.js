/**
 * Island City System - Defines all islands in the world
 */

export const ISLANDS = {
  MAIN_WORLD: {
    id: 'main-world',
    name: 'Main World',
    position: { x: 0, z: 0 },
    scale: 1.2,
    color: '#3ac7ff',
    type: 'tech-city',
    radius: 110,
    description: 'Central hub with skyscrapers and commerce'
  },
  CITY_SCENE: {
    id: 'city-scene',
    name: 'City Harbor',
    position: { x: 220, z: 0 },
    scale: 1,
    color: '#5c7cff',
    type: 'city',
    radius: 100,
    description: 'Urban skyline with trade hub'
  },
  TECH_CITY: {
    id: 'tech-city',
    name: 'Tech City',
    position: { x: -220, z: 0 },
    scale: 1,
    color: '#00d9ff',
    type: 'tech',
    radius: 95,
    description: 'Advanced technology district'
  },
  FOREST_AREA: {
    id: 'forest-area',
    name: 'Forest Island',
    position: { x: 0, z: 210 },
    scale: 1.1,
    color: '#4faa4d',
    type: 'nature',
    radius: 105,
    description: 'Lush forests and green spaces'
  },
  WATERFALL_AREA: {
    id: 'waterfall-area',
    name: 'Waterfall Island',
    position: { x: 0, z: -210 },
    scale: 1,
    color: '#6bb3ff',
    type: 'water',
    radius: 95,
    description: 'Cascading waterfalls and rapids'
  },
  LAVA_ZONE: {
    id: 'lava-zone',
    name: 'Lava Zone',
    position: { x: 160, z: 160 },
    scale: 1,
    color: '#ff6b35',
    type: 'lava',
    radius: 88,
    description: 'Volcanic landscape with molten rivers'
  },
  SKY_ISLAND: {
    id: 'sky-island',
    name: 'Sky Island',
    position: { x: -160, z: 160 },
    scale: 0.95,
    color: '#ffd700',
    type: 'sky',
    radius: 80,
    description: 'Floating island in the clouds'
  },
  UNDERGROUND_LAB: {
    id: 'underground-lab',
    name: 'Underground Lab',
    position: { x: 160, z: -160 },
    scale: 1,
    color: '#9d7fff',
    type: 'underground',
    radius: 90,
    description: 'Secret underground research facility'
  },
  RESUME_TOWER: {
    id: 'resume-tower',
    name: 'Resume Tower',
    position: { x: -160, z: -160 },
    scale: 0.9,
    color: '#ff9d5c',
    type: 'tower',
    radius: 70,
    description: 'Towering monument with achievements'
  }
};

export function getIslandsList() {
  return Object.values(ISLANDS);
}

export function getIslandByPosition(x, z, threshold = 130) {
  for (const island of getIslandsList()) {
    const dx = island.position.x - x;
    const dz = island.position.z - z;
    const dist = Math.sqrt(dx * dx + dz * dz);
    if (dist < threshold) {
      return island;
    }
  }
  return null;
}

export function calculateCameraPosition(playerPos, cameraMode, distance = 15) {
  switch (cameraMode) {
    case 'close':
      return { x: playerPos.x - 1.8, y: playerPos.y + 2.2, z: playerPos.z + 4.2 };

    case 'player':
      return { x: playerPos.x - 3.8, y: playerPos.y + 3.3, z: playerPos.z + 7.8 };

    case 'drone':
      return { x: playerPos.x, y: playerPos.y + 68, z: playerPos.z + 0.01 };

    case 'airplane':
      return { x: playerPos.x + 105, y: playerPos.y + 95, z: playerPos.z - 120 };

    default:
      return { x: playerPos.x - 3.8, y: playerPos.y + 3.3, z: playerPos.z + 7.8 };
  }
}

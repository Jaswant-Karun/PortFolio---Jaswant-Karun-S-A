const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function mulberry32(seed) {
  let t = seed >>> 0;
  return function random() {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateCity(seed = 1) {
  const random = mulberry32(seed);
  const cityBounds = { x: [-64, 64], z: [-56, 56] };

  const roads = {
    vertical: [-50, -28, -6, 16, 38, 56],
    horizontal: [-40, -18, 4, 26, 48],
    width: 3.25,
    curb: 0.42,
  };

  const parks = [
    { x: -56, z: -48, w: 18, d: 14, color: '#75cf61' },
    { x: 24, z: -44, w: 20, d: 12, color: '#67bf6b' },
    { x: -18, z: 22, w: 22, d: 14, color: '#78d47b' },
    { x: 42, z: 34, w: 14, d: 12, color: '#84dc8b' },
  ];

  const water = [
    { x: -66, z: -10, w: 12, d: 100, color: '#4db3ff' },
    { x: -4, z: 54, w: 100, d: 10, color: '#64c6ff' },
  ];

  const districtBlocks = [
    { name: 'Museum Quarter', x: -34, z: -22, w: 16, d: 12, height: 14, color: '#d2e1ff', accent: '#ffb24f' },
    { name: 'Tech Plaza', x: -10, z: -22, w: 14, d: 12, height: 18, color: '#b6d0ff', accent: '#8fc9ff' },
    { name: 'Garden Walk', x: 14, z: -22, w: 14, d: 12, height: 9, color: '#f5d39d', accent: '#7df2a4' },
    { name: 'Transit Row', x: 38, z: -22, w: 14, d: 12, height: 16, color: '#d6dff0', accent: '#ffcf4d' },
    { name: 'River Market', x: -34, z: 0, w: 16, d: 12, height: 12, color: '#ffd29d', accent: '#ff9d2f' },
    { name: 'Core Street', x: -10, z: 0, w: 14, d: 12, height: 22, color: '#cfd8e6', accent: '#59d2ff' },
    { name: 'Pavilion', x: 14, z: 0, w: 14, d: 12, height: 13, color: '#f1e7d3', accent: '#7df2a4' },
    { name: 'Skyline Gate', x: 38, z: 0, w: 14, d: 12, height: 24, color: '#b9c9de', accent: '#ff7bbf' },
    { name: 'Canal Square', x: -34, z: 24, w: 16, d: 12, height: 10, color: '#d8e6f8', accent: '#8ef1ff' },
    { name: 'Library Loop', x: -10, z: 24, w: 14, d: 12, height: 17, color: '#c0d5ea', accent: '#ffb24f' },
    { name: 'Commerce Hall', x: 14, z: 24, w: 14, d: 12, height: 20, color: '#d4dbed', accent: '#7ed8ff' },
    { name: 'Central Tower', x: 38, z: 24, w: 14, d: 12, height: 28, color: '#e0e9f8', accent: '#ffd76a' },
  ];

  const blocks = [];
  for (let i = 0; i < districtBlocks.length; i += 1) {
    const district = districtBlocks[i];
    const buildings = 3 + Math.floor(random() * 3);
    const towerSet = [];

    for (let j = 0; j < buildings; j += 1) {
      towerSet.push({
        x: district.x + (random() - 0.5) * 7,
        z: district.z + (random() - 0.5) * 6,
        w: clamp(2.2 + random() * 2.5, 1.8, 4.6),
        d: clamp(2.2 + random() * 2.5, 1.8, 4.6),
        height: clamp(district.height * (0.52 + random() * 0.7), 4.5, 30),
        color: j === 0 ? district.color : ['#edf4ff', '#b8d0ff', '#ffe0a8', '#c9f2d0'][Math.floor(random() * 4)],
        accent: district.accent,
      });
    }

    blocks.push({ ...district, buildings: towerSet });
  }

  const citizens = Array.from({ length: 28 }, (_, index) => {
    const lane = index % 4;
    const x = [-44, -18, 10, 34][lane] + (random() - 0.5) * 4;
    const z = [-30, -6, 18, 42][Math.floor(index / 4) % 4] + (random() - 0.5) * 4;
    return {
      id: `citizen-${index}`,
      x,
      z,
      speed: 0.25 + random() * 0.55,
      stride: 0.4 + random() * 0.25,
      color: ['#ff9d2f', '#59d2ff', '#7df2a4', '#ff7bbf', '#ffe37d'][Math.floor(random() * 5)],
      direction: random() > 0.5 ? 1 : -1,
    };
  });

  const traffic = [
    { lane: 'horizontal', z: -18, x: -56, speed: 8.5, type: 'car' },
    { lane: 'horizontal', z: 4, x: 56, speed: -10.2, type: 'bike' },
    { lane: 'horizontal', z: 26, x: -12, speed: 7.4, type: 'hover' },
    { lane: 'vertical', x: -6, z: -56, speed: 9.1, type: 'car' },
    { lane: 'vertical', x: 16, z: 56, speed: -8.3, type: 'bike' },
  ];

  const fountains = [
    { x: -10, z: 4, radius: 3.4, color: '#ff9d2f' },
    { x: 38, z: 24, radius: 2.9, color: '#8fc9ff' },
  ];

  return {
    cityBounds,
    roads,
    parks,
    water,
    blocks,
    citizens,
    traffic,
    fountains,
    districtBlocks,
  };
}

export default generateCity;

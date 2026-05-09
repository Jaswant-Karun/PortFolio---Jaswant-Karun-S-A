export function seedRandom(seed) {
  let s = seed % 2147483647;
  return function () {
    s = (s * 48271) % 2147483647;
    return (s & 2147483647) / 2147483647;
  };
}

export default seedRandom;

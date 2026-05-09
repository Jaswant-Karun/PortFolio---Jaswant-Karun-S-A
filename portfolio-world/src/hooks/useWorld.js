import { useState } from 'react';

export function useWorld() {
  const [world] = useState({ time: 0 });
  return world;
}

export default useWorld;

import { useState } from 'react';

export function usePlayer() {
  const [player, setPlayer] = useState({ position: [0, 0, 0] });
  return { player, setPlayer };
}

export default usePlayer;

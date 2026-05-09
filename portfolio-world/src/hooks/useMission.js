import { useState } from 'react';

export function useMission() {
  const [missions, setMissions] = useState([]);
  return { missions, setMissions };
}

export default useMission;

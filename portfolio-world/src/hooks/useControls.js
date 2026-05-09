import { useEffect } from 'react';
import { useState } from 'react';

export function useControls() {
  const [state, setState] = useState({ forward: 0, right: 0, yaw: 0, pitch: 0 });

  useEffect(() => {
    const pressed = {};

    function onKeyDown(e) {
      pressed[e.code] = true;
      updateState();
    }

    function onKeyUp(e) {
      pressed[e.code] = false;
      updateState();
    }

    function updateState() {
      const forward = pressed['KeyW'] ? 1 : pressed['KeyS'] ? -1 : 0;
      const right = pressed['KeyD'] ? 1 : pressed['KeyA'] ? -1 : 0;
      setState((s) => ({ ...s, forward, right }));
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  return state;
}

export default useControls;

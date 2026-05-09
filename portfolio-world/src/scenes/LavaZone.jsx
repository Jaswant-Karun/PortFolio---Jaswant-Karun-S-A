import React, { Suspense } from 'react';
import LavaWorld from '../world/nature/LavaWorld';
import Volcano from '../world/nature/Volcano';
import FireEffects from '../world/effects/FireEffects';
import Lighting from '../world/environment/Lighting';
import Particles from '../world/effects/Particles';

export default function LavaZone() {
  return (
    <Suspense fallback={null}>
      <Lighting />
      <LavaWorld />
      <Volcano />
      <FireEffects />
      <Particles />
    </Suspense>
  );
}

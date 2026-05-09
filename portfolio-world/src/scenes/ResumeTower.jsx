import React, { Suspense } from 'react';
import Lighting from '../world/environment/Lighting';
import SkySystem from '../world/environment/SkySystem';
import ResumeBuilding from '../world/buildings/ResumeBuilding';
import Particles from '../world/effects/Particles';

export default function ResumeTower() {
  return (
    <Suspense fallback={null}>
      <SkySystem />
      <Lighting />
      <ResumeBuilding />
      <Particles />
    </Suspense>
  );
}

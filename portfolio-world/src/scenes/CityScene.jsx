import React, { Suspense } from 'react';
import Lighting from '../world/environment/Lighting';
import SkySystem from '../world/environment/SkySystem';
import RoadGenerator from '../world/roads/RoadGenerator';
import TrafficManager from '../world/traffic/TrafficManager';
import Skyscrapers from '../world/buildings/Skyscrapers';
import ProjectMuseum from '../world/buildings/ProjectMuseum';
import Apartments from '../world/buildings/Apartments';

export default function CityScene() {
  return (
    <Suspense fallback={null}>
      <SkySystem />
      <Lighting />
      <RoadGenerator />
      <TrafficManager />
      <Skyscrapers />
      <ProjectMuseum />
      <Apartments />
    </Suspense>
  );
}

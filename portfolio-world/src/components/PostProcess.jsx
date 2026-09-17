import React from 'react';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';

export default function PostProcess({ reducedEffects = false }) {
  return (
    <EffectComposer>
      <Bloom
        luminanceThreshold={0.18}
        luminanceSmoothing={0.9}
        intensity={reducedEffects ? 0.45 : 0.9}
        height={300}
      />
      <Vignette eskil={false} offset={0.25} darkness={0.68} />
      <Noise opacity={reducedEffects ? 0.015 : 0.045} />
    </EffectComposer>
  );
}

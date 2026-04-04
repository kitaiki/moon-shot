import type { MoonPhaseSnapshot, OrbitSnapshot } from '../types';

export function buildOrbitSnapshot(
  snapshot: MoonPhaseSnapshot,
  observationTimeMs: number,
): OrbitSnapshot {
  const earthOrbitRadius = 118;
  const moonOrbitRadius = 28;
  const earthPosition = {
    x: -snapshot.sunDirection2D.x * earthOrbitRadius,
    y: -snapshot.sunDirection2D.y * earthOrbitRadius,
  };

  return {
    observationTimeMs,
    earthPosition,
    moonPosition: {
      x: earthPosition.x + snapshot.moonDirection2D.x * moonOrbitRadius,
      y: earthPosition.y + snapshot.moonDirection2D.y * moonOrbitRadius,
    },
  };
}

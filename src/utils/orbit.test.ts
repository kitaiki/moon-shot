import { buildMoonSnapshotAt } from './moon';
import { buildOrbitSnapshot } from './orbit';

describe('orbit utilities', () => {
  it('builds stable 2d positions for the earth and moon', () => {
    const observationTimeMs = Date.UTC(2026, 3, 2, 12, 0, 0);
    const moonSnapshot = buildMoonSnapshotAt(new Date(observationTimeMs), 'GMT');
    const snapshot = buildOrbitSnapshot(moonSnapshot, observationTimeMs);

    expect(snapshot.observationTimeMs).toBe(observationTimeMs);
    expect(Number.isFinite(snapshot.earthPosition.x)).toBe(true);
    expect(Number.isFinite(snapshot.earthPosition.y)).toBe(true);
    expect(Number.isFinite(snapshot.moonPosition.x)).toBe(true);
    expect(Number.isFinite(snapshot.moonPosition.y)).toBe(true);
  });

  it('returns different earth and moon positions for different dates', () => {
    const fullMoonTime = Date.UTC(2026, 3, 2, 12, 0, 0);
    const newMoonTime = Date.UTC(2026, 3, 17, 12, 0, 0);
    const fullMoon = buildOrbitSnapshot(
      buildMoonSnapshotAt(new Date(fullMoonTime), 'GMT'),
      fullMoonTime,
    );
    const newMoon = buildOrbitSnapshot(
      buildMoonSnapshotAt(new Date(newMoonTime), 'GMT'),
      newMoonTime,
    );

    expect(fullMoon.earthPosition.x).not.toBeCloseTo(newMoon.earthPosition.x, 3);
    expect(fullMoon.moonPosition.x).not.toBeCloseTo(newMoon.moonPosition.x, 3);
    expect(fullMoon.moonPosition.y).not.toBeCloseTo(newMoon.moonPosition.y, 3);
  });

  it('keeps the Earth-Sun-Moon angle near first quarter on 2026-04-24', () => {
    const observationTimeMs = Date.UTC(2026, 3, 24, 12, 0, 0);
    const moonSnapshot = buildMoonSnapshotAt(new Date(observationTimeMs), 'GMT');
    const snapshot = buildOrbitSnapshot(moonSnapshot, observationTimeMs);

    const earthToSun = {
      x: -snapshot.earthPosition.x,
      y: -snapshot.earthPosition.y,
    };
    const earthToMoon = {
      x: snapshot.moonPosition.x - snapshot.earthPosition.x,
      y: snapshot.moonPosition.y - snapshot.earthPosition.y,
    };
    const dot =
      earthToSun.x * earthToMoon.x + earthToSun.y * earthToMoon.y;
    const angle =
      (Math.acos(
        dot /
          (Math.hypot(earthToSun.x, earthToSun.y) *
            Math.hypot(earthToMoon.x, earthToMoon.y)),
      ) *
        180) /
      Math.PI;

    expect(angle).toBeGreaterThan(85);
    expect(angle).toBeLessThan(115);
    expect(moonSnapshot.phaseLabel).toBe('First Quarter');
  });
});

import {
  buildMoonSnapshot,
  buildMoonSnapshotAt,
  getLightVector,
  getPhaseLabel,
  isWaxingPhase,
} from './moon';

describe('moon utilities', () => {
  it('maps phase angles to labels and trends', () => {
    expect(getPhaseLabel(0)).toBe('New Moon');
    expect(getPhaseLabel(90)).toBe('First Quarter');
    expect(getPhaseLabel(180)).toBe('Full Moon');
    expect(getPhaseLabel(270)).toBe('Last Quarter');

    expect(isWaxingPhase(90)).toBe(true);
    expect(isWaxingPhase(270)).toBe(false);
  });

  it('builds a full-moon-like snapshot for 2026-04-02', () => {
    const snapshot = buildMoonSnapshot('2026-04-02', 'GMT');

    expect(snapshot.phaseLabel).toBe('Full Moon');
    expect(snapshot.illuminationFraction).toBeGreaterThan(0.98);
  });

  it('builds a new-moon-like snapshot for 2026-04-17', () => {
    const snapshot = buildMoonSnapshot('2026-04-17', 'GMT');

    expect(snapshot.phaseLabel).toBe('New Moon');
    expect(snapshot.illuminationFraction).toBeLessThan(0.03);
  });

  it('builds a snapshot from an exact UTC time', () => {
    const snapshot = buildMoonSnapshotAt(new Date(Date.UTC(2026, 3, 2, 12, 0, 0)), 'GMT');

    expect(snapshot.selectedDate).toBe('2026-04-02');
    expect(snapshot.timezone).toBe('GMT');
    expect(Number.isFinite(snapshot.elongationAngle)).toBe(true);
    expect(Number.isFinite(snapshot.lightVector[0])).toBe(true);
  });

  it('builds a first-quarter-like snapshot for 2026-04-24 that is internally consistent', () => {
    const snapshot = buildMoonSnapshot('2026-04-24', 'GMT');

    expect(snapshot.phaseLabel).toBe('First Quarter');
    expect(snapshot.illuminationFraction).toBeGreaterThan(0.45);
    expect(snapshot.illuminationFraction).toBeLessThan(0.65);
    expect(snapshot.isWaxing).toBe(true);
    expect(snapshot.elongationAngle).toBeGreaterThan(85);
    expect(snapshot.elongationAngle).toBeLessThan(115);
    expect(snapshot.lightVector[0]).toBeGreaterThan(0);
    expect(snapshot.lightVector[2]).toBeGreaterThan(-0.5);
    expect(snapshot.lightVector[2]).toBeLessThan(0.8);
  });

  it('maps illumination and waxing state to a half-lit light vector', () => {
    const lightVector = getLightVector(0.5, true);

    expect(lightVector[0]).toBeGreaterThan(3);
    expect(Math.abs(lightVector[2])).toBeLessThan(0.05);
  });
});

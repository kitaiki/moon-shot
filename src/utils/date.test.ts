import {
  STANDARD_TIMEZONE,
  TIMEZONE_LABELS,
  dateKeyToUtcNoon,
  dateKeyToObservationTime,
  getAnimationDurationMs,
  getRangeProgress,
  isValidDateKey,
  parseQueryRange,
  progressToObservationTime,
} from './date';

describe('date utilities', () => {
  it('converts a date key to UTC noon', () => {
    const date = dateKeyToUtcNoon('2026-04-02');

    expect(date.getUTCFullYear()).toBe(2026);
    expect(date.getUTCMonth()).toBe(3);
    expect(date.getUTCDate()).toBe(2);
    expect(date.getUTCHours()).toBe(12);
    expect(date.getUTCMinutes()).toBe(0);
    expect(STANDARD_TIMEZONE).toBe('GMT');
    expect(TIMEZONE_LABELS['Asia/Seoul']).toBe('Seoul');
  });

  it('validates date keys correctly', () => {
    expect(isValidDateKey('2026-04-02')).toBe(true);
    expect(isValidDateKey('2026-02-31')).toBe(false);
    expect(isValidDateKey('not-a-date')).toBe(false);
  });

  it('parses and clamps the query range', () => {
    const state = parseQueryRange('?start=2026-04-17&end=2026-04-02&date=2026-04-30&tz=Asia%2FSeoul');

    expect(state.startDate).toBe('2026-04-02');
    expect(state.endDate).toBe('2026-04-17');
    expect(state.activeDate).toBe('2026-04-17');
  });

  it('returns a bounded animation duration', () => {
    expect(getAnimationDurationMs('2026-04-02', '2026-04-02')).toBe(4000);
    expect(getAnimationDurationMs('2026-04-02', '2026-04-20')).toBeGreaterThan(4000);
  });

  it('converts between progress and observation time', () => {
    const observationTime = progressToObservationTime('2026-04-02', '2026-04-12', 0.5);
    const progress = getRangeProgress('2026-04-02', '2026-04-12', observationTime);

    expect(progress).toBeCloseTo(0.5, 3);
  });

  it('converts a date key to noon in the selected timezone', () => {
    const seoulNoon = dateKeyToObservationTime('2026-04-04', 'Asia/Seoul');

    expect(seoulNoon.getUTCHours()).toBe(3);
    expect(seoulNoon.getUTCDate()).toBe(4);
  });
});

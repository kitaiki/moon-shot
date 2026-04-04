import { useMemo } from 'react';
import type { MoonPhaseSnapshot, SupportedTimezone } from '../types';
import { buildMoonSnapshotAt } from '../utils/moon';

type MoonPhaseState = {
  data: MoonPhaseSnapshot | null;
  error: 'load_failed' | null;
};

export function useMoonPhase(
  observationTimeMs: number,
  timezone: SupportedTimezone,
): MoonPhaseState {
  return useMemo(() => {
    try {
      return {
        data: buildMoonSnapshotAt(new Date(observationTimeMs), timezone),
        error: null,
      };
    } catch {
      return {
        data: null,
        error: 'load_failed',
      };
    }
  }, [observationTimeMs, timezone]);
}

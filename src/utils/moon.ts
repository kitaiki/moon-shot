import { Body, GeoVector, Illumination, MoonPhase } from 'astronomy-engine';
import type { MoonPhaseLabel, MoonPhaseSnapshot, SupportedTimezone } from '../types';
import { dateKeyToObservationTime, formatUtcDateKey } from './date';

function normalize2D(x: number, y: number): { x: number; y: number } {
  const length = Math.hypot(x, y) || 1;
  return {
    x: x / length,
    y: y / length,
  };
}

function getElongationAngle(
  sunDirection2D: { x: number; y: number },
  moonDirection2D: { x: number; y: number },
): number {
  const dot =
    sunDirection2D.x * moonDirection2D.x + sunDirection2D.y * moonDirection2D.y;
  const clampedDot = Math.max(-1, Math.min(1, dot));
  return (Math.acos(clampedDot) * 180) / Math.PI;
}

export function getPhaseLabel(phaseAngle: number): MoonPhaseLabel {
  const normalized = ((phaseAngle % 360) + 360) % 360;

  if (normalized < 22.5 || normalized >= 337.5) {
    return 'New Moon';
  }
  if (normalized < 67.5) {
    return 'Waxing Crescent';
  }
  if (normalized < 112.5) {
    return 'First Quarter';
  }
  if (normalized < 157.5) {
    return 'Waxing Gibbous';
  }
  if (normalized < 202.5) {
    return 'Full Moon';
  }
  if (normalized < 247.5) {
    return 'Waning Gibbous';
  }
  if (normalized < 292.5) {
    return 'Last Quarter';
  }
  return 'Waning Crescent';
}

export function isWaxingPhase(phaseAngle: number): boolean {
  const normalized = ((phaseAngle % 360) + 360) % 360;
  return normalized > 0 && normalized < 180;
}

export function buildMoonSnapshot(
  selectedDate: string,
  timezone: SupportedTimezone,
): MoonPhaseSnapshot {
  return buildMoonSnapshotAt(dateKeyToObservationTime(selectedDate, timezone), timezone);
}

export function buildMoonSnapshotAt(
  observationTime: Date,
  timezone: SupportedTimezone,
): MoonPhaseSnapshot {
  const phaseAngle = MoonPhase(observationTime);
  const illumination = Illumination(Body.Moon, observationTime);
  const sunVector = GeoVector(Body.Sun, observationTime, true);
  const moonVector = GeoVector(Body.Moon, observationTime, true);
  const sunDirection2D = normalize2D(sunVector.x, -sunVector.y);
  const moonDirection2D = normalize2D(moonVector.x, -moonVector.y);
  const isWaxing = isWaxingPhase(phaseAngle);

  return {
    selectedDate: formatUtcDateKey(observationTime),
    timezone,
    phaseAngle,
    illuminationFraction: illumination.phase_fraction,
    phaseLabel: getPhaseLabel(phaseAngle),
    isWaxing,
    elongationAngle: getElongationAngle(sunDirection2D, moonDirection2D),
    sunDirection2D,
    moonDirection2D,
    lightVector: getLightVector(illumination.phase_fraction, isWaxing),
  };
}

export function formatIllumination(illuminationFraction: number): string {
  return `${Math.round(illuminationFraction * 100)}%`;
}

export function getTrendLabel(snapshot: MoonPhaseSnapshot): string {
  if (snapshot.phaseLabel === 'Full Moon' || snapshot.phaseLabel === 'New Moon') {
    return snapshot.phaseLabel === 'Full Moon' ? '가득 찬 상태' : '비어가는 시작점';
  }

  return snapshot.isWaxing ? '차오르는 중' : '기울어지는 중';
}

export function getPhaseDescription(label: MoonPhaseLabel): string {
  switch (label) {
    case 'New Moon':
      return '태양과 같은 방향에 있어 지구에서 밝은 면이 거의 보이지 않는 시기입니다.';
    case 'Waxing Crescent':
      return '새달이 지나며 오른쪽이 조금씩 밝아지는 초승 단계입니다.';
    case 'First Quarter':
      return '달의 절반이 밝게 보이는 상현 단계입니다.';
    case 'Waxing Gibbous':
      return '보름달로 향하며 대부분의 면이 밝게 보이는 단계입니다.';
    case 'Full Moon':
      return '지구에서 달의 밝은 면이 거의 모두 보이는 시기입니다.';
    case 'Waning Gibbous':
      return '보름달 이후 서서히 밝은 면이 줄어드는 단계입니다.';
    case 'Last Quarter':
      return '달의 절반이 밝게 보이는 하현 단계입니다.';
    case 'Waning Crescent':
      return '그믐으로 향하며 가느다란 빛만 남아 있는 단계입니다.';
  }
}

export function getLightVector(
  illuminationFraction: number,
  isWaxing: boolean,
): [number, number, number] {
  const normalizedZ = Math.max(-1, Math.min(1, illuminationFraction * 2 - 1));
  const xMagnitude = Math.sqrt(Math.max(0, 1 - normalizedZ ** 2));
  const x = (isWaxing ? 1 : -1) * xMagnitude * 3.5;
  const z = normalizedZ * 3.5;

  return [x, 0.24, z];
}

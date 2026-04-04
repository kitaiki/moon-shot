import { useMemo } from 'react';
import { useI18n } from '../i18n/useI18n';
import type { MoonPhaseSnapshot, OrbitSnapshot } from '../types';
import { buildOrbitSnapshot } from '../utils/orbit';

type OrbitPopoverProps = {
  snapshot: MoonPhaseSnapshot;
  observationTimeMs: number;
  isOpen: boolean;
  size: number;
  onClose: () => void;
};

const VIEWBOX_SIZE = 400;
const CENTER_X = VIEWBOX_SIZE / 2;
const CENTER_Y = 220;
const SUN_RADIUS = 26;
const EARTH_RADIUS = 13;
const MOON_RADIUS = 7;

export function OrbitPopover({
  snapshot,
  observationTimeMs,
  isOpen,
  size,
  onClose,
}: OrbitPopoverProps) {
  const { t } = useI18n();
  const orbitSnapshot: OrbitSnapshot = useMemo(
    () => buildOrbitSnapshot(snapshot, observationTimeMs),
    [observationTimeMs, snapshot],
  );

  if (!isOpen) {
    return null;
  }

  const earthX = CENTER_X + orbitSnapshot.earthPosition.x;
  const earthY = CENTER_Y + orbitSnapshot.earthPosition.y;
  const moonX = CENTER_X + orbitSnapshot.moonPosition.x;
  const moonY = CENTER_Y + orbitSnapshot.moonPosition.y;
  const svgSize = Math.max(180, Math.min(320, Math.round(size)));

  return (
    <div
      className="orbit-popover"
      role="dialog"
      aria-label={t('label.orbitPopover')}
      data-testid="orbit-popover"
    >
      <div className="orbit-popover-header">
        <p className="orbit-panel-title">{t('orbit.title')}</p>
        <button
          type="button"
          className="orbit-close-button"
          aria-label={t('button.closeOrbit')}
          onClick={onClose}
        >
          ×
        </button>
      </div>

      <svg
        className="orbit-map"
        data-testid="orbit-mini-map"
        data-observation-time={observationTimeMs}
        width={svgSize}
        height={svgSize}
        viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
        role="img"
        aria-label={t('label.orbitMap')}
      >
        <circle
          cx={CENTER_X}
          cy={CENTER_Y}
          r={118}
          fill="none"
          stroke="#2f3440"
          strokeWidth="1.5"
        />
        <circle
          cx={earthX}
          cy={earthY}
          r={28}
          fill="none"
          stroke="#3a4966"
          strokeWidth="1.2"
        />

        <circle cx={CENTER_X} cy={CENTER_Y} r={SUN_RADIUS + 10} fill="#462220" />
        <circle cx={CENTER_X} cy={CENTER_Y} r={SUN_RADIUS} fill="#d85a49" />
        <text x={CENTER_X} y={CENTER_Y - 42} className="orbit-label orbit-label-sun" textAnchor="middle">
          {t('orbit.sun')}
        </text>

        <circle cx={earthX} cy={earthY} r={EARTH_RADIUS} fill="#4c84df" />
        <text x={earthX} y={earthY - 20} className="orbit-label orbit-label-earth" textAnchor="middle">
          {t('orbit.earth')}
        </text>

        <circle cx={moonX} cy={moonY} r={MOON_RADIUS} fill="#aeb4be" />
        <text x={moonX} y={moonY - 14} className="orbit-label orbit-label-moon" textAnchor="middle">
          {t('orbit.moon')}
        </text>
      </svg>
    </div>
  );
}

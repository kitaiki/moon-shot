import type { MoonPhaseSnapshot } from '../types';
import {
  formatIllumination,
  getPhaseDescription,
  getTrendLabel,
} from '../utils/moon';

type MoonInfoCardProps = {
  snapshot: MoonPhaseSnapshot;
};

export function MoonInfoCard({ snapshot }: MoonInfoCardProps) {
  return (
    <section className="info-card glass-panel" aria-labelledby="moon-info-title">
      <div className="eyebrow">Moon Phase</div>
      <h2 id="moon-info-title">{snapshot.phaseLabel}</h2>
      <p className="info-date">{snapshot.selectedDate}</p>
      <p className="info-description">{getPhaseDescription(snapshot.phaseLabel)}</p>

      <dl className="stats-grid">
        <div>
          <dt>조도</dt>
          <dd>{formatIllumination(snapshot.illuminationFraction)}</dd>
        </div>
        <div>
          <dt>변화</dt>
          <dd>{getTrendLabel(snapshot)}</dd>
        </div>
        <div>
          <dt>위상각</dt>
          <dd>{Math.round(snapshot.phaseAngle)}°</dd>
        </div>
        <div>
          <dt>기준 시간대</dt>
          <dd>{snapshot.timezone}</dd>
        </div>
      </dl>
    </section>
  );
}

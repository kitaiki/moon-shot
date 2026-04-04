import { useEffect, useMemo, useRef, useState } from 'react';
import { AttributionFooter } from './components/AttributionFooter';
import { MoonScene } from './components/MoonScene';
import { OrbitPopover } from './components/OrbitPopover';
import { RangeDatePicker } from './components/RangeDatePicker';
import { I18nProvider, useI18n } from './i18n/useI18n';
import { useMoonPhase } from './hooks/useMoonPhase';
import {
  STANDARD_TIMEZONE,
  dateKeyToObservationTime,
  formatDisplayDate,
  formatUtcDateKey,
  getAnimationDurationMs,
  getRangeProgress,
  normalizeDateRange,
  parseQueryRange,
  progressToObservationTime,
} from './utils/date';
import { formatIllumination } from './utils/moon';

function AppContent() {
  const { locale, setLocale, t, tPhase, languageOptions } = useI18n();
  const languageMenuRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<HTMLElement | null>(null);
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isFullscreenSupported, setIsFullscreenSupported] = useState(false);
  const playbackSpeeds = useMemo(
    () => [
      { value: 0.0625, label: t('speed.half') },
      { value: 0.125, label: t('speed.normal') },
      { value: 0.25, label: t('speed.double') },
    ],
    [t],
  );
  const initialState = useMemo(() => parseQueryRange(window.location.search), []);
  const [startDate, setStartDate] = useState(initialState.startDate);
  const [endDate, setEndDate] = useState(initialState.endDate);
  const [currentTimeMs, setCurrentTimeMs] = useState(
    dateKeyToObservationTime(initialState.activeDate, STANDARD_TIMEZONE).getTime(),
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasCompletedPlayback, setHasCompletedPlayback] = useState(false);
  const [isOrbitPopoverOpen, setIsOrbitPopoverOpen] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(0.0625);
  const [progress, setProgress] = useState(() =>
    getRangeProgress(
      initialState.startDate,
      initialState.endDate,
      dateKeyToObservationTime(initialState.activeDate, STANDARD_TIMEZONE).getTime(),
      STANDARD_TIMEZONE,
    ),
  );
  const frameRef = useRef<number | null>(null);
  const animationStartedAtRef = useRef<number | null>(null);
  const animationStartProgressRef = useRef<number>(0);
  const moonCanvasRef = useRef<HTMLDivElement | null>(null);
  const { data, error } = useMoonPhase(currentTimeMs, STANDARD_TIMEZONE);
  const compactLanguageOptions = useMemo(
    () =>
      languageOptions.map((option) => ({
        ...option,
        shortLabel:
          option.value === 'zh-CN'
            ? 'ZH'
            : option.value.toUpperCase(),
      })),
    [languageOptions],
  );
  const currentLanguageLabel =
    compactLanguageOptions.find((option) => option.value === locale)?.shortLabel ?? 'EN';

  const getStartObservationTime = () =>
    dateKeyToObservationTime(startDate, STANDARD_TIMEZONE).getTime();

  const resetPlaybackToStart = () => {
    const startTimeMs = getStartObservationTime();
    setIsPlaying(false);
    setHasCompletedPlayback(false);
    setProgress(0);
    setCurrentTimeMs(startTimeMs);
    animationStartProgressRef.current = 0;
    animationStartedAtRef.current = null;
  };

  useEffect(() => {
    const url = new URL(window.location.href);
    const activeDate = formatUtcDateKey(new Date(currentTimeMs));
    url.searchParams.delete('tz');
    url.searchParams.set('start', startDate);
    url.searchParams.set('end', endDate);
    url.searchParams.set('date', activeDate);
    window.history.replaceState({}, '', url);
  }, [currentTimeMs, endDate, startDate]);

  useEffect(() => {
    const handlePopState = () => {
      const next = parseQueryRange(window.location.search);
      const nextTimeMs = dateKeyToObservationTime(next.activeDate, STANDARD_TIMEZONE).getTime();
      setIsPlaying(false);
      setHasCompletedPlayback(false);
      setStartDate(next.startDate);
      setEndDate(next.endDate);
      setCurrentTimeMs(nextTimeMs);
      setProgress(getRangeProgress(next.startDate, next.endDate, nextTimeMs, STANDARD_TIMEZONE));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    setIsFullscreenSupported(
      typeof document !== 'undefined' &&
        typeof document.fullscreenEnabled === 'boolean'
        ? document.fullscreenEnabled
        : typeof document !== 'undefined' &&
            typeof playerRef.current?.requestFullscreen === 'function',
    );

    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === playerRef.current);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    if (!isLanguageMenuOpen) {
      return undefined;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (!languageMenuRef.current?.contains(event.target as Node)) {
        setIsLanguageMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [isLanguageMenuOpen]);

  useEffect(() => {
    if (!isPlaying) {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      return undefined;
    }

    const duration = getAnimationDurationMs(startDate, endDate);
    animationStartedAtRef.current = performance.now();
    animationStartProgressRef.current = hasCompletedPlayback ? 0 : progress;

    if (hasCompletedPlayback) {
      const startTimeMs = getStartObservationTime();
      setProgress(0);
      setCurrentTimeMs(startTimeMs);
      setHasCompletedPlayback(false);
    }

    const tick = (now: number) => {
      const elapsedProgress =
        ((now - (animationStartedAtRef.current ?? now)) * playbackSpeed) / duration;
      const nextProgress = Math.min(
        1,
        animationStartProgressRef.current + elapsedProgress,
      );
      const nextTimeMs = progressToObservationTime(startDate, endDate, nextProgress, STANDARD_TIMEZONE);
      setProgress(nextProgress);
      setCurrentTimeMs(nextTimeMs);

      if (nextProgress < 1) {
        frameRef.current = window.requestAnimationFrame(tick);
        return;
      }

      setIsPlaying(false);
      setHasCompletedPlayback(true);
      animationStartedAtRef.current = null;
    };

    frameRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      animationStartedAtRef.current = null;
    };
  }, [endDate, hasCompletedPlayback, isPlaying, playbackSpeed, startDate]);

  const currentDisplayDate = data?.selectedDate ?? formatUtcDateKey(new Date(currentTimeMs));

  const updateRange = (nextStart: string, nextEnd: string) => {
    const normalized = normalizeDateRange(nextStart, nextEnd);
    const nextTimeMs = dateKeyToObservationTime(normalized.startDate, STANDARD_TIMEZONE).getTime();
    setIsPlaying(false);
    setHasCompletedPlayback(false);
    setStartDate(normalized.startDate);
    setEndDate(normalized.endDate);
    setCurrentTimeMs(nextTimeMs);
    setProgress(0);
  };

  const handleScrub = (value: string) => {
    const nextProgress = Number(value) / 100;
    const nextTimeMs = progressToObservationTime(startDate, endDate, nextProgress, STANDARD_TIMEZONE);
    setIsPlaying(false);
    setHasCompletedPlayback(false);
    setProgress(nextProgress);
    setCurrentTimeMs(nextTimeMs);
  };

  const orbitPopoverSize = Math.max(
    180,
    Math.min(320, Math.round((moonCanvasRef.current?.clientWidth ?? 480) / 2)),
  );

  const toggleFullscreen = async () => {
    if (!isFullscreenSupported) {
      return;
    }

    if (document.fullscreenElement === playerRef.current) {
      await document.exitFullscreen?.();
      return;
    }

    await playerRef.current?.requestFullscreen?.();
  };

  return (
    <main className="app-shell app-shell-player">
      <section
        ref={playerRef}
        className={`moon-player ${isFullscreen ? 'is-fullscreen' : ''}`}
        aria-label={t('app.playerAria')}
      >
        <div className="player-toolbar">
          <div className="toolbar-main">
            <div className="range-controls">
              <div className="period-stack">
                <RangeDatePicker
                  startDate={startDate}
                  endDate={endDate}
                  onChange={updateRange}
                />
                <div className="period-secondary-row">
                  <button
                    type="button"
                    className={`orbit-toggle-button ${isOrbitPopoverOpen ? 'active' : ''}`}
                    aria-expanded={isOrbitPopoverOpen}
                    aria-haspopup="dialog"
                    onClick={() => setIsOrbitPopoverOpen(true)}
                  >
                    {t('button.viewOrbit')}
                  </button>
                  <div ref={languageMenuRef} className="language-menu">
                    <button
                      type="button"
                      className={`language-trigger ${isLanguageMenuOpen ? 'active' : ''}`}
                      aria-expanded={isLanguageMenuOpen}
                      aria-haspopup="listbox"
                      aria-label={t('label.language')}
                      onClick={() => setIsLanguageMenuOpen((open) => !open)}
                    >
                      <span className="language-trigger-label">{currentLanguageLabel}</span>
                      <span className="control-chevron" aria-hidden="true">
                        ▾
                      </span>
                    </button>
                    {isLanguageMenuOpen ? (
                      <div className="language-popover" role="listbox" aria-label={t('label.language')}>
                        {compactLanguageOptions.map((item) => (
                          <button
                            key={item.value}
                            type="button"
                            role="option"
                            aria-selected={item.value === locale}
                            className={`language-option ${item.value === locale ? 'active' : ''}`}
                            onClick={() => {
                              setLocale(item.value);
                              setIsLanguageMenuOpen(false);
                            }}
                          >
                            <span className="language-option-short">{item.shortLabel}</span>
                            <span className="language-option-name">{item.label}</span>
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
                {data ? (
                  <OrbitPopover
                    snapshot={data}
                    observationTimeMs={currentTimeMs}
                    isOpen={isOrbitPopoverOpen}
                    size={orbitPopoverSize}
                    onClose={() => setIsOrbitPopoverOpen(false)}
                  />
                ) : null}
              </div>
              <button
                type="button"
                className={`play-button ${isPlaying ? 'playing' : ''}`}
                aria-label={isPlaying ? t('button.pause') : t('button.play')}
                onClick={() => {
                  if (isPlaying) {
                    setIsPlaying(false);
                    return;
                  }

                  if (hasCompletedPlayback) {
                    const startTimeMs = getStartObservationTime();
                    setProgress(0);
                    setCurrentTimeMs(startTimeMs);
                    setHasCompletedPlayback(false);
                  }

                  setIsPlaying(true);
                }}
              >
                {isPlaying ? '❚❚' : '▶'}
              </button>
              <button
                type="button"
                className="stop-button"
                aria-label={t('button.stop')}
                onClick={resetPlaybackToStart}
              >
                ■
              </button>
              <label className="speed-pill control-panel">
                <span className="date-label">{t('label.speed')}</span>
                <div className="control-value-row">
                  <select
                    aria-label={t('label.speed')}
                    className="speed-select"
                    value={String(playbackSpeed)}
                    onChange={(event) => setPlaybackSpeed(Number(event.target.value))}
                  >
                    {playbackSpeeds.map((item) => (
                      <option key={item.label} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                  <span className="control-chevron" aria-hidden="true">
                    ▾
                  </span>
                </div>
              </label>
            </div>

            <div className="summary-panel" aria-live="polite">
              {error || !data ? (
                <div className="summary-error">{t('error.loadMoonInfo')}</div>
              ) : (
                <>
                  <div className="summary-item">
                    <span className="summary-label">{t('label.illumination')}</span>
                    <strong className="summary-value">
                      {formatIllumination(data.illuminationFraction)}
                    </strong>
                  </div>
                  <div className="summary-item">
                    <span className="summary-label">{t('label.phase')}</span>
                    <strong className="summary-value">{tPhase(data.phaseLabel)}</strong>
                  </div>
                  <div className="summary-item">
                    <span className="summary-label">{t('label.timezone')}</span>
                    <strong className="summary-value">{data.timezone}</strong>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="player-stage">
          {error || !data ? (
            <section className="error-card player-error" aria-live="polite">
              <p>{t('error.loadMoonInfo')}</p>
            </section>
          ) : (
            <>
              <div ref={moonCanvasRef} className="scene-shell">
                <MoonScene lightVector={data.lightVector} />
              </div>
              <div className="timeline-panel">
                <p className="current-date-chip" data-testid="current-date">
                  {formatDisplayDate(currentDisplayDate)} {STANDARD_TIMEZONE}
                </p>
                <div className="timeline-track-wrap">
                  <span className="timeline-end timeline-start">{formatDisplayDate(startDate)}</span>
                  <input
                    aria-label={t('label.playbackProgress')}
                    className="timeline-slider"
                    data-testid="timeline-slider"
                    max="100"
                    min="0"
                    step="0.1"
                    type="range"
                    value={progress * 100}
                    onChange={(event) => handleScrub(event.target.value)}
                  />
                  <span className="timeline-end">{formatDisplayDate(endDate)}</span>
                </div>
              </div>
              <button
                type="button"
                className="fullscreen-button"
                aria-label={isFullscreen ? t('button.exitFullscreen') : t('button.enterFullscreen')}
                disabled={!isFullscreenSupported}
                onClick={() => {
                  void toggleFullscreen();
                }}
              >
                {isFullscreen ? t('button.exitFullscreen') : t('button.enterFullscreen')}
              </button>
            </>
          )}
        </div>
      </section>

      <AttributionFooter />
    </main>
  );
}

function App() {
  return (
    <I18nProvider>
      <AppContent />
    </I18nProvider>
  );
}

export default App;

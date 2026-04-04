import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n/useI18n';
import {
  buildUtcCalendarDays,
  compareDateKeys,
  formatRangeDisplay,
  isSameUtcMonth,
  normalizeDateRange,
  startOfUtcMonth,
  shiftUtcMonth,
} from '../utils/date';

type RangeDatePickerProps = {
  startDate: string;
  endDate: string;
  onChange: (startDate: string, endDate: string) => void;
};

export function RangeDatePicker({
  startDate,
  endDate,
  onChange,
}: RangeDatePickerProps) {
  const { t, weekdays, formatMonthLabel } = useI18n();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(() => startOfUtcMonth(startDate));
  const [draftStart, setDraftStart] = useState(startDate);
  const [draftEnd, setDraftEnd] = useState(endDate);
  const [selectionStep, setSelectionStep] = useState<'start' | 'end'>('start');

  useEffect(() => {
    setDraftStart(startDate);
    setDraftEnd(endDate);
    setVisibleMonth(startOfUtcMonth(startDate));
  }, [endDate, startDate]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
        setDraftStart(startDate);
        setDraftEnd(endDate);
        setSelectionStep('start');
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [endDate, isOpen, startDate]);

  const calendarDays = useMemo(() => buildUtcCalendarDays(visibleMonth), [visibleMonth]);
  const previewRange = useMemo(
    () => normalizeDateRange(draftStart, draftEnd),
    [draftEnd, draftStart],
  );

  const applySelection = (nextStart: string, nextEnd: string) => {
    const normalized = normalizeDateRange(nextStart, nextEnd);
    setDraftStart(normalized.startDate);
    setDraftEnd(normalized.endDate);
    onChange(normalized.startDate, normalized.endDate);
    setIsOpen(false);
    setSelectionStep('start');
  };

  const handleDaySelect = (dateKey: string) => {
    if (selectionStep === 'start') {
      setDraftStart(dateKey);
      setDraftEnd(dateKey);
      setSelectionStep('end');
      return;
    }

    setDraftEnd(dateKey);
    setSelectionStep('start');
  };

  return (
    <div ref={rootRef} className="range-datepicker">
      <button
        type="button"
        className="range-pill range-picker-trigger"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={t('action.openPeriod')}
        onClick={() => {
          setIsOpen((open) => !open);
          setDraftStart(startDate);
          setDraftEnd(endDate);
          setSelectionStep('start');
        }}
      >
        <span className="date-label">{t('label.period')}</span>
        <span className="range-trigger-value">{formatRangeDisplay(startDate, endDate)}</span>
        <span className="control-chevron range-trigger-chevron" aria-hidden="true">
          ▾
        </span>
      </button>

      {isOpen ? (
        <div className="datepicker-popover" role="dialog" aria-label={t('action.periodDialog')}>
          <div className="datepicker-header">
            <button
              type="button"
              className="datepicker-nav"
              aria-label={t('action.previousMonth')}
              onClick={() => setVisibleMonth((current) => shiftUtcMonth(current, -1))}
            >
              ←
            </button>
            <strong>{formatMonthLabel(visibleMonth)}</strong>
            <button
              type="button"
              className="datepicker-nav"
              aria-label={t('action.nextMonth')}
              onClick={() => setVisibleMonth((current) => shiftUtcMonth(current, 1))}
            >
              →
            </button>
          </div>

          <div className="datepicker-status">
            {selectionStep === 'start'
              ? t('status.selectStart')
              : t('status.selectEnd')}
          </div>

          <div className="datepicker-weekdays" aria-hidden="true">
            {weekdays.map((day, index) => (
              <span key={`${day}-${index}`}>{day}</span>
            ))}
          </div>

          <div className="datepicker-grid" role="grid">
            {calendarDays.map((dateKey) => {
              const inRange =
                compareDateKeys(dateKey, previewRange.startDate) >= 0 &&
                compareDateKeys(dateKey, previewRange.endDate) <= 0;
              const isBoundary =
                dateKey === previewRange.startDate || dateKey === previewRange.endDate;
              const isCurrentMonth = isSameUtcMonth(dateKey, visibleMonth);

              return (
                <button
                  key={dateKey}
                  type="button"
                  role="gridcell"
                  aria-label={dateKey}
                  className={[
                    'datepicker-day',
                    inRange ? 'in-range' : '',
                    isBoundary ? 'boundary' : '',
                    isCurrentMonth ? 'current-month' : 'outside-month',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => handleDaySelect(dateKey)}
                >
                  {dateKey.slice(-2)}
                </button>
              );
            })}
          </div>

          <div className="datepicker-footer">
            <button
              type="button"
              className="datepicker-text-button"
              onClick={() => {
                setDraftStart(startDate);
                setDraftEnd(endDate);
                setIsOpen(false);
                setSelectionStep('start');
              }}
            >
              {t('action.cancel')}
            </button>
            <button
              type="button"
              className="datepicker-text-button confirm"
              onClick={() => applySelection(previewRange.startDate, previewRange.endDate)}
            >
              {t('action.apply')}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

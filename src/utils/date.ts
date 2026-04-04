import type { SupportedTimezone } from '../types';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const STANDARD_TIMEZONE: SupportedTimezone = 'GMT';
export const SUPPORTED_TIMEZONES: SupportedTimezone[] = [
  'GMT',
  'UTC',
  'Asia/Seoul',
  'Asia/Tokyo',
  'Europe/London',
  'America/New_York',
  'America/Los_Angeles',
];

export const TIMEZONE_LABELS: Record<SupportedTimezone, string> = {
  GMT: 'GMT',
  UTC: 'UTC',
  'Asia/Seoul': 'Seoul',
  'Asia/Tokyo': 'Tokyo',
  'Europe/London': 'London',
  'America/New_York': 'New York',
  'America/Los_Angeles': 'Los Angeles',
};

export type QueryRangeState = {
  startDate: string;
  endDate: string;
  activeDate: string;
};

export function formatUtcDateKey(date: Date): string {
  const year = date.getUTCFullYear();
  const month = `${date.getUTCMonth() + 1}`.padStart(2, '0');
  const day = `${date.getUTCDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(dateKey: string): string {
  return dateKey.replaceAll('-', '.');
}

export function formatRangeDisplay(startDate: string, endDate: string): string {
  return `${formatDisplayDate(startDate)} ~ ${formatDisplayDate(endDate)}`;
}

export function getTodayDateKeyUtc(): string {
  return formatUtcDateKey(new Date());
}

export function isSupportedTimezone(value: string | null): value is SupportedTimezone {
  if (!value) {
    return false;
  }

  return SUPPORTED_TIMEZONES.includes(value as SupportedTimezone);
}

export function isValidDateKey(value: string): boolean {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }

  const [yearString, monthString, dayString] = value.split('-');
  const year = Number(yearString);
  const month = Number(monthString);
  const day = Number(dayString);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function compareDateKeys(left: string, right: string): number {
  return left.localeCompare(right);
}

export function clampDateKey(dateKey: string, startDate: string, endDate: string): string {
  if (compareDateKeys(dateKey, startDate) < 0) {
    return startDate;
  }
  if (compareDateKeys(dateKey, endDate) > 0) {
    return endDate;
  }
  return dateKey;
}

export function normalizeDateRange(startDate: string, endDate: string): {
  startDate: string;
  endDate: string;
} {
  if (compareDateKeys(startDate, endDate) <= 0) {
    return { startDate, endDate };
  }

  return { startDate: endDate, endDate: startDate };
}

export function parseQueryRange(search: string): QueryRangeState {
  const params = new URLSearchParams(search);
  const fallbackDate = getTodayDateKeyUtc();
  const requestedDate = params.get('date');
  const requestedStart = params.get('start');
  const requestedEnd = params.get('end');

  const unsafeStart = requestedStart && isValidDateKey(requestedStart)
    ? requestedStart
    : requestedDate && isValidDateKey(requestedDate)
      ? requestedDate
      : fallbackDate;
  const unsafeEnd = requestedEnd && isValidDateKey(requestedEnd)
    ? requestedEnd
    : unsafeStart;
  const { startDate, endDate } = normalizeDateRange(unsafeStart, unsafeEnd);
  const unsafeActive = requestedDate && isValidDateKey(requestedDate)
    ? requestedDate
    : startDate;

  return {
    startDate,
    endDate,
    activeDate: clampDateKey(unsafeActive, startDate, endDate),
  };
}

export function dateKeyToUtcNoon(dateKey: string): Date {
  return dateKeyToObservationTime(dateKey, STANDARD_TIMEZONE);
}

export function dateKeyToObservationTime(
  dateKey: string,
  timezone: SupportedTimezone,
): Date {
  const [yearString, monthString, dayString] = dateKey.split('-');
  const year = Number(yearString);
  const month = Number(monthString);
  const day = Number(dayString);

  if (timezone === 'GMT' || timezone === 'UTC') {
    return new Date(Date.UTC(year, month - 1, day, 12, 0, 0, 0));
  }

  const utcGuess = new Date(Date.UTC(year, month - 1, day, 12, 0, 0, 0));
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(utcGuess);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const asUtc = Date.UTC(
    Number(values.year),
    Number(values.month) - 1,
    Number(values.day),
    Number(values.hour),
    Number(values.minute),
    Number(values.second),
    0,
  );
  const offsetMs = asUtc - utcGuess.getTime();

  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0, 0) - offsetMs);
}

export function addDaysUtc(dateKey: string, amount: number): string {
  const date = dateKeyToObservationTime(dateKey, STANDARD_TIMEZONE);
  date.setUTCDate(date.getUTCDate() + amount);
  return formatUtcDateKey(date);
}

export function startOfUtcMonth(dateKey: string): Date {
  const date = dateKeyToUtcNoon(dateKey);
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1, 12, 0, 0, 0));
}

export function shiftUtcMonth(date: Date, amount: number): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + amount, 1, 12, 0, 0, 0));
}

export function formatMonthLabel(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function buildUtcCalendarDays(visibleMonth: Date): string[] {
  const firstDay = new Date(
    Date.UTC(visibleMonth.getUTCFullYear(), visibleMonth.getUTCMonth(), 1, 12, 0, 0, 0),
  );
  const start = new Date(firstDay);
  start.setUTCDate(firstDay.getUTCDate() - firstDay.getUTCDay());

  return Array.from({ length: 42 }, (_, index) => {
    const current = new Date(start);
    current.setUTCDate(start.getUTCDate() + index);
    return formatUtcDateKey(current);
  });
}

export function isSameUtcMonth(dateKey: string, month: Date): boolean {
  const date = dateKeyToUtcNoon(dateKey);
  return (
    date.getUTCFullYear() === month.getUTCFullYear() &&
    date.getUTCMonth() === month.getUTCMonth()
  );
}

export function interpolateDateRange(
  startDate: string,
  endDate: string,
  progress: number,
  timezone: SupportedTimezone = STANDARD_TIMEZONE,
): Date {
  const safeProgress = Math.min(1, Math.max(0, progress));
  const startTime = dateKeyToObservationTime(startDate, timezone).getTime();
  const endTime = dateKeyToObservationTime(endDate, timezone).getTime();
  return new Date(startTime + (endTime - startTime) * safeProgress);
}

export function getRangeProgress(
  startDate: string,
  endDate: string,
  currentTimeMs: number,
  timezone: SupportedTimezone = STANDARD_TIMEZONE,
): number {
  const startTime = dateKeyToObservationTime(startDate, timezone).getTime();
  const endTime = dateKeyToObservationTime(endDate, timezone).getTime();

  if (startTime === endTime) {
    return 1;
  }

  return Math.min(1, Math.max(0, (currentTimeMs - startTime) / (endTime - startTime)));
}

export function progressToObservationTime(
  startDate: string,
  endDate: string,
  progress: number,
  timezone: SupportedTimezone = STANDARD_TIMEZONE,
): number {
  return interpolateDateRange(startDate, endDate, progress, timezone).getTime();
}

export function getAnimationDurationMs(startDate: string, endDate: string): number {
  const startTime = dateKeyToUtcNoon(startDate).getTime();
  const endTime = dateKeyToUtcNoon(endDate).getTime();
  const spanDays = Math.max(1, Math.round((endTime - startTime) / 86400000) + 1);
  return Math.max(4000, Math.min(14000, spanDays * 700));
}

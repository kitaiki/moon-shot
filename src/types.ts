export type MoonPhaseLabel =
  | 'New Moon'
  | 'Waxing Crescent'
  | 'First Quarter'
  | 'Waxing Gibbous'
  | 'Full Moon'
  | 'Waning Gibbous'
  | 'Last Quarter'
  | 'Waning Crescent';

export type MoonPhaseSnapshot = {
  selectedDate: string;
  timezone: string;
  phaseAngle: number;
  illuminationFraction: number;
  phaseLabel: MoonPhaseLabel;
  isWaxing: boolean;
  elongationAngle: number;
  sunDirection2D: { x: number; y: number };
  moonDirection2D: { x: number; y: number };
  lightVector: [number, number, number];
};

export type OrbitSnapshot = {
  observationTimeMs: number;
  earthPosition: { x: number; y: number };
  moonPosition: { x: number; y: number };
};

export type SupportedTimezone =
  | 'GMT'
  | 'UTC'
  | 'Asia/Seoul'
  | 'Asia/Tokyo'
  | 'Europe/London'
  | 'America/New_York'
  | 'America/Los_Angeles';

export type SupportedLocale = 'en' | 'ko' | 'ja' | 'zh-CN';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { MoonPhaseLabel, SupportedLocale } from '../types';
import {
  DEFAULT_LOCALE,
  LOCALE_BUNDLES,
  LOCALE_OPTIONS,
  LOCALE_STORAGE_KEY,
  resolveLocale,
  type MessageKey,
} from './messages';

type I18nShape = {
  locale: SupportedLocale;
  setLocale: (locale: SupportedLocale) => void;
  t: (key: MessageKey) => string;
  tPhase: (label: MoonPhaseLabel) => string;
  weekdays: string[];
  formatMonthLabel: (date: Date) => string;
  languageOptions: Array<{ value: SupportedLocale; label: string }>;
};

const I18nContext = createContext<I18nShape | null>(null);

function getInitialLocale(): SupportedLocale {
  if (typeof window === 'undefined') {
    return DEFAULT_LOCALE;
  }

  const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
  if (stored) {
    return resolveLocale(stored);
  }

  const browserLanguages = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];

  for (const language of browserLanguages) {
    const resolved = resolveLocale(language);
    if (resolved) {
      return resolved;
    }
  }

  return DEFAULT_LOCALE;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<SupportedLocale>(getInitialLocale);

  useEffect(() => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  }, [locale]);

  const value = useMemo<I18nShape>(() => {
    const bundle = LOCALE_BUNDLES[locale];

    return {
      locale,
      setLocale,
      t: (key) => bundle.messages[key],
      tPhase: (label) => bundle.phaseLabels[label],
      weekdays: bundle.weekdays,
      formatMonthLabel: (date) =>
        new Intl.DateTimeFormat(bundle.monthLocale, {
          month: 'long',
          year: 'numeric',
          timeZone: 'UTC',
        }).format(date),
      languageOptions: LOCALE_OPTIONS,
    };
  }, [locale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);

  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }

  return context;
}

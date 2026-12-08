import { useState, useEffect, useCallback } from 'react';
import { Language, isSupportedLanguage } from '@/lib/i18n';

export type Theme = 'light' | 'dark' | 'system';
export type TabType = 'frontline' | 'cc';

interface Settings {
  language: Language;
  theme: Theme;
  timezone: number; // UTC offset in hours
  activeTime: string; // HH:mm active snapshot time
  activeTab: TabType;
}

const STORAGE_KEY = 'ffxiv-pvp-settings';

const defaultSettings: Settings = {
  language: 'zh',
  theme: 'light',
  timezone: 8, // Beijing time
  activeTime: '12:00',
  activeTab: 'frontline',
};

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function detectBrowserLanguage(): Language {
  if (typeof navigator === 'undefined') return 'zh';
  const lang = navigator.language.toLowerCase();
  if (
    lang.startsWith('zh-tw') ||
    lang.startsWith('zh-hk') ||
    lang.startsWith('zh-mo') ||
    lang.includes('hant')
  ) {
    return 'zh-TW';
  }
  if (lang.startsWith('zh')) return 'zh';
  if (lang.startsWith('ja')) return 'ja';
  if (lang.startsWith('de')) return 'de';
  if (lang.startsWith('fr')) return 'fr';
  if (lang.startsWith('en')) return 'en';
  return 'zh';
}

function detectTimezone(): number {
  if (typeof Date === 'undefined') return 8;
  return -new Date().getTimezoneOffset() / 60;
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => {
    if (typeof window === 'undefined') return defaultSettings;
    
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          ...defaultSettings,
          ...parsed,
          language: isSupportedLanguage(parsed.language)
            ? parsed.language
            : defaultSettings.language,
          activeTime: parsed.activeTime || defaultSettings.activeTime,
        };
      }
    } catch {
      // Ignore parse errors
    }
    
    // Auto-detect on first visit
    return {
      ...defaultSettings,
      language: detectBrowserLanguage(),
      timezone: detectTimezone(),
    };
  });

  // 同步主题类名与浏览器 theme-color 元信息
  useEffect(() => {
    const applyTheme = (effectiveTheme: 'light' | 'dark') => {
      document.documentElement.classList.remove('light', 'dark');
      document.documentElement.classList.add(effectiveTheme);
      const themeColorMeta = document.querySelector('meta[name="theme-color"]');
      if (themeColorMeta) {
        themeColorMeta.setAttribute('content', effectiveTheme === 'dark' ? '#0a0a0a' : '#f9f7f4');
      }
    };

    const effectiveTheme = settings.theme === 'system' ? getSystemTheme() : settings.theme;
    applyTheme(effectiveTheme);

    if (settings.theme !== 'system') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      applyTheme(getSystemTheme());
    };

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [settings.theme]);

  // 同步文档语言属性，确保无障碍读屏与 CJK/欧语字形选择准确
  useEffect(() => {
    const langMap: Record<Language, string> = {
      zh: 'zh-CN',
      'zh-TW': 'zh-TW',
      ja: 'ja',
      en: 'en',
      de: 'de',
      fr: 'fr',
    };
    document.documentElement.lang = langMap[settings.language] || 'zh-CN';
  }, [settings.language]);

  // Persist settings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  }, [settings]);

  const updateSettings = useCallback((updates: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, []);

  return {
    ...settings,
    updateSettings,
  };
}

export const TIMEZONE_OPTIONS = [
  { value: -12, label: 'UTC-12:00' },
  { value: -11, label: 'UTC-11:00' },
  { value: -10, label: 'UTC-10:00 (Hawaii)' },
  { value: -9, label: 'UTC-09:00 (Alaska)' },
  { value: -8, label: 'UTC-08:00 (PST)' },
  { value: -7, label: 'UTC-07:00 (MST)' },
  { value: -6, label: 'UTC-06:00 (CST)' },
  { value: -5, label: 'UTC-05:00 (EST)' },
  { value: -4, label: 'UTC-04:00' },
  { value: -3, label: 'UTC-03:00' },
  { value: -2, label: 'UTC-02:00' },
  { value: -1, label: 'UTC-01:00' },
  { value: 0, label: 'UTC+00:00 (GMT)' },
  { value: 1, label: 'UTC+01:00 (CET)' },
  { value: 2, label: 'UTC+02:00' },
  { value: 3, label: 'UTC+03:00 (Moscow)' },
  { value: 4, label: 'UTC+04:00' },
  { value: 5, label: 'UTC+05:00' },
  { value: 5.5, label: 'UTC+05:30 (India)' },
  { value: 6, label: 'UTC+06:00' },
  { value: 7, label: 'UTC+07:00' },
  { value: 8, label: 'UTC+08:00 (Beijing/SGT)' },
  { value: 9, label: 'UTC+09:00 (JST/KST)' },
  { value: 10, label: 'UTC+10:00 (Sydney)' },
  { value: 11, label: 'UTC+11:00' },
  { value: 12, label: 'UTC+12:00 (Auckland)' },
];

export const ACTIVE_TIME_OPTIONS = Array.from({ length: 24 }, (_, i) => {
  const hour = i.toString().padStart(2, '0');
  return `${hour}:00`;
});

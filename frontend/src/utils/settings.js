export const SETTINGS_STORAGE_KEY = 'qasa-willay:settings';
export const SETTINGS_CHANGE_EVENT = 'qasa-settings-change';
const LEGACY_MOTION_KEY = 'qasa_motion_reduced';

export const DEFAULT_SETTINGS = {
  v: 1,
  theme: 'auto',
  hand: 'right',
  reader: {
    enabled: true,
    rate: 'normal',
    size: 'normal',
    highlight: true
  },
  reduceMotion: false
};

const VALID_THEMES = new Set(['auto', 'light', 'dark']);
const VALID_HANDS = new Set(['right', 'left']);
const VALID_RATES = new Set(['slow', 'normal', 'fast']);
const VALID_SIZES = new Set(['normal', 'large', 'xlarge']);

export function isLowMemoryDevice() {
  if (typeof navigator === 'undefined') return false;
  return typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2;
}

export function getSystemDarkTheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function normalizeSettings(raw) {
  const input = raw && typeof raw === 'object' ? raw : {};
  const readerRaw = input.reader && typeof input.reader === 'object' ? input.reader : {};

  let reduceMotion = Boolean(input.reduceMotion);
  if (input.reduceMotion === undefined) {
    try {
      reduceMotion = localStorage.getItem(LEGACY_MOTION_KEY) === 'true';
    } catch {
      reduceMotion = false;
    }
  }

  return {
    v: 1,
    theme: VALID_THEMES.has(input.theme) ? input.theme : DEFAULT_SETTINGS.theme,
    hand: VALID_HANDS.has(input.hand) ? input.hand : DEFAULT_SETTINGS.hand,
    reader: {
      enabled:
        typeof readerRaw.enabled === 'boolean'
          ? readerRaw.enabled
          : DEFAULT_SETTINGS.reader.enabled,
      rate: VALID_RATES.has(readerRaw.rate)
        ? readerRaw.rate
        : DEFAULT_SETTINGS.reader.rate,
      size: VALID_SIZES.has(readerRaw.size)
        ? readerRaw.size
        : DEFAULT_SETTINGS.reader.size,
      highlight:
        typeof readerRaw.highlight === 'boolean'
          ? readerRaw.highlight
          : DEFAULT_SETTINGS.reader.highlight
    },
    reduceMotion
  };
}

export function loadStoredSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return normalizeSettings(null);
    return normalizeSettings(JSON.parse(raw));
  } catch {
    return {
      ...DEFAULT_SETTINGS,
      reader: { ...DEFAULT_SETTINGS.reader }
    };
  }
}

export function saveStoredSettings(settings) {
  const normalized = normalizeSettings(settings);
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
    localStorage.setItem(LEGACY_MOTION_KEY, String(normalized.reduceMotion));
  } catch {
    // Modo privado o almacenamiento no disponible: continuar en memoria
  }
  return normalized;
}

export function resolveThemeValue(themeSetting, systemDark = getSystemDarkTheme()) {
  if (themeSetting === 'dark') return 'dark';
  if (themeSetting === 'light') return 'light';
  return systemDark ? 'dark' : 'light';
}

export function applySettingsToDocument(settings, systemDark = getSystemDarkTheme()) {
  if (typeof document === 'undefined') return 'light';
  const normalized = normalizeSettings(settings);
  const resolvedTheme = resolveThemeValue(normalized.theme, systemDark);
  const root = document.documentElement;

  root.setAttribute('data-theme', resolvedTheme);
  root.setAttribute('data-hand', normalized.hand);
  root.setAttribute('data-reader-size', normalized.reader.size);
  root.style.colorScheme = resolvedTheme;

  const shouldReduceMotion = Boolean(normalized.reduceMotion) || isLowMemoryDevice();
  root.classList.toggle('motion-reduced', shouldReduceMotion);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', resolvedTheme === 'dark' ? '#17130F' : '#1D4E7A');
  }

  return resolvedTheme;
}

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { SettingsContext } from './settingsContextObj';
import {
  DEFAULT_SETTINGS,
  SETTINGS_STORAGE_KEY,
  SETTINGS_CHANGE_EVENT,
  loadStoredSettings,
  saveStoredSettings,
  getSystemDarkTheme,
  resolveThemeValue,
  applySettingsToDocument,
  normalizeSettings
} from '../utils/settings';

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => loadStoredSettings());
  const [systemDark, setSystemDark] = useState(() => getSystemDarkTheme());

  const resolvedTheme = useMemo(
    () => resolveThemeValue(settings.theme, systemDark),
    [settings.theme, systemDark]
  );

  // Sincroniza atributos en <html> y theme-color ante cambios de ajustes o tema del SO
  useEffect(() => {
    applySettingsToDocument(settings, systemDark);
  }, [settings, systemDark]);

  // Escucha prefers-color-scheme y cambios externos de almacenamiento / eventos
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    const handleMediaChange = (e) => setSystemDark(e.matches);
    mq?.addEventListener('change', handleMediaChange);

    const handleStorage = (e) => {
      if (e.key === SETTINGS_STORAGE_KEY) {
        setSettings(loadStoredSettings());
      }
    };
    const handleCustomSync = () => {
      setSettings(loadStoredSettings());
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener(SETTINGS_CHANGE_EVENT, handleCustomSync);

    return () => {
      mq?.removeEventListener('change', handleMediaChange);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(SETTINGS_CHANGE_EVENT, handleCustomSync);
    };
  }, []);

  const updateSettings = useCallback((updater) => {
    setSettings((prev) => {
      const nextRaw = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      const saved = saveStoredSettings(nextRaw);
      applySettingsToDocument(saved, getSystemDarkTheme());
      window.dispatchEvent(new Event('qasa-motion-preference-change'));
      return saved;
    });
  }, []);

  const updateReader = useCallback(
    (patch) => {
      updateSettings((prev) => ({
        ...prev,
        reader: {
          ...prev.reader,
          ...(typeof patch === 'function' ? patch(prev.reader) : patch)
        }
      }));
    },
    [updateSettings]
  );

  const resetSettings = useCallback(() => {
    const clean = saveStoredSettings(normalizeSettings({ ...DEFAULT_SETTINGS, reduceMotion: false }));
    applySettingsToDocument(clean, getSystemDarkTheme());
    setSettings(clean);
    window.dispatchEvent(new Event('qasa-motion-preference-change'));
  }, []);

  const value = useMemo(
    () => ({
      settings,
      resolvedTheme,
      systemDark,
      updateSettings,
      updateReader,
      resetSettings
    }),
    [settings, resolvedTheme, systemDark, updateSettings, updateReader, resetSettings]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

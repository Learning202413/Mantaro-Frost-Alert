import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { PwaContext } from './pwaContextObj';

function detectInstalledApp() {
  if (typeof window === 'undefined') return false;
  const standaloneMatch =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone)').matches;
  const iosStandalone = window.navigator?.standalone === true;
  const twaReferrer =
    typeof document !== 'undefined' &&
    typeof document.referrer === 'string' &&
    document.referrer.startsWith('android-app://');
  return Boolean(standaloneMatch || iosStandalone || twaReferrer);
}

export function PwaProvider({ children }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalledApp, setIsInstalledApp] = useState(() => detectInstalledApp());

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker
  } = useRegisterSW();

  useEffect(() => {
    const mediaQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(display-mode: standalone)')
        : null;

    const handleDisplayChange = () => {
      setIsInstalledApp(detectInstalledApp());
    };

    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalledApp(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    mediaQuery?.addEventListener?.('change', handleDisplayChange);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      mediaQuery?.removeEventListener?.('change', handleDisplayChange);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return { outcome: 'unavailable' };
    try {
      await deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult?.outcome === 'accepted') {
        setDeferredPrompt(null);
      }
      return choiceResult || { outcome: 'dismissed' };
    } catch {
      return { outcome: 'dismissed' };
    }
  }, [deferredPrompt]);

  const applyAppUpdate = useCallback(() => {
    updateServiceWorker(true);
  }, [updateServiceWorker]);

  const dismissUpdateBanner = useCallback(() => {
    setNeedRefresh(false);
  }, [setNeedRefresh]);

  const value = useMemo(
    () => ({
      isInstalledApp,
      canInstallPrompt: Boolean(deferredPrompt),
      promptInstall,
      needRefresh,
      applyAppUpdate,
      dismissUpdateBanner
    }),
    [
      isInstalledApp,
      deferredPrompt,
      promptInstall,
      needRefresh,
      applyAppUpdate,
      dismissUpdateBanner
    ]
  );

  return <PwaContext.Provider value={value}>{children}</PwaContext.Provider>;
}

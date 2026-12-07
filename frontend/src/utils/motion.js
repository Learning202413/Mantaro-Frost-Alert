import { useState, useEffect, useCallback, useRef } from 'react';
import {
  SETTINGS_CHANGE_EVENT,
  isLowMemoryDevice as isLowMemDevice,
  loadStoredSettings,
  saveStoredSettings,
  applySettingsToDocument
} from './settings';

const MOTION_STORAGE_KEY = 'qasa_motion_reduced';
const MOTION_CHANGE_EVENT = 'qasa-motion-preference-change';

function getOsReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isLowMemoryDevice() {
  return isLowMemDevice();
}

export function getStoredMotionPreference() {
  try {
    const raw = localStorage.getItem('qasa-willay:settings');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed.reduceMotion === 'boolean') return parsed.reduceMotion;
    }
    return localStorage.getItem(MOTION_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function syncMotionReducedClass(userReduced) {
  if (typeof document === 'undefined') return;
  const shouldReduce = Boolean(userReduced) || isLowMemDevice();
  document.documentElement.classList.toggle('motion-reduced', shouldReduce);
}

/**
 * Inicializa los atributos de tema/mano/lector y la clase motion-reduced antes del primer render.
 */
export function initMotionPreference() {
  const settings = loadStoredSettings();
  applySettingsToDocument(settings);
  return settings.reduceMotion || isLowMemDevice() || getOsReducedMotion();
}

/**
 * Hook compartido para consultar y controlar el movimiento reducido (interruptor + SO + modo lite).
 */
export function useMotionSettings() {
  const [userReducedMotion, setUserReducedState] = useState(() => getStoredMotionPreference());
  const [osReducedMotion, setOsReducedMotion] = useState(() => getOsReducedMotion());
  const isLiteDevice = isLowMemDevice();

  useEffect(() => {
    syncMotionReducedClass(userReducedMotion);
  }, [userReducedMotion]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMqChange = (e) => setOsReducedMotion(e.matches);
    mq.addEventListener('change', onMqChange);

    const onSyncEvent = () => {
      setUserReducedState(getStoredMotionPreference());
    };
    window.addEventListener(MOTION_CHANGE_EVENT, onSyncEvent);

    return () => {
      mq.removeEventListener('change', onMqChange);
      window.removeEventListener(MOTION_CHANGE_EVENT, onSyncEvent);
    };
  }, []);

  const setUserReducedMotion = useCallback((nextVal) => {
    const val = Boolean(nextVal);
    const current = loadStoredSettings();
    saveStoredSettings({ ...current, reduceMotion: val });
    syncMotionReducedClass(val);
    setUserReducedState(val);
    window.dispatchEvent(new Event(MOTION_CHANGE_EVENT));
    window.dispatchEvent(new Event(SETTINGS_CHANGE_EVENT));
  }, []);

  // El interruptor "Reducir animaciones" tiene prioridad sobre todo lo demás; además respetamos SO y deviceMemory <= 2
  const reducedMotion = userReducedMotion || osReducedMotion || isLiteDevice;

  return {
    reducedMotion,
    userReducedMotion,
    setUserReducedMotion,
    osReducedMotion,
    isLiteDevice
  };
}

/**
 * Conteo animado de temperatura (0 -> valor final en 600 ms con curva cubic-bezier(.2,.8,.2,1)).
 * Solo corre cuando `enabled` es true y cambia `triggerKey` (primera carga o cambio de zona).
 */
export function useCountUpTemp(targetValue, { enabled = true, triggerKey = '' } = {}) {
  const numericTarget =
    targetValue !== null && targetValue !== undefined && !isNaN(Number(targetValue))
      ? Number(targetValue)
      : null;

  const [state, setState] = useState({ key: null, value: numericTarget });
  const lastAnimatedKeyRef = useRef(null);

  useEffect(() => {
    if (numericTarget === null || !enabled) {
      return undefined;
    }

    const key = `${triggerKey}`;
    if (lastAnimatedKeyRef.current === key) {
      return undefined;
    }
    lastAnimatedKeyRef.current = key;

    const duration = 600;
    const startTime = performance.now();
    let rafId = null;
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

    const tick = (now) => {
      const elapsed = Math.max(0, now - startTime);
      const progress = Math.min(1, elapsed / duration);
      const eased = easeOutCubic(progress);
      setState({ key, value: numericTarget * eased });

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setState({ key, value: numericTarget });
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [numericTarget, enabled, triggerKey]);

  if (numericTarget === null || !enabled) return numericTarget;
  return state.key === `${triggerKey}` ? state.value : numericTarget;
}

/**
 * Detecta visibilidad en viewport para animar en cascada solo tarjetas visibles (máx N tarjetas).
 */
export function useVisibleReveal(ref, { enabled = true } = {}) {
  const [visible, setVisible] = useState(
    () => !enabled || typeof IntersectionObserver === 'undefined'
  );

  useEffect(() => {
    if (!enabled) return undefined;

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, enabled]);

  return !enabled || visible;
}

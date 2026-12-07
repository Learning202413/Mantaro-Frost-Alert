import { useState, useEffect, useCallback, useRef } from 'react';

const MOTION_STORAGE_KEY = 'qasa_motion_reduced';
const MOTION_CHANGE_EVENT = 'qasa-motion-preference-change';

function getOsReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isLowMemoryDevice() {
  if (typeof navigator === 'undefined') return false;
  return typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2;
}

export function getStoredMotionPreference() {
  try {
    return localStorage.getItem(MOTION_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function syncMotionReducedClass(userReduced) {
  if (typeof document === 'undefined') return;
  const shouldReduce = Boolean(userReduced) || isLowMemoryDevice();
  document.documentElement.classList.toggle('motion-reduced', shouldReduce);
}

/**
 * Inicializa la clase motion-reduced antes del primer render (soporta modo lite deviceMemory <= 2 y preferencia guardada).
 */
export function initMotionPreference() {
  const userPref = getStoredMotionPreference();
  syncMotionReducedClass(userPref);
  return userPref || isLowMemoryDevice() || getOsReducedMotion();
}

/**
 * Hook compartido para consultar y controlar el movimiento reducido (interruptor + SO + modo lite).
 */
export function useMotionSettings() {
  const [userReducedMotion, setUserReducedState] = useState(() => getStoredMotionPreference());
  const [osReducedMotion, setOsReducedMotion] = useState(() => getOsReducedMotion());
  const isLiteDevice = isLowMemoryDevice();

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
    try {
      localStorage.setItem(MOTION_STORAGE_KEY, String(val));
    } catch {
      // Ignorar errores de almacenamiento
    }
    syncMotionReducedClass(val);
    setUserReducedState(val);
    window.dispatchEvent(new Event(MOTION_CHANGE_EVENT));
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

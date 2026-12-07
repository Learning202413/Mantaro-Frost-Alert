export type SpeechRateOption = 'slow' | 'normal' | 'fast';

export interface SpeakOptions {
  rate?: SpeechRateOption;
  startIndex?: number;
  onSentenceStart?: (index: number) => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

export interface SpeechService {
  isSupported(): boolean;
  getSpanishVoice(): Promise<SpeechSynthesisVoice | null>;
  speak(frases: string[], options?: SpeakOptions): Promise<void>;
  pause(): void;
  resume(): void;
  stop(): void;
}

const RATE_MAP: Record<SpeechRateOption, number> = {
  slow: 0.8,
  normal: 1.0,
  fast: 1.2
};

const VOICE_PRIORITY = ['es-pe', 'es-419', 'es-mx', 'es-us', 'es-es'];
const CANCEL_SETTLE_MS = 60;
const UTTERANCE_GAP_MS = 60;
const WATCHDOG_INTERVAL_MS = 350;
const KEEPALIVE_INTERVAL_MS = 9000;

function isAndroidDevice(): boolean {
  return typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent || '');
}

function pickBestSpanishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;

  const normalized = voices.map((voice) => ({
    voice,
    lang: String(voice.lang || '').replace('_', '-').toLowerCase()
  }));

  for (const preferred of VOICE_PRIORITY) {
    const exact = normalized.find((v) => v.lang === preferred);
    if (exact) return exact.voice;
    const prefix = normalized.find((v) => v.lang.startsWith(`${preferred}-`));
    if (prefix) return prefix.voice;
  }

  const anyEs = normalized.find((v) => v.lang === 'es' || v.lang.startsWith('es-'));
  return anyEs ? anyEs.voice : null;
}

function loadVoicesAsync(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return Promise.resolve([]);
  }

  const synth = window.speechSynthesis;
  const initial = synth.getVoices();
  if (initial && initial.length > 0) {
    return Promise.resolve(initial);
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (list: SpeechSynthesisVoice[]) => {
      if (settled) return;
      settled = true;
      synth.removeEventListener?.('voiceschanged', onVoicesChanged);
      resolve(list);
    };

    const onVoicesChanged = () => {
      const updated = synth.getVoices();
      if (updated && updated.length > 0) {
        finish(updated);
      }
    };

    synth.addEventListener?.('voiceschanged', onVoicesChanged);
    setTimeout(() => {
      finish(synth.getVoices() || []);
    }, 1200);
  });
}

interface ActiveSession {
  token: number;
  list: string[];
  voice: SpeechSynthesisVoice;
  numericRate: number;
  currentIndex: number;
  isPaused: boolean;
  options: SpeakOptions;
}

let playbackToken = 0;
let activeSession: ActiveSession | null = null;
let gapTimerId: ReturnType<typeof setTimeout> | null = null;
let watchdogTimerId: ReturnType<typeof setInterval> | null = null;
let keepAliveTimerId: ReturnType<typeof setInterval> | null = null;
const retainedUtterances = new Set<SpeechSynthesisUtterance>();

function clearRuntimeTimers() {
  if (gapTimerId !== null) {
    clearTimeout(gapTimerId);
    gapTimerId = null;
  }
  if (watchdogTimerId !== null) {
    clearInterval(watchdogTimerId);
    watchdogTimerId = null;
  }
  if (keepAliveTimerId !== null) {
    clearInterval(keepAliveTimerId);
    keepAliveTimerId = null;
  }
}

function createWebSpeechService(): SpeechService {
  const isSupported = () =>
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const getSpanishVoice = async () => {
    if (!isSupported()) return null;
    const voices = await loadVoicesAsync();
    return pickBestSpanishVoice(voices);
  };

  const stop = () => {
    playbackToken += 1;
    activeSession = null;
    clearRuntimeTimers();
    retainedUtterances.clear();
    if (isSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignorar fallos al cancelar síntesis en navegadores restringidos
      }
    }
  };

  const scheduleNextUtterance = (
    session: ActiveSession,
    nextIndex: number,
    delayMs: number
  ) => {
    if (gapTimerId !== null) {
      clearTimeout(gapTimerId);
    }
    gapTimerId = setTimeout(() => {
      gapTimerId = null;
      if (session.token !== playbackToken || session.isPaused) return;
      speakSessionIndex(session, nextIndex);
    }, delayMs);
  };

  const speakSessionIndex = (session: ActiveSession, index: number, hasRetried = false) => {
    if (session.token !== playbackToken || session.isPaused) return;
    if (index >= session.list.length) {
      clearRuntimeTimers();
      retainedUtterances.clear();
      activeSession = null;
      session.options.onEnd?.();
      return;
    }

    session.currentIndex = index;
    clearRuntimeTimers();

    const text = session.list[index];
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = session.voice;
    utterance.lang = session.voice.lang || 'es-PE';
    utterance.rate = session.numericRate;
    retainedUtterances.add(utterance);

    let finished = false;
    let started = false;
    const startedAt = Date.now();
    // Margen holgado por frase según longitud y velocidad para detectar cuelgues de onend
    const maxExpectedMs = Math.max(5500, (text.length / 7 / session.numericRate) * 1000 + 4500);

    const completeAndAdvance = () => {
      if (finished) return;
      finished = true;
      clearRuntimeTimers();
      retainedUtterances.delete(utterance);
      if (session.token !== playbackToken || session.isPaused) return;
      scheduleNextUtterance(session, index + 1, UTTERANCE_GAP_MS);
    };

    utterance.onstart = () => {
      started = true;
    };

    utterance.onend = () => {
      completeAndAdvance();
    };

    utterance.onerror = (event) => {
      if (finished) return;
      finished = true;
      clearRuntimeTimers();
      retainedUtterances.delete(utterance);
      if (session.token !== playbackToken) return;
      const errCode = event?.error || '';
      if (errCode === 'canceled' || errCode === 'interrupted') {
        return;
      }
      retainedUtterances.clear();
      activeSession = null;
      session.options.onError?.(errCode || 'speech-error');
    };

    session.options.onSentenceStart?.(index);

    // Watchdog: recupera bloqueos cuando Android/Chrome pierde onend o el motor TTS se queda colgado
    watchdogTimerId = setInterval(() => {
      if (finished || session.token !== playbackToken || session.isPaused) return;
      const elapsed = Date.now() - startedAt;
      const synth = window.speechSynthesis;

      // Si el motor ya terminó de hablar pero nunca disparó onend
      if (started && elapsed > 600 && !synth.speaking && !synth.pending) {
        completeAndAdvance();
        return;
      }

      // Si nunca arrancó tras 1.8 s y la cola está vacía, reintentar una vez antes de avanzar
      if (!started && elapsed > 1800 && !synth.speaking && !synth.pending) {
        finished = true;
        clearRuntimeTimers();
        retainedUtterances.delete(utterance);
        if (!hasRetried) {
          try {
            synth.cancel();
          } catch {
            // Ignorar
          }
          gapTimerId = setTimeout(() => {
            gapTimerId = null;
            if (session.token !== playbackToken || session.isPaused) return;
            speakSessionIndex(session, index, true);
          }, CANCEL_SETTLE_MS);
        } else {
          scheduleNextUtterance(session, index + 1, UTTERANCE_GAP_MS);
        }
        return;
      }

      // Tope duro: si el motor se quedó colgado con speaking=true más allá de lo posible
      if (elapsed > maxExpectedMs) {
        try {
          synth.cancel();
        } catch {
          // Ignorar
        }
        completeAndAdvance();
      }
    }, WATCHDOG_INTERVAL_MS);

    // Evita el auto-pausado de ~15 s en motores Chromium de escritorio en frases extensas
    if (!isAndroidDevice()) {
      keepAliveTimerId = setInterval(() => {
        if (finished || session.token !== playbackToken || session.isPaused) return;
        const synth = window.speechSynthesis;
        if (Date.now() - startedAt > 8000 && synth.speaking && !synth.paused) {
          try {
            synth.pause();
            synth.resume();
          } catch {
            // Ignorar
          }
        }
      }, KEEPALIVE_INTERVAL_MS);
    }

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      if (!finished) {
        finished = true;
        clearRuntimeTimers();
        retainedUtterances.delete(utterance);
        if (session.token !== playbackToken) return;
        retainedUtterances.clear();
        activeSession = null;
        session.options.onError?.('speech-error');
      }
    }
  };

  const pause = () => {
    if (!isSupported() || !activeSession) return;
    activeSession.isPaused = true;
    clearRuntimeTimers();
    retainedUtterances.clear();
    try {
      // Cancelar de forma explícita evita el congelamiento conocido de speechSynthesis.pause() en Android/Chrome
      window.speechSynthesis.cancel();
    } catch {
      // Ignorar
    }
  };

  const resume = () => {
    if (!isSupported() || !activeSession) return;
    const session = activeSession;
    session.isPaused = false;
    scheduleNextUtterance(session, session.currentIndex, CANCEL_SETTLE_MS);
  };

  const speak = async (frases: string[], options: SpeakOptions = {}) => {
    if (!isSupported()) {
      options.onError?.('unsupported');
      return;
    }

    const list = (frases || []).map((f) => String(f || '').trim()).filter(Boolean);
    if (list.length === 0) {
      options.onEnd?.();
      return;
    }

    stop();
    const myToken = playbackToken;

    const voice = await getSpanishVoice();
    if (myToken !== playbackToken) return;

    if (!voice) {
      options.onError?.('no-voice');
      return;
    }

    const numericRate = RATE_MAP[options.rate || 'normal'] ?? 1.0;
    const startIdx = Math.max(0, Math.min(options.startIndex ?? 0, list.length - 1));

    const session: ActiveSession = {
      token: myToken,
      list,
      voice,
      numericRate,
      currentIndex: startIdx,
      isPaused: false,
      options
    };
    activeSession = session;

    // Pausa breve tras cancel() para que el servicio TTS nativo en Android limpie su cola antes de speak()
    scheduleNextUtterance(session, startIdx, CANCEL_SETTLE_MS);
  };

  return {
    isSupported,
    getSpanishVoice,
    speak,
    pause,
    resume,
    stop
  };
}

export const speechService: SpeechService = createWebSpeechService();

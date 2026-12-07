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

let playbackToken = 0;
const retainedUtterances = new Set<SpeechSynthesisUtterance>();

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
    retainedUtterances.clear();
    if (isSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignorar fallos al cancelar síntesis en navegadores restringidos
      }
    }
  };

  const pause = () => {
    if (isSupported()) {
      try {
        window.speechSynthesis.pause();
      } catch {
        // Ignorar
      }
    }
  };

  const resume = () => {
    if (isSupported()) {
      try {
        window.speechSynthesis.resume();
      } catch {
        // Ignorar
      }
    }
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

    const speakNext = (index: number) => {
      if (myToken !== playbackToken) return;
      if (index >= list.length) {
        retainedUtterances.clear();
        options.onEnd?.();
        return;
      }

      const text = list[index];
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = voice;
      utterance.lang = voice.lang || 'es-PE';
      utterance.rate = numericRate;
      retainedUtterances.add(utterance);

      options.onSentenceStart?.(index);

      utterance.onend = () => {
        retainedUtterances.delete(utterance);
        if (myToken !== playbackToken) return;
        speakNext(index + 1);
      };

      utterance.onerror = (event) => {
        retainedUtterances.delete(utterance);
        if (myToken !== playbackToken) return;
        const errCode = event?.error || '';
        if (errCode === 'canceled' || errCode === 'interrupted') {
          return;
        }
        retainedUtterances.clear();
        options.onError?.(errCode || 'speech-error');
      };

      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        retainedUtterances.delete(utterance);
        if (myToken !== playbackToken) return;
        retainedUtterances.clear();
        options.onError?.('speech-error');
      }
    };

    speakNext(startIdx);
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

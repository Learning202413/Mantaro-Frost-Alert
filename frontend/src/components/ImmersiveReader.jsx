import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import {
  X,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  VolumeX,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { speechService } from '../services/speech';
import { useSettings } from '../hooks/useSettings';
import { useMotionSettings } from '../utils/motion';

const RATE_OPTIONS = [
  { value: 'slow', label: 'Lenta' },
  { value: 'normal', label: 'Normal' },
  { value: 'fast', label: 'Rápida' }
];

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function ImmersiveReader({ isOpen, onClose, frases = [] }) {
  const location = useLocation();
  const { settings, updateReader } = useSettings();
  const { reducedMotion } = useMotionSettings();

  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [animatingOut, setAnimatingOut] = useState(false);

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    setAnimatingOut(!isOpen);
  }

  const [playState, setPlayState] = useState('idle'); // 'idle' | 'playing' | 'paused'
  const [currentIndex, setCurrentIndex] = useState(0);
  const [voiceStatus, setVoiceStatus] = useState('loading'); // 'loading' | 'ready' | 'no-voice' | 'error'

  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);
  const sentenceRefs = useRef([]);
  const initialPathRef = useRef(location.pathname);

  const totalFrases = frases.length;

  useEffect(() => {
    if (!animatingOut) return undefined;
    const exitMs = reducedMotion ? 100 : 150;
    const timer = setTimeout(() => setAnimatingOut(false), exitMs);
    return () => clearTimeout(timer);
  }, [animatingOut, reducedMotion]);

  const stopAudio = useCallback(() => {
    speechService.stop();
    setPlayState('idle');
    setCurrentIndex(0);
  }, []);

  const handleClose = useCallback(() => {
    stopAudio();
    onClose();
  }, [onClose, stopAudio]);

  // Verifica voces disponibles al abrir sin iniciar lectura automática
  useEffect(() => {
    if (!isOpen) return undefined;
    let cancelled = false;
    initialPathRef.current = location.pathname;

    const checkVoices = async () => {
      if (!speechService.isSupported()) {
        if (!cancelled) setVoiceStatus('no-voice');
        return;
      }
      if (!cancelled) setVoiceStatus('loading');
      const voice = await speechService.getSpanishVoice();
      if (!cancelled) {
        setVoiceStatus(voice ? 'ready' : 'no-voice');
      }
    };

    checkVoices();

    return () => {
      cancelled = true;
      speechService.stop();
    };
  }, [isOpen, location.pathname]);

  // Detiene audio si cambia la ruta mientras está abierto
  useEffect(() => {
    if (!isOpen) return;
    if (location.pathname !== initialPathRef.current) {
      speechService.stop();
      onClose();
    }
  }, [isOpen, location.pathname, onClose]);

  // Foco y teclado (Esc + Tab trap)
  useEffect(() => {
    if (!isOpen) return undefined;

    previousFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const raf = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = [...dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR)].filter(
          (el) => el.offsetParent !== null
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      speechService.stop();
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, handleClose]);

  const startFromIndex = useCallback(
    async (idx, overrideRate) => {
      if (totalFrases === 0) return;
      const safeIndex = Math.max(0, Math.min(idx, totalFrases - 1));
      setCurrentIndex(safeIndex);
      setPlayState('playing');

      await speechService.speak(frases, {
        rate: overrideRate || settings.reader.rate,
        startIndex: safeIndex,
        onSentenceStart: (startedIdx) => {
          setCurrentIndex(startedIdx);
          const el = sentenceRefs.current[startedIdx];
          if (el && typeof el.scrollIntoView === 'function') {
            el.scrollIntoView({
              block: 'nearest',
              behavior: reducedMotion ? 'auto' : 'smooth'
            });
          }
        },
        onEnd: () => {
          setPlayState('idle');
          setCurrentIndex(0);
        },
        onError: (err) => {
          setPlayState('idle');
          setVoiceStatus(err === 'no-voice' || err === 'unsupported' ? 'no-voice' : 'error');
        }
      });
    },
    [frases, totalFrases, settings.reader.rate, reducedMotion]
  );

  const handleTogglePlay = () => {
    if (totalFrases === 0 || voiceStatus === 'no-voice') return;
    if (playState === 'playing') {
      speechService.pause();
      setPlayState('paused');
    } else if (playState === 'paused') {
      speechService.resume();
      setPlayState('playing');
    } else {
      startFromIndex(currentIndex);
    }
  };

  const handlePrev = () => {
    if (totalFrases === 0) return;
    const prevIdx = Math.max(0, currentIndex - 1);
    if (playState === 'playing' || playState === 'paused') {
      startFromIndex(prevIdx);
    } else {
      setCurrentIndex(prevIdx);
    }
  };

  const handleNext = () => {
    if (totalFrases === 0) return;
    const nextIdx = Math.min(totalFrases - 1, currentIndex + 1);
    if (playState === 'playing' || playState === 'paused') {
      startFromIndex(nextIdx);
    } else {
      setCurrentIndex(nextIdx);
    }
  };

  const handleRateChange = (newRate) => {
    updateReader({ rate: newRate });
    if (playState === 'playing' || playState === 'paused') {
      startFromIndex(currentIndex, newRate);
    }
  };

  if (!isOpen && !animatingOut) return null;

  const isExiting = !isOpen && animatingOut;
  const progressPct = totalFrases > 0 ? Math.round(((currentIndex + 1) / totalFrases) * 100) : 0;
  const highlightActive = settings.reader.highlight;

  return createPortal(
    <div
      className={`fixed inset-0 z-[110] flex items-stretch sm:items-center justify-center sm:p-6 bg-backdrop ${
        isExiting ? 'modal-backdrop-exit' : 'modal-backdrop-enter'
      }`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isExiting) {
          handleClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="immersive-reader-title"
        className={`w-full h-[100dvh] sm:h-auto sm:max-h-[calc(100dvh-48px)] sm:w-[min(720px,calc(100%-32px))] flex flex-col overflow-hidden bg-surface border border-line sm:rounded-xl text-left ${
          isExiting ? 'modal-panel-exit' : 'modal-panel-enter'
        }`}
      >
        {/* Encabezado fijo */}
        <header className="flex-none flex items-center justify-between gap-3 px-4 py-3 sm:px-6 border-b border-line bg-surface">
          <h2 id="immersive-reader-title" className="text-card font-bold text-ink">
            Modo lectura
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={handleClose}
            aria-label="Cerrar modo lectura"
            className="min-h-11 min-w-11 px-3 inline-flex items-center justify-center gap-2 rounded-lg text-ink-muted hover:text-ink hover:bg-brand-soft border border-line-strong interactive-press cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
            <span className="text-label font-bold">Cerrar</span>
          </button>
        </header>

        {/* Cuerpo de lectura */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain modal-scroll px-4 py-5 sm:px-8 space-y-5 bg-bg">
          {voiceStatus === 'loading' && totalFrases > 0 && (
            <div className="p-3 rounded-xl bg-surface border border-line flex items-center gap-2 text-label text-ink-muted">
              <Loader2 className="w-4 h-4 text-brand-ink icon-spin shrink-0" aria-hidden="true" />
              <span>Cargando voz en español...</span>
            </div>
          )}

          {voiceStatus === 'no-voice' && (
            <div className="p-4 rounded-xl bg-surface border border-line-strong flex items-start gap-3 text-label text-ink">
              <VolumeX className="w-5 h-5 text-brand-ink shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                Tu celular no tiene una voz en español instalada. Puedes instalarla en los ajustes de texto a voz del celular. Mientras tanto, puedes leer el aviso aquí.
              </p>
            </div>
          )}

          {voiceStatus === 'error' && (
            <div className="p-4 rounded-xl bg-surface border border-line-strong flex items-start gap-3 text-label text-ink">
              <AlertTriangle className="w-5 h-5 text-brand-ink shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                No pudimos reproducir la voz en este momento. Puedes leer el texto completo o tocar Reproducir para intentar otra vez.
              </p>
            </div>
          )}

          {totalFrases === 0 ? (
            <div className="p-6 rounded-xl bg-surface border border-line text-center space-y-2">
              <p className="text-body font-bold text-ink">
                No hay un pronóstico disponible para leer en este momento.
              </p>
              <p className="text-label text-ink-muted">
                Vuelve cuando se haya cargado la información del día para escuchar el aviso completo.
              </p>
            </div>
          ) : (
            <div className="space-y-3 mx-auto max-w-[60ch]">
              {frases.map((frase, idx) => {
                const isSelected = idx === currentIndex;
                const isHighlighted = highlightActive && isSelected;
                const sentenceTextClass = highlightActive
                  ? isSelected
                    ? 'bg-brand-soft text-ink border-brand-ink font-bold'
                    : 'bg-transparent text-ink-muted border-transparent hover:bg-surface font-normal'
                  : isSelected
                    ? 'bg-surface text-ink border-line-strong font-bold'
                    : 'bg-transparent text-ink border-transparent hover:bg-surface font-normal';

                return (
                  <button
                    key={`${idx}-${frase.slice(0, 16)}`}
                    ref={(el) => {
                      sentenceRefs.current[idx] = el;
                    }}
                    type="button"
                    aria-current={isHighlighted ? 'true' : undefined}
                    onClick={() => {
                      if (voiceStatus === 'no-voice') {
                        setCurrentIndex(idx);
                      } else {
                        startFromIndex(idx);
                      }
                    }}
                    className={`w-full min-h-11 px-4 py-3 rounded-xl border text-left qw-reader-text transition-colors cursor-pointer block ${sentenceTextClass}`}
                  >
                    {frase}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Barra de controles fija abajo */}
        <footer className="flex-none border-t border-line bg-surface px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:px-6 space-y-3">
          {totalFrases > 0 && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-label text-ink-muted">
                <span>Frase {currentIndex + 1} de {totalFrases}</span>
                <span>{progressPct}%</span>
              </div>
              <div
                className="w-full h-1.5 rounded-full bg-bg border border-line overflow-hidden"
                aria-hidden="true"
              >
                <div
                  className="h-full bg-brand"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row-reverse sm:items-center justify-between gap-3 qw-reader-controls">
            {/* Controles de reproducción (>= 56 px de alto) */}
            <div className="flex items-center gap-2 qw-action-group">
              <button
                type="button"
                onClick={handlePrev}
                disabled={totalFrases === 0 || currentIndex === 0}
                aria-label="Frase anterior"
                className="min-h-14 min-w-14 px-3 rounded-xl border border-line-strong bg-surface text-ink hover:bg-brand-soft disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center interactive-press cursor-pointer"
              >
                <SkipBack className="w-5 h-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleTogglePlay}
                disabled={totalFrases === 0 || voiceStatus === 'no-voice'}
                aria-label={playState === 'playing' ? 'Pausar lectura' : 'Reproducir lectura'}
                className="min-h-14 flex-1 sm:flex-initial sm:min-w-44 px-6 rounded-xl border border-brand bg-brand hover:bg-brand-hover text-on-brand font-bold text-body disabled:bg-bg disabled:text-ink-muted disabled:border-line-strong disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 interactive-press cursor-pointer"
              >
                {playState === 'playing' ? (
                  <>
                    <Pause className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>Pausar</span>
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>{playState === 'paused' ? 'Reanudar' : 'Reproducir'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleNext}
                disabled={totalFrases === 0 || currentIndex >= totalFrases - 1}
                aria-label="Siguiente frase"
                className="min-h-14 min-w-14 px-3 rounded-xl border border-line-strong bg-surface text-ink hover:bg-brand-soft disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center interactive-press cursor-pointer"
              >
                <SkipForward className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Selector de velocidad */}
            <div
              role="radiogroup"
              aria-label="Velocidad de la voz"
              className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-bg border border-line-strong"
            >
              {RATE_OPTIONS.map((opt) => {
                const active = settings.reader.rate === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleRateChange(opt.value)}
                    className={`min-h-12 px-3 rounded-lg text-label font-bold interactive-press cursor-pointer ${
                      active
                        ? 'bg-brand text-on-brand'
                        : 'text-ink hover:bg-brand-soft'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </footer>
      </div>
    </div>,
    document.body
  );
}

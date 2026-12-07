import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useMotionSettings } from '../utils/motion';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function Modal({
  isOpen,
  onClose,
  title,
  footer,
  closeLabel = 'Cerrar',
  children
}) {
  const titleId = useId();
  const dialogRef = useRef(null);
  const bodyRef = useRef(null);
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);
  const { reducedMotion } = useMotionSettings();

  // Mantener montado durante la salida (150 ms o 100 ms reducido) sin refs ni setState en useEffect
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [animatingOut, setAnimatingOut] = useState(false);

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    setAnimatingOut(!isOpen);
  }

  useEffect(() => {
    if (!animatingOut) return undefined;
    const exitMs = reducedMotion ? 100 : 150;
    const timer = setTimeout(() => {
      setAnimatingOut(false);
    }, exitMs);
    return () => clearTimeout(timer);
  }, [animatingOut, reducedMotion]);

  useEffect(() => {
    if (!isOpen) return undefined;

    previousFocusRef.current = document.activeElement;
    const prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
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
        return;
      }

      // Permitir scroll por teclado en el cuerpo del modal aunque el foco esté en encabezado o pie
      const bodyEl = bodyRef.current;
      const tag = e.target?.tagName;
      if (
        bodyEl &&
        bodyEl.scrollHeight > bodyEl.clientHeight &&
        tag !== 'INPUT' &&
        tag !== 'TEXTAREA' &&
        tag !== 'SELECT'
      ) {
        const step = 48;
        const pageStep = Math.max(120, Math.round(bodyEl.clientHeight * 0.85));
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          bodyEl.scrollBy({ top: step });
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          bodyEl.scrollBy({ top: -step });
        } else if (e.key === 'PageDown') {
          e.preventDefault();
          bodyEl.scrollBy({ top: pageStep });
        } else if (e.key === 'PageUp') {
          e.preventDefault();
          bodyEl.scrollBy({ top: -pageStep });
        } else if (e.key === 'Home') {
          e.preventDefault();
          bodyEl.scrollTo({ top: 0 });
        } else if (e.key === 'End') {
          e.preventDefault();
          bodyEl.scrollTo({ top: bodyEl.scrollHeight });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen && !animatingOut) return null;

  const isExiting = !isOpen && animatingOut;

  return createPortal(
    <div
      className={`fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4 lg:p-6 bg-backdrop ${
        isExiting ? 'modal-backdrop-exit' : 'modal-backdrop-enter'
      }`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isExiting) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`w-full max-h-[92dvh] sm:w-[min(640px,calc(100%-32px))] lg:w-[min(920px,calc(100%-48px))] sm:max-h-[calc(100dvh-48px)] flex flex-col overflow-hidden bg-surface border border-line border-b-0 sm:border-b rounded-t-2xl sm:rounded-xl text-left ${
          isExiting ? 'modal-panel-exit' : 'modal-panel-enter'
        }`}
      >
        {/* Encabezado fijo (siempre visible) */}
        <header className="flex-none flex items-center justify-between gap-3 px-4 py-3 sm:px-6 border-b border-line bg-surface">
          <h2 id={titleId} className="text-card font-bold text-ink">
            {title}
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="min-h-11 min-w-11 flex items-center justify-center rounded-lg text-ink-muted hover:text-ink hover:bg-brand-soft interactive-press cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>

        {/* Cuerpo desplazable único */}
        <div
          ref={bodyRef}
          tabIndex={0}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain modal-scroll px-4 py-4 sm:px-6"
        >
          {children}
        </div>

        {/* Pie fijo (siempre visible) */}
        {footer && (
          <footer className="flex-none px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:px-6 sm:py-3 border-t border-line bg-surface">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body
  );
}

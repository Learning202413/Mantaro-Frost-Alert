import { useEffect, useRef, useState } from 'react';
import { useMotionSettings } from '@/utils/motion';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Mantiene un diálogo montado brevemente durante su animación de salida (150 ms o 100 ms reducido).
 */
export function useAnimatedPresence(isOpen) {
  const { reducedMotion } = useMotionSettings();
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

  return {
    shouldRender: isOpen || animatingOut,
    isExiting: !isOpen && animatingOut,
    reducedMotion
  };
}

/**
 * Gestiona scroll-lock en body, foco inicial/restauración, Escape y Tab-trap dentro de un diálogo modal.
 */
export function useDialogFocus({
  isOpen,
  dialogRef,
  closeBtnRef,
  scrollContainerRef,
  onClose,
  onCleanup
}) {
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    previousFocusRef.current = document.activeElement;
    const prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const raf = requestAnimationFrame(() => {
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

      const bodyEl = scrollContainerRef?.current;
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
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      onCleanup?.();
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, dialogRef, closeBtnRef, scrollContainerRef, onClose, onCleanup]);
}

import React, { useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useAnimatedPresence, useDialogFocus } from '@/hooks/useDialogLifecycle';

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
  const { shouldRender, isExiting } = useAnimatedPresence(isOpen);

  useDialogFocus({
    isOpen,
    dialogRef,
    closeBtnRef,
    scrollContainerRef: bodyRef,
    onClose
  });

  if (!shouldRender) return null;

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

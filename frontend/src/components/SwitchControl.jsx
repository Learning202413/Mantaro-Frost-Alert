import React from 'react';

/**
 * Interruptor booleano accesible (role="switch") con estado textual "Activado" / "Desactivado".
 */
export default function SwitchControl({ checked, onToggle, labelledBy }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      onClick={onToggle}
      className="min-h-11 px-3 py-2 rounded-lg border border-line-strong bg-bg hover:bg-brand-soft inline-flex items-center justify-between sm:justify-center gap-3 self-start sm:self-auto shrink-0 interactive-press cursor-pointer"
    >
      <span className="text-label font-bold text-ink">
        {checked ? 'Activado' : 'Desactivado'}
      </span>
      <span
        aria-hidden="true"
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${
          checked ? 'bg-brand border-brand' : 'bg-surface border-line-strong'
        }`}
      >
        <span
          style={{ transitionDuration: 'var(--dur-fast)' }}
          className={`inline-block h-4 w-4 rounded-full transition-transform ${
            checked ? 'translate-x-5 bg-on-brand' : 'translate-x-1 bg-ink-muted'
          }`}
        />
      </span>
    </button>
  );
}

import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { TEXTOS } from '../i18n/textos.es';

/**
 * Componente reutilizable "¿Qué significa?"
 * Botón táctil de al menos 44x44 px que despliega una explicación de campo de máximo 2 líneas.
 */
export default function QueSignifica({ term, title, text, showTerm = false, className = '' }) {
  const [open, setOpen] = useState(false);

  const entry = term ? TEXTOS.glosario[term] : null;
  const resolvedTitle = title || entry?.titulo || '';
  const resolvedText = text || entry?.texto || '';

  if (!resolvedText) return null;

  return (
    <div className={`inline-flex flex-col items-start gap-2 ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-label={TEXTOS.glosario.ariaBoton(resolvedTitle)}
        title={TEXTOS.glosario.ariaBoton(resolvedTitle)}
        onClick={() => setOpen((prev) => !prev)}
        className="min-h-11 min-w-11 px-2 py-1 inline-flex items-center justify-center gap-1 rounded-lg text-brand-ink hover:bg-brand-soft interactive-press cursor-pointer"
      >
        <HelpCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span className="text-label font-bold">
          {showTerm ? `${resolvedTitle}: ¿Qué significa?` : '¿Qué significa?'}
        </span>
      </button>

      <div className={`accordion-panel w-full ${open ? 'is-open' : ''}`}>
        <div className="accordion-inner">
          <div
            role="note"
            className="p-3 rounded-lg bg-brand-soft border border-line text-label text-ink max-w-sm"
          >
            <span className="font-bold text-brand-ink">{resolvedTitle}: </span>
            <span>{resolvedText}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * Contenedor de contenido colapsable animado con grid-template-rows (.accordion-panel).
 */
export function AccordionPanel({ isOpen, className = '', children }) {
  return (
    <div className={`accordion-panel ${isOpen ? 'is-open' : ''} ${className}`.trim()}>
      <div className="accordion-inner">{children}</div>
    </div>
  );
}

/**
 * Ítem completo de acordeón (botón disparador con chevron rotatorio + panel colapsable).
 */
export default function AccordionItem({
  isOpen,
  onToggle,
  trigger,
  triggerClassName = 'w-full min-h-11 flex items-center justify-between gap-2 text-left hover:bg-brand-soft interactive-press cursor-pointer',
  chevronClassName = 'w-4 h-4 text-ink-muted shrink-0',
  panelClassName = '',
  children
}) {
  return (
    <>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className={triggerClassName}
      >
        {trigger}
        <ChevronDown
          className={`${chevronClassName} chevron-rotate ${isOpen ? 'is-open' : ''}`}
          aria-hidden="true"
        />
      </button>
      <AccordionPanel isOpen={isOpen} className={panelClassName}>
        {children}
      </AccordionPanel>
    </>
  );
}

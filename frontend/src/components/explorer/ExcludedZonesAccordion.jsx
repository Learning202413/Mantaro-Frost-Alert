import React, { useState } from 'react';
import AccordionItem from '@/components/Accordion';
import { EXCLUDED_ZONES } from '@/services/weatherService';

export default function ExcludedZonesAccordion() {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-line rounded-xl overflow-hidden bg-bg">
      <AccordionItem
        isOpen={open}
        onToggle={() => setOpen((prev) => !prev)}
        triggerClassName="w-full min-h-11 px-4 py-2 flex items-center justify-between text-left hover:bg-brand-soft interactive-press cursor-pointer"
        chevronClassName="w-4 h-4 text-brand-ink shrink-0"
        trigger={
          <span className="text-label font-bold text-ink">
            Zonas excluidas del dominio de calibración (puna y selva)
          </span>
        }
      >
        <div className="p-4 border-t border-line grid grid-cols-1 sm:grid-cols-2 gap-3 bg-surface">
          {EXCLUDED_ZONES.map((ex) => (
            <div key={ex.id} className="p-3 rounded-lg border border-line bg-bg space-y-1 text-label">
              <div className="flex items-center justify-between gap-2 font-bold text-ink">
                <span>{ex.name}</span>
                <span className="text-brand-ink shrink-0">{ex.altitudeRange}</span>
              </div>
              <p className="text-ink-muted">{ex.reason}</p>
            </div>
          ))}
        </div>
      </AccordionItem>
    </div>
  );
}

import React from 'react';
import { Hand } from 'lucide-react';
import SegmentedControl from '@/components/SegmentedControl';

const HAND_OPTIONS = [
  { value: 'right', label: 'Diestro' },
  { value: 'left', label: 'Zurdo' }
];

export default function HandednessSection({ hand, onChange }) {
  return (
    <section className="rounded-xl border border-line bg-surface p-4 sm:p-6 space-y-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Hand className="w-5 h-5 text-brand-ink shrink-0" aria-hidden="true" />
          <h2 className="text-card font-bold text-ink">Mano dominante</h2>
        </div>
        <p className="text-label text-ink-muted">
          La barra de navegación se mueve al lado contrario
        </p>
      </div>

      <SegmentedControl
        ariaLabel="Mano dominante"
        options={HAND_OPTIONS}
        value={hand}
        columnsClass="grid-cols-2"
        onChange={onChange}
      />

      {/* Mini esquema visual de ubicación de barra y botones */}
      <div
        className="p-3 rounded-xl bg-bg border border-line flex items-center gap-4"
        aria-hidden="true"
      >
        <div className="w-32 h-20 rounded-lg border border-line-strong bg-surface p-1.5 flex gap-1.5 shrink-0">
          {hand === 'left' ? (
            <>
              <div className="flex-1 rounded bg-bg border border-line flex flex-col justify-between p-1">
                <div className="h-2 w-8 rounded bg-brand" />
                <div className="h-2 w-12 rounded bg-brand-soft" />
              </div>
              <div className="w-7 rounded bg-brand-soft border border-brand-ink flex flex-col items-center justify-center gap-1">
                <span className="w-3 h-1 rounded bg-brand" />
                <span className="w-3 h-1 rounded bg-brand" />
                <span className="w-3 h-1 rounded bg-brand" />
              </div>
            </>
          ) : (
            <>
              <div className="w-7 rounded bg-brand-soft border border-brand-ink flex flex-col items-center justify-center gap-1">
                <span className="w-3 h-1 rounded bg-brand" />
                <span className="w-3 h-1 rounded bg-brand" />
                <span className="w-3 h-1 rounded bg-brand" />
              </div>
              <div className="flex-1 rounded bg-bg border border-line flex flex-col justify-between items-end p-1">
                <div className="h-2 w-8 rounded bg-brand" />
                <div className="h-2 w-12 rounded bg-brand-soft" />
              </div>
            </>
          )}
        </div>
        <div className="text-label text-ink-muted space-y-1">
          <div className="font-bold text-ink">
            {hand === 'left' ? 'Modo zurdo activo' : 'Modo diestro activo'}
          </div>
          <p>
            {hand === 'left'
              ? 'Menú lateral a la derecha y botones principales y zoom alineados a la izquierda.'
              : 'Menú lateral a la izquierda y botones principales y zoom en posición estándar.'}
          </p>
        </div>
      </div>
    </section>
  );
}

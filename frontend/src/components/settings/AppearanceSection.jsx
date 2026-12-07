import React from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import SegmentedControl from '@/components/SegmentedControl';

const THEME_OPTIONS = [
  { value: 'light', label: 'Claro', icon: Sun },
  { value: 'dark', label: 'Oscuro', icon: Moon },
  { value: 'auto', label: 'Automático', icon: Monitor }
];

export default function AppearanceSection({ theme, resolvedTheme, onChange }) {
  return (
    <section className="rounded-xl border border-line bg-surface p-4 sm:p-6 space-y-4">
      <div className="space-y-1">
        <h2 className="text-card font-bold text-ink">Apariencia</h2>
        <p className="text-label text-ink-muted">
          Elige tema claro para el campo a pleno sol, oscuro para descansar la vista de noche o automático según tu celular.
        </p>
      </div>

      <SegmentedControl
        ariaLabel="Tema de la aplicación"
        options={THEME_OPTIONS}
        value={theme}
        columnsClass="grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,1.65fr)] sm:grid-cols-3"
        gapClass="gap-1 sm:gap-2"
        buttonClassName="min-h-11 px-2 sm:px-3 py-2 inline-flex items-center justify-center gap-1 sm:gap-2 whitespace-nowrap"
        onChange={onChange}
      />

      <p className="text-label text-ink-muted">
        Vista activa ahora:{' '}
        <strong className="text-ink">
          {resolvedTheme === 'dark' ? 'Tema oscuro' : 'Tema claro'}
        </strong>
      </p>
    </section>
  );
}

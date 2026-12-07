import React from 'react';
import { Volume2, VolumeX, AlertTriangle } from 'lucide-react';
import Button from '@/components/Button';
import SegmentedControl from '@/components/SegmentedControl';
import SwitchControl from '@/components/SwitchControl';

const RATE_OPTIONS = [
  { value: 'slow', label: 'Lenta' },
  { value: 'normal', label: 'Normal' },
  { value: 'fast', label: 'Rápida' }
];

const SIZE_OPTIONS = [
  { value: 'normal', label: 'Normal', sample: '20 px' },
  { value: 'large', label: 'Grande', sample: '28 px' },
  { value: 'xlarge', label: 'Muy grande', sample: '36 px' }
];

function SettingSwitch({ id, label, description, checked, onToggle }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-2">
      <div className="space-y-1">
        <div id={id} className="text-body font-bold text-ink">
          {label}
        </div>
        {description && <p className="text-label text-ink-muted">{description}</p>}
      </div>

      <SwitchControl checked={checked} onToggle={onToggle} labelledBy={id} />
    </div>
  );
}

export default function ReaderSettingsSection({
  reader,
  voiceTestState,
  onUpdateReader,
  onTestVoice
}) {
  return (
    <section className="rounded-xl border border-line bg-surface p-4 sm:p-6 space-y-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Volume2 className="w-5 h-5 text-brand-ink shrink-0" aria-hidden="true" />
          <h2 className="text-card font-bold text-ink">Lector inmersivo</h2>
        </div>
        <p className="text-label text-ink-muted">
          Escucha el aviso de helada en voz alta con letra grande y frase resaltada.
        </p>
      </div>

      <div className="divide-y divide-line">
        <SettingSwitch
          id="setting-reader-enabled"
          label="Mostrar el botón Escuchar"
          description="Muestra el botón para abrir el modo lectura en Hoy y en los detalles del aviso."
          checked={reader.enabled}
          onToggle={() => onUpdateReader({ enabled: !reader.enabled })}
        />

        <div className="py-3 space-y-2">
          <div className="text-body font-bold text-ink">Velocidad de la voz</div>
          <SegmentedControl
            ariaLabel="Velocidad de la voz"
            options={RATE_OPTIONS}
            value={reader.rate}
            onChange={(rate) => onUpdateReader({ rate })}
          />
        </div>

        <div className="py-3 space-y-2">
          <div className="text-body font-bold text-ink">Tamaño del texto en modo lectura</div>
          <SegmentedControl
            ariaLabel="Tamaño del texto en modo lectura"
            options={SIZE_OPTIONS}
            value={reader.size}
            onChange={(size) => onUpdateReader({ size })}
          />
        </div>

        <SettingSwitch
          id="setting-reader-highlight"
          label="Resaltar la frase que se lee"
          description="Destaca la oración actual mientras avanza la lectura en voz alta."
          checked={reader.highlight}
          onToggle={() => onUpdateReader({ highlight: !reader.highlight })}
        />
      </div>

      <div className="pt-2 flex flex-wrap items-center gap-3 qw-action-group">
        <Button
          type="button"
          variant="secondary"
          size="md"
          icon={Volume2}
          onClick={onTestVoice}
        >
          {voiceTestState === 'speaking' ? 'Detener prueba' : 'Probar voz'}
        </Button>
      </div>

      {voiceTestState === 'no-voice' && (
        <div
          role="status"
          className="p-3 rounded-xl bg-bg border border-line-strong flex items-start gap-2 text-label text-ink"
        >
          <VolumeX className="w-4 h-4 text-brand-ink shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            Tu celular no tiene una voz en español instalada. Puedes instalarla en los ajustes de texto a voz del celular. Mientras tanto, puedes leer el aviso aquí.
          </p>
        </div>
      )}

      {voiceTestState === 'error' && (
        <div
          role="status"
          className="p-3 rounded-xl bg-bg border border-line-strong flex items-start gap-2 text-label text-ink"
        >
          <AlertTriangle className="w-4 h-4 text-brand-ink shrink-0 mt-0.5" aria-hidden="true" />
          <p>No se pudo reproducir la prueba de voz en este navegador.</p>
        </div>
      )}
    </section>
  );
}

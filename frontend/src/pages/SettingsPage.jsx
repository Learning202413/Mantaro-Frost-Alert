import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Sun,
  Moon,
  Monitor,
  Hand,
  Volume2,
  RotateCcw,
  Check,
  VolumeX,
  AlertTriangle
} from 'lucide-react';
import PageContainer from '../components/PageContainer';
import Button from '../components/Button';
import StaggerBlock from '../components/StaggerBlock';
import MotionPreferenceToggle from '../components/MotionPreferenceToggle';
import { useSettings } from '../hooks/useSettings';
import { speechService } from '../services/speech';

const THEME_OPTIONS = [
  { value: 'light', label: 'Claro', icon: Sun },
  { value: 'dark', label: 'Oscuro', icon: Moon },
  { value: 'auto', label: 'Automático', icon: Monitor }
];

const HAND_OPTIONS = [
  { value: 'right', label: 'Diestro' },
  { value: 'left', label: 'Zurdo' }
];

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

function SegmentedControl({ ariaLabel, options, value, onChange, columnsClass = 'grid-cols-3' }) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={`grid ${columnsClass} gap-2 p-1 rounded-xl bg-bg border border-line-strong`}
    >
      {options.map((opt) => {
        const active = value === opt.value;
        const IconComp = opt.icon;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={`min-h-11 px-3 py-2 rounded-lg text-label font-bold inline-flex items-center justify-center gap-2 interactive-press cursor-pointer ${
              active
                ? 'bg-brand text-on-brand'
                : 'text-ink hover:bg-brand-soft'
            }`}
          >
            {IconComp && <IconComp className="w-4 h-4 shrink-0" aria-hidden="true" />}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function SettingSwitch({ id, label, description, checked, onToggle }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-2">
      <div className="space-y-1">
        <div id={id} className="text-body font-bold text-ink">
          {label}
        </div>
        {description && <p className="text-label text-ink-muted">{description}</p>}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={id}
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
    </div>
  );
}

export default function SettingsPage() {
  const { settings, resolvedTheme, updateSettings, updateReader, resetSettings } = useSettings();
  const [savedFlag, setSavedFlag] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [voiceTestState, setVoiceTestState] = useState('idle'); // 'idle' | 'speaking' | 'no-voice' | 'error'

  const savedTimerRef = useRef(null);

  const notifySaved = useCallback(() => {
    setSavedFlag(true);
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    savedTimerRef.current = setTimeout(() => {
      setSavedFlag(false);
    }, 1800);
  }, []);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
      speechService.stop();
    };
  }, []);

  const handleTestVoice = async () => {
    if (voiceTestState === 'speaking') {
      speechService.stop();
      setVoiceTestState('idle');
      return;
    }

    setVoiceTestState('speaking');
    await speechService.speak(
      [
        'Aviso de QASA WILLAY. Temperatura mínima esperada: ocho punto nueve grados. Noche tranquila para tus cultivos.'
      ],
      {
        rate: settings.reader.rate,
        onEnd: () => setVoiceTestState('idle'),
        onError: (err) => {
          setVoiceTestState(err === 'no-voice' || err === 'unsupported' ? 'no-voice' : 'error');
        }
      }
    );
  };

  const handleConfirmReset = () => {
    speechService.stop();
    setVoiceTestState('idle');
    resetSettings();
    setConfirmReset(false);
    notifySaved();
  };

  return (
    <PageContainer
      title="Ajustes"
      subtitle="Personaliza QASA WILLAY a tu manera"
      actions={
        <div
          aria-live="polite"
          className={`min-h-11 px-3 py-2 rounded-lg border text-label font-bold inline-flex items-center gap-2 ${
            savedFlag
              ? 'bg-brand-soft border-brand-ink text-brand-ink fade-in-status'
              : 'bg-surface border-line text-ink-muted opacity-0 pointer-events-none'
          }`}
        >
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{savedFlag ? 'Guardado' : ''}</span>
        </div>
      }
    >
      {/* a) Apariencia */}
      <StaggerBlock index={0}>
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
            value={settings.theme}
            onChange={(theme) => {
              updateSettings({ theme });
              notifySaved();
            }}
          />

          <p className="text-label text-ink-muted">
            Vista activa ahora:{' '}
            <strong className="text-ink">
              {resolvedTheme === 'dark' ? 'Tema oscuro' : 'Tema claro'}
            </strong>
          </p>
        </section>
      </StaggerBlock>

      {/* b) Mano dominante */}
      <StaggerBlock index={1}>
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
            value={settings.hand}
            columnsClass="grid-cols-2"
            onChange={(hand) => {
              updateSettings({ hand });
              notifySaved();
            }}
          />

          {/* Mini esquema visual de ubicación de barra y botones */}
          <div
            className="p-3 rounded-xl bg-bg border border-line flex items-center gap-4"
            aria-hidden="true"
          >
            <div className="w-32 h-20 rounded-lg border border-line-strong bg-surface p-1.5 flex gap-1.5 shrink-0">
              {settings.hand === 'left' ? (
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
                {settings.hand === 'left' ? 'Modo zurdo activo' : 'Modo diestro activo'}
              </div>
              <p>
                {settings.hand === 'left'
                  ? 'Menú lateral a la derecha y botones principales y zoom alineados a la izquierda.'
                  : 'Menú lateral a la izquierda y botones principales y zoom en posición estándar.'}
              </p>
            </div>
          </div>
        </section>
      </StaggerBlock>

      {/* c) Lector inmersivo */}
      <StaggerBlock index={2}>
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
              checked={settings.reader.enabled}
              onToggle={() => {
                updateReader({ enabled: !settings.reader.enabled });
                notifySaved();
              }}
            />

            <div className="py-3 space-y-2">
              <div className="text-body font-bold text-ink">Velocidad de la voz</div>
              <SegmentedControl
                ariaLabel="Velocidad de la voz"
                options={RATE_OPTIONS}
                value={settings.reader.rate}
                onChange={(rate) => {
                  updateReader({ rate });
                  notifySaved();
                }}
              />
            </div>

            <div className="py-3 space-y-2">
              <div className="text-body font-bold text-ink">Tamaño del texto en modo lectura</div>
              <SegmentedControl
                ariaLabel="Tamaño del texto en modo lectura"
                options={SIZE_OPTIONS}
                value={settings.reader.size}
                onChange={(size) => {
                  updateReader({ size });
                  notifySaved();
                }}
              />
            </div>

            <SettingSwitch
              id="setting-reader-highlight"
              label="Resaltar la frase que se lee"
              description="Destaca la oración actual mientras avanza la lectura en voz alta."
              checked={settings.reader.highlight}
              onToggle={() => {
                updateReader({ highlight: !settings.reader.highlight });
                notifySaved();
              }}
            />
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3 qw-action-group">
            <Button
              type="button"
              variant="secondary"
              size="md"
              icon={Volume2}
              onClick={handleTestVoice}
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
      </StaggerBlock>

      {/* d) Movimiento */}
      <StaggerBlock index={3}>
        <section className="rounded-xl border border-line bg-surface p-4 sm:p-6 space-y-3">
          <div className="space-y-1">
            <h2 className="text-card font-bold text-ink">Movimiento</h2>
            <p className="text-label text-ink-muted">
              Controla las animaciones de tarjetas, transiciones y desplazamiento en el mapa.
            </p>
          </div>
          <MotionPreferenceToggle embedded onSaved={notifySaved} />
        </section>
      </StaggerBlock>

      {/* e) Restablecer ajustes */}
      <StaggerBlock index={4}>
        <section className="rounded-xl border border-line bg-surface p-4 sm:p-6 space-y-3">
          <div className="space-y-1">
            <h2 className="text-card font-bold text-ink">Restablecer ajustes</h2>
            <p className="text-label text-ink-muted">
              Vuelve el tema a automático, la mano a diestro, el lector a normal y activa animaciones suaves.
            </p>
          </div>

          {confirmReset ? (
            <div className="p-4 rounded-xl bg-brand-soft border border-brand-ink space-y-3">
              <p className="text-body font-bold text-ink">¿Volver a los ajustes originales?</p>
              <div className="flex flex-wrap gap-2 qw-action-group">
                <Button type="button" variant="primary" size="md" onClick={handleConfirmReset}>
                  Sí, restablecer
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancelar
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex qw-action-group">
              <Button
                type="button"
                variant="secondary"
                size="md"
                icon={RotateCcw}
                onClick={() => setConfirmReset(true)}
              >
                Restablecer ajustes
              </Button>
            </div>
          )}
        </section>
      </StaggerBlock>
    </PageContainer>
  );
}

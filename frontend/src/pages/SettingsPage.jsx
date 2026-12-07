import React, { useState, useRef, useEffect, useCallback } from 'react';
import { RotateCcw, Check } from 'lucide-react';
import PageContainer from '@/components/PageContainer';
import Button from '@/components/Button';
import StaggerBlock from '@/components/StaggerBlock';
import MotionPreferenceToggle from '@/components/MotionPreferenceToggle';
import AppearanceSection from '@/components/settings/AppearanceSection';
import HandednessSection from '@/components/settings/HandednessSection';
import ReaderSettingsSection from '@/components/settings/ReaderSettingsSection';
import { useSettings } from '@/hooks/useSettings';
import { speechService } from '@/services/speech';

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
        <AppearanceSection
          theme={settings.theme}
          resolvedTheme={resolvedTheme}
          onChange={(theme) => {
            updateSettings({ theme });
            notifySaved();
          }}
        />
      </StaggerBlock>

      {/* b) Mano dominante */}
      <StaggerBlock index={1}>
        <HandednessSection
          hand={settings.hand}
          onChange={(hand) => {
            updateSettings({ hand });
            notifySaved();
          }}
        />
      </StaggerBlock>

      {/* c) Lector inmersivo */}
      <StaggerBlock index={2}>
        <ReaderSettingsSection
          reader={settings.reader}
          voiceTestState={voiceTestState}
          onUpdateReader={(patch) => {
            updateReader(patch);
            notifySaved();
          }}
          onTestVoice={handleTestVoice}
        />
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

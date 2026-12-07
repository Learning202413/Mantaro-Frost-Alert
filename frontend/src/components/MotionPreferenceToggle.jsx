import React from 'react';
import { SlidersHorizontal } from 'lucide-react';
import SwitchControl from '@/components/SwitchControl';
import { useSettings } from '@/hooks/useSettings';
import { useMotionSettings } from '@/utils/motion';

/**
 * Interruptor accesible "Reducir animaciones" conectado al store central de Ajustes.
 */
export default function MotionPreferenceToggle({ onSaved, embedded = false }) {
  const { settings, updateSettings } = useSettings();
  const { osReducedMotion, isLiteDevice } = useMotionSettings();
  const userReducedMotion = settings.reduceMotion;

  const statusNote = userReducedMotion
    ? 'Activado: solo cambios discretos de visibilidad.'
    : isLiteDevice
      ? 'Modo ligero activo automáticamente en este dispositivo.'
      : osReducedMotion
        ? 'Ajuste del dispositivo activo: movimiento reducido.'
        : 'Suaviza la entrada de tarjetas, avisos y el mapa.';

  const handleToggle = () => {
    updateSettings({ reduceMotion: !userReducedMotion });
    onSaved?.();
  };

  return (
    <div
      className={
        embedded
          ? 'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3'
          : 'rounded-xl border border-line bg-surface p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3'
      }
    >
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-brand-soft border border-line text-brand-ink shrink-0">
          <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <div className="text-body font-bold text-ink" id="motion-toggle-label">
            Reducir animaciones
          </div>
          <p className="text-label text-ink-muted">{statusNote}</p>
        </div>
      </div>

      <SwitchControl
        checked={userReducedMotion}
        onToggle={handleToggle}
        labelledBy="motion-toggle-label"
      />
    </div>
  );
}

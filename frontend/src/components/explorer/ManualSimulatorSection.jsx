import React from 'react';
import {
  Clock,
  Sparkles,
  Droplets,
  Sunrise,
  Sun,
  RotateCcw
} from 'lucide-react';
import Button from '@/components/Button';
import InputField from '@/components/InputField';
import FormMessage from '@/components/FormMessage';
import ManualPredictionResult from '@/components/explorer/ManualPredictionResult';
import ExcludedZonesAccordion from '@/components/explorer/ExcludedZonesAccordion';
import { TEXTOS } from '@/i18n/textos.es';
import { formatTemp } from '@/utils/formatters';
import {
  HORA_6_PM,
  HORA_12_AM,
  HORA_7_AM,
  HORA_12_PM,
  formatearRangoHoras
} from '@/utils/formato';

export default function ManualSimulatorSection({
  formData,
  dewPointAnalysis,
  predictLoading,
  predictMessage,
  predictResult,
  onClearMessage,
  onInputChange,
  onSubmit,
  onReset
}) {
  return (
    <section className="bg-surface border border-line rounded-xl p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
        <div>
          <h2 className="text-card font-bold text-ink">
            {TEXTOS.modoTecnico.formTitulo}
          </h2>
          <p className="text-label text-ink-muted">
            {TEXTOS.modoTecnico.formSubtitulo}
          </p>
        </div>
        <span className="text-label font-bold text-brand-ink bg-brand-soft px-3 py-1 rounded-full border border-line">
          TT · HR · PP · FF · DD · Tmin
        </span>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        {/* Etapa 1: Amanecer de hoy */}
        <div className="p-4 rounded-xl border border-line bg-bg space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-line">
            <div className="flex items-center gap-2">
              <Sunrise className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
              <h3 className="text-body font-bold text-ink">
                Etapa 1: Amanecer de hoy ({formatearRangoHoras(HORA_12_AM, HORA_7_AM)})
              </h3>
            </div>
            <span className="text-label text-ink-muted">Calor retenido en suelo</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              id="adv-minTempToday"
              name="minTempToday"
              label="Tmin hoy (amanecer)"
              unit="°C"
              type="number"
              step="0.1"
              min="-20"
              max="35"
              value={formData.minTempToday}
              onChange={onInputChange}
            />
            <InputField
              id="adv-date"
              name="date"
              label="Fecha de hoy (America/Lima)"
              type="date"
              value={formData.date}
              onChange={onInputChange}
            />
          </div>
        </div>

        {/* Etapa 2: Tarde de hoy */}
        <div className="p-4 rounded-xl border border-line bg-bg space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-line">
            <div className="flex items-center gap-2">
              <Sun className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
              <h3 className="text-body font-bold text-ink">
                Etapa 2: Tarde de hoy ({formatearRangoHoras(HORA_12_PM, HORA_6_PM)})
              </h3>
            </div>
            <span className="text-label text-ink-muted">Lluvia y parcela</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              id="adv-rrAfternoon"
              name="rrAfternoon"
              label="RR tarde (lluvia)"
              unit="mm"
              type="number"
              step="0.1"
              min="0"
              max="150"
              value={formData.rrAfternoon}
              onChange={onInputChange}
            />
            <InputField
              id="adv-notes"
              name="notes"
              label="Lugar o parcela monitoreada"
              type="text"
              value={formData.notes}
              onChange={onInputChange}
            />
          </div>
        </div>

        {/* Etapa 3: Corte vespertino 18:00 h */}
        <div className="p-4 rounded-xl border border-brand-ink bg-surface space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-line">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
              <h3 className="text-body font-bold text-brand-ink">
                Etapa 3: Mediciones de las {HORA_6_PM}
              </h3>
            </div>
            <span className="text-label font-bold text-brand-ink">Variables principales</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              id="adv-airTemp18"
              name="airTemp18"
              label="TT 18h (Temperatura del aire)"
              unit="°C"
              type="number"
              step="0.01"
              min="-20"
              max="40"
              required
              value={formData.airTemp18}
              onChange={onInputChange}
            />
            <InputField
              id="adv-relativeHumidity18"
              name="relativeHumidity18"
              label="HR 18h (Humedad relativa)"
              unit="%"
              type="number"
              step="0.1"
              min="0"
              max="100"
              required
              value={formData.relativeHumidity18}
              onChange={onInputChange}
            />
            <InputField
              id="adv-pressure18"
              name="pressure18"
              label="PP 18h (Presión barométrica)"
              unit="hPa"
              type="number"
              step="0.1"
              min="500"
              max="1100"
              value={formData.pressure18}
              onChange={onInputChange}
            />
            <InputField
              id="adv-windSpeed18"
              name="windSpeed18"
              label="FF 18h (Velocidad del viento)"
              unit="m/s"
              type="number"
              step="0.01"
              min="0"
              max="50"
              value={formData.windSpeed18}
              onChange={onInputChange}
            />
            <InputField
              id="adv-windDirection18"
              name="windDirection18"
              label="DD 18h (Dirección del viento)"
              unit="° azimut"
              type="number"
              step="0.1"
              min="0"
              max="360"
              value={formData.windDirection18}
              onChange={onInputChange}
            />
          </div>

          {dewPointAnalysis && (
            <div className={`p-3 rounded-xl border space-y-1 ${dewPointAnalysis.risk.badgeClass}`}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-label font-bold">
                <span className="flex items-center gap-2">
                  <Droplets className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{dewPointAnalysis.label}</span>
                </span>
                <span>
                  Td: {formatTemp(dewPointAnalysis.dewPoint, 1)} · Depresión: {formatTemp(dewPointAnalysis.depression, 1)}
                </span>
              </div>
            </div>
          )}
        </div>

        {predictMessage && (
          <FormMessage
            type={predictMessage.type}
            message={predictMessage.text}
            onClose={onClearMessage}
          />
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={predictLoading}
            icon={Sparkles}
          >
            Ejecutar modelo ML
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="md"
            icon={RotateCcw}
            onClick={onReset}
          >
            Restablecer formulario
          </Button>
        </div>
      </form>

      <ManualPredictionResult predictResult={predictResult} />

      <ExcludedZonesAccordion />
    </section>
  );
}

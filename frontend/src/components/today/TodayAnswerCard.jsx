import React from 'react';
import { Volume2 } from 'lucide-react';
import Button from '@/components/Button';
import StaggerBlock from '@/components/StaggerBlock';
import AnimatedStatusIcon from '@/components/today/AnimatedStatusIcon';
import { TEXTOS } from '@/i18n/textos.es';
import { formatTemp } from '@/utils/formatters';

export default function TodayAnswerCard({
  isDemo,
  period,
  showEarlyEstimate,
  countdownText,
  onHideEarlyEstimate,
  selectedZoneId,
  activeEntry,
  activeResult,
  activeRisk,
  periodSmallLabel,
  dataOriginPill,
  displayedTmin,
  dividerColor,
  readerEnabled,
  isDawnActive,
  onOpenReader
}) {
  return (
    <>
      {!isDemo && period === 'DAYTIME' && showEarlyEstimate && (
        <div className="rounded-xl border border-brand-ink bg-brand-soft px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-label font-bold text-ink">
            {TEXTOS.hoy.etiquetaAdelantada} · {countdownText}
          </span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onHideEarlyEstimate}
          >
            {TEXTOS.hoy.ocultarEstimacionAdelantada}
          </Button>
        </div>
      )}

      {/* Bloque 1: Tarjeta de respuesta en 2 filas + nota secundaria debajo */}
      <StaggerBlock index={0} className="space-y-2">
        <section
          key={`answer-${selectedZoneId}-${activeRisk.code}`}
          className={`rounded-xl border-2 p-4 sm:p-6 space-y-3 sm:space-y-4 ${activeRisk.badgeClass} ${
            activeRisk.code === 'SEVERE' ? 'frost-card-pulse' : ''
          }`}
        >
          {/* Fila superior: icono + etiqueta/riesgo a la izquierda, píldora de origen a la derecha */}
          <div
            className="flex flex-wrap items-start sm:items-center justify-between gap-2 sm:gap-3 pb-3 sm:pb-4 border-b"
            style={{ borderColor: dividerColor }}
          >
            <div className="flex items-center gap-3">
              <AnimatedStatusIcon
                key={`${selectedZoneId}-${activeRisk.code}`}
                riskCode={activeRisk.code}
                FallbackIcon={activeRisk.icon}
              />
              <div>
                <div className="text-label">{periodSmallLabel}</div>
                <h2 className="text-page font-bold">{activeRisk.label}</h2>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeEntry?.isDemo && (
                <span className="px-3 py-1 rounded-full bg-surface text-ink border border-line text-label font-bold">
                  {TEXTOS.hoy.ejemploDemo}
                </span>
              )}
              {!activeEntry?.isDemo && activeEntry?.isEarlyProjection && (
                <span className="px-3 py-1 rounded-full bg-surface text-ink border border-line text-label font-bold">
                  {TEXTOS.hoy.etiquetaAdelantada}
                </span>
              )}
              <span className="px-3 py-1 rounded-full bg-surface text-ink border border-line text-label font-bold">
                {dataOriginPill}
              </span>
            </div>
          </div>

          {/* Fila inferior: 3 celdas (1.2fr 1fr 1fr en >=640px; temperatura arriba y 2 columnas abajo en móvil) */}
          <div className="grid grid-cols-2 sm:grid-cols-[1.2fr_1fr_1fr] items-stretch">
            {/* a) Mínima esperada */}
            <div
              className="col-span-2 sm:col-span-1 pb-2 sm:pb-0 sm:pr-4 border-b sm:border-b-0 sm:border-r flex flex-col justify-between gap-1 sm:gap-2"
              style={{ borderColor: dividerColor }}
            >
              <span className="text-label">{TEXTOS.hoy.minimaEsperadaLabel}</span>
              <div
                className="text-temp font-bold"
                aria-label={formatTemp(activeResult.predictedTminC, 1)}
              >
                {formatTemp(displayedTmin ?? activeResult.predictedTminC, 1)}
              </div>
            </div>

            {/* b) Hora más fría */}
            <div
              className="pt-2 sm:pt-0 pr-3 sm:px-4 border-r flex flex-col justify-between gap-1 sm:gap-2"
              style={{ borderColor: dividerColor }}
            >
              <span className="text-label">{TEXTOS.hoy.horaMasFriaLabel}</span>
              <div className="text-page font-bold">
                {TEXTOS.app.horaMinimaAmanecer}
              </div>
            </div>

            {/* c) Margen típico de error */}
            <div className="pt-2 sm:pt-0 pl-3 sm:pl-4 flex flex-col justify-between gap-1 sm:gap-2">
              <span className="text-label">{TEXTOS.hoy.margenErrorLabel}</span>
              <div className="text-page font-bold">
                {TEXTOS.hoy.margenValorCorto}
              </div>
            </div>
          </div>

          {readerEnabled && (
            <div
              className="pt-3 border-t flex flex-wrap items-center justify-end gap-2 qw-action-group"
              style={{ borderColor: dividerColor }}
            >
              <button
                type="button"
                onClick={onOpenReader}
                className="min-h-12 px-4 py-2 rounded-lg bg-surface hover:bg-brand-soft text-ink border border-line-strong font-bold text-body inline-flex items-center justify-center gap-2 interactive-press hover-lift cursor-pointer"
              >
                <Volume2 className="w-5 h-5 text-brand-ink shrink-0" aria-hidden="true" />
                <span>{TEXTOS.acciones.escuchar}</span>
              </button>
            </div>
          )}
        </section>

        {/* Nota de próximo pronóstico fuera de la tarjeta */}
        {isDawnActive && (
          <p className="text-label text-ink-muted">
            {TEXTOS.hoy.nuevoPronosticoHoy6pm}
          </p>
        )}
      </StaggerBlock>
    </>
  );
}

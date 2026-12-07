import React from 'react';
import { MapPin } from 'lucide-react';
import { RISK_DEFINITIONS } from '@/constants/riskThresholds';
import { TEXTOS } from '@/i18n/textos.es';

const LEGEND_ITEMS = [
  {
    def: RISK_DEFINITIONS.SEVERE,
    mobileLabel: TEXTOS.mapa.heladaCorta,
    desktopLabel: TEXTOS.riesgo.heladaProbable,
    threshold: TEXTOS.riesgo.umbralCorto.SEVERE
  },
  {
    def: RISK_DEFINITIONS.PREVENTIVE,
    mobileLabel: TEXTOS.riesgo.precaucion,
    desktopLabel: TEXTOS.riesgo.precaucion,
    threshold: TEXTOS.riesgo.umbralCorto.PREVENTIVE
  },
  {
    def: RISK_DEFINITIONS.SAFE,
    mobileLabel: TEXTOS.riesgo.sinRiesgo,
    desktopLabel: TEXTOS.riesgo.sinRiesgo,
    threshold: TEXTOS.riesgo.umbralCorto.SAFE
  }
];

export default function MapLegend() {
  return (
    <div className="p-3 sm:p-4 bg-bg border-b border-line space-y-2">
      <div className="flex items-center gap-2">
        <MapPin className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
        <span className="text-label font-bold text-ink">
          {TEXTOS.mapa.leyendaTitulo}
        </span>
      </div>

      {/* Celular (< 640 px): 3 columnas iguales en una sola fila */}
      <div className="grid grid-cols-3 gap-2 sm:hidden text-label">
        {LEGEND_ITEMS.map(({ def, mobileLabel, threshold }) => {
          const ChipIcon = def.icon;
          return (
            <span
              key={def.code}
              className={`flex flex-wrap items-center justify-center gap-1 px-1.5 py-1.5 rounded-lg border font-bold text-center ${def.badgeClass}`}
            >
              <ChipIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {mobileLabel}{' '}
                <span className="whitespace-nowrap">{threshold}</span>
              </span>
            </span>
          );
        })}
      </div>

      {/* Tablet y escritorio (>= 640 px): una sola fila flex sin salto */}
      <div className="hidden sm:flex sm:flex-nowrap sm:items-stretch sm:gap-2 text-label">
        {LEGEND_ITEMS.map(({ def, desktopLabel, threshold }) => {
          const ChipIcon = def.icon;
          return (
            <span
              key={def.code}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border font-bold sm:whitespace-normal xl:whitespace-nowrap flex-[0_1_auto] ${def.badgeClass}`}
            >
              <ChipIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {desktopLabel}{' '}
                <span className="whitespace-nowrap">({threshold})</span>
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

import React from 'react';
import { Thermometer, Droplets, Wind, CloudRain } from 'lucide-react';
import { TEXTOS } from '../i18n/textos.es';
import { translateRiskReasons, getFieldQualifiers } from '../utils/riskReasons';
import {
  formatTemp,
  formatHumidity,
  formatWind,
  formatRain
} from '../utils/formatters';

/**
 * Lista compartida de variables reales del corte vespertino que explican el riesgo.
 * Se reutiliza en la tarjeta "¿Por qué lo decimos?" de Hoy y en "Por qué decimos este riesgo" del modal.
 */
export default function RazonesPronostico({ inputs, includeRain = true }) {
  const qualifiers = getFieldQualifiers(inputs);
  const simpleReasons = translateRiskReasons(inputs);

  const hasRainData =
    includeRain &&
    inputs?.rrAfternoon !== null &&
    inputs?.rrAfternoon !== undefined &&
    !isNaN(Number(inputs.rrAfternoon));

  return (
    <div className="space-y-3">
      <ul className="divide-y divide-line">
        <li className="py-2 sm:py-3 px-1 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-lg bg-brand-soft border border-line text-brand-ink shrink-0">
              <Thermometer className="w-4 h-4" aria-hidden="true" />
            </div>
            <span className="text-body font-normal text-ink">
              Temperatura <span className="whitespace-nowrap">{TEXTOS.app.aLas6CortoPm}</span>
            </span>
          </div>
          <span className="text-body font-bold text-ink shrink-0">
            {formatTemp(inputs?.airTemp18, 1)}
            {qualifiers.temp6pm ? ` (${qualifiers.temp6pm})` : ''}
          </span>
        </li>

        <li className="py-2 sm:py-3 px-1 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-lg bg-brand-soft border border-line text-brand-ink shrink-0">
              <Droplets className="w-4 h-4" aria-hidden="true" />
            </div>
            <span className="text-body font-normal text-ink">
              {TEXTOS.hoy.campoHumedadAire}
            </span>
          </div>
          <span className="text-body font-bold text-ink shrink-0">
            {formatHumidity(inputs?.relativeHumidity18, 0)}
            {qualifiers.humidity ? ` (${qualifiers.humidity})` : ''}
          </span>
        </li>

        <li className="py-2 sm:py-3 px-1 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-lg bg-brand-soft border border-line text-brand-ink shrink-0">
              <Wind className="w-4 h-4" aria-hidden="true" />
            </div>
            <span className="text-body font-normal text-ink">
              {TEXTOS.hoy.campoViento}
            </span>
          </div>
          <span className="text-body font-bold text-ink shrink-0">
            {formatWind(inputs?.windSpeed18, 1)}
            {qualifiers.wind ? ` (${qualifiers.wind})` : ''}
          </span>
        </li>

        {hasRainData && (
          <li className="py-2 sm:py-3 px-1 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 rounded-lg bg-brand-soft border border-line text-brand-ink shrink-0">
                <CloudRain className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="text-body font-normal text-ink">
                {TEXTOS.hoy.campoLluviaTarde}
              </span>
            </div>
            <span className="text-body font-bold text-ink shrink-0">
              {formatRain(inputs.rrAfternoon, 1)}
            </span>
          </li>
        )}
      </ul>

      <p className="text-label text-ink-muted pt-3 border-t border-line">
        {simpleReasons[0]}
      </p>
    </div>
  );
}

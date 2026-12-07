import React from 'react';
import {
  Sparkles,
  Thermometer,
  ThermometerSnowflake,
  Wind,
  Droplets,
  ShieldAlert,
  RefreshCw,
  CloudRain
} from 'lucide-react';
import Button from '@/components/Button';
import QueSignifica from '@/components/QueSignifica';
import StatusBadge from '@/components/StatusBadge';
import { getRecomendacionesPorNivel } from '@/data/recomendaciones';
import { TEXTOS } from '@/i18n/textos.es';
import {
  formatTemp,
  formatHumidity,
  formatWind,
  formatRain,
  formatElevation,
  formatUpdatedAgo
} from '@/utils/formatters';

export default function SelectedStationCard({
  selectedZone,
  selectedWeather,
  selectedRisk,
  selectedDewPoint,
  lastUpdatedAt,
  isInitialLoading,
  onRetry,
  onLoadInPredictor
}) {
  return (
    <div
      key={selectedZone.id}
      className="bg-surface border border-line rounded-xl p-4 space-y-4 text-left panel-crossfade"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-line">
        <div className="space-y-1">
          <h2 className="text-card font-bold text-ink">
            {selectedZone.name.split(' (')[0]}
          </h2>
          <p className="text-label text-ink-muted">
            Provincia de {selectedZone.province} · {TEXTOS.mapa.altura}: {formatElevation(selectedZone.elevation)}
          </p>
        </div>

        <StatusBadge
          risk={selectedRisk}
          showThreshold={false}
          gapClass="gap-2"
          paddingClass="px-3 py-1 text-label"
          className="shrink-0"
        />
      </div>

      <div className="p-3 bg-bg border border-line rounded-xl space-y-1">
        <div className="flex items-center gap-2 text-label font-bold text-ink">
          <ShieldAlert className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
          <span>{TEXTOS.mapa.comoEstaAhora}</span>
        </div>
        <p className="text-label text-ink-muted">
          {selectedRisk.description}
        </p>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-label font-bold text-ink">
            {TEXTOS.mapa.datosDeAhora}
          </span>
          <span className="text-label text-ink-muted">
            {formatUpdatedAgo(lastUpdatedAt)}
          </span>
        </div>

        {isInitialLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 skeleton-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-3 rounded-xl bg-bg border border-line space-y-2">
                <div className="h-4 w-24 bg-brand-soft rounded-lg" />
                <div className="h-6 w-20 bg-brand-soft rounded-lg" />
              </div>
            ))}
          </div>
        ) : !selectedWeather ? (
          <div className="p-4 rounded-xl bg-bg border border-line text-center space-y-2">
            <p className="text-label font-bold text-ink">
              {TEXTOS.mapa.errorCargarZonas}
            </p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              icon={RefreshCw}
              onClick={onRetry}
            >
              {TEXTOS.acciones.reintentar}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-bg border border-line space-y-1">
              <div className="flex items-center gap-2 text-ink-muted text-label">
                <Thermometer className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
                <span>
                  Temperatura <span className="whitespace-nowrap">{TEXTOS.app.aLas6CortoPm}</span>
                </span>
              </div>
              <div className="text-card font-bold text-ink">
                {formatTemp(selectedWeather?.TT_18, 1)}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-bg border border-line space-y-1">
              <div className="flex items-center gap-2 text-ink-muted text-label">
                <Droplets className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
                <span>
                  Humedad <span className="whitespace-nowrap">{TEXTOS.app.aLas6CortoPm}</span>
                </span>
              </div>
              <div className="text-card font-bold text-ink">
                {formatHumidity(selectedWeather?.HR_18, 0)}
              </div>
              <QueSignifica term="humedad" />
            </div>

            <div className="p-3 rounded-xl bg-bg border border-line space-y-1">
              <div className="flex items-center gap-2 text-ink-muted text-label">
                <Wind className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
                <span>{TEXTOS.mapa.viento}</span>
              </div>
              <div className="text-card font-bold text-ink">
                {formatWind(selectedWeather?.FF_18, 1)}
              </div>
              <QueSignifica term="vientoCalmo" />
            </div>

            <div className="p-3 rounded-xl bg-bg border border-line space-y-1">
              <div className="flex items-center gap-2 text-ink-muted text-label">
                <ThermometerSnowflake className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
                <span>{TEXTOS.mapa.minimaHoy}</span>
              </div>
              <div className="text-card font-bold text-ink">
                {formatTemp(selectedWeather?.T_min_today, 1)}
              </div>
              <span className="text-label text-ink-muted">{TEXTOS.mapa.horarioManana}</span>
            </div>

            <div className="p-3 rounded-xl bg-bg border border-line space-y-1 sm:col-span-2">
              <div className="flex items-center gap-2 text-ink-muted text-label">
                <CloudRain className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
                <span>{TEXTOS.mapa.lluviaTarde}</span>
              </div>
              <div className="text-card font-bold text-ink">
                {formatRain(selectedWeather?.RR_afternoon ?? 0, 1)} / {formatRain(selectedWeather?.RR_24h ?? 0, 1)}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-3 rounded-xl bg-brand-soft border border-line space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2 text-label">
          <span className="font-bold text-brand-ink">
            {TEXTOS.mapa.puntoRocio}: {formatTemp(selectedDewPoint.dewPoint, 1)}
          </span>
          <span className="text-ink-muted">
            {TEXTOS.mapa.sequedad}: {formatTemp(selectedDewPoint.depression, 1)}
          </span>
        </div>
        <p className="text-label text-ink">
          {TEXTOS.mapa.condicion}: <strong>{selectedDewPoint.type}</strong>
        </p>
      </div>

      <div className="p-4 rounded-xl bg-brand-soft border border-brand-ink space-y-2">
        <div className="flex items-center gap-2 text-label font-bold text-brand-ink">
          <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{TEXTOS.mapa.queHacerZona}</span>
        </div>
        <ul className="space-y-2 text-label text-ink">
          {getRecomendacionesPorNivel(selectedRisk.code)
            .slice(0, 2)
            .map((rec) => (
              <li key={rec.id} className="space-y-1">
                <div className="font-bold">{rec.texto}</div>
                <div className="text-ink-muted">{TEXTOS.hoy.motivoPrefijo} {rec.motivo}</div>
              </li>
            ))}
        </ul>
        <p className="text-label text-ink-muted">
          {TEXTOS.riesgo.consultaTecnicoAgrario}
        </p>
      </div>

      <div className="space-y-2">
        <Button
          type="button"
          variant="primary"
          size="lg"
          icon={Sparkles}
          onClick={onLoadInPredictor}
          className="w-full"
        >
          {TEXTOS.acciones.verPronosticoManana}
        </Button>
        <p className="text-label text-ink-muted text-center">
          {TEXTOS.mapa.notaBotonPronostico(selectedZone.name.split(' (')[0])}
        </p>
      </div>
    </div>
  );
}

import React from 'react';
import StatusBadge from '@/components/StatusBadge';
import { MANTARO_CORRIDOR_ZONES } from '@/services/weatherService';
import { getRiskFromTemp } from '@/constants/riskThresholds';
import { TEXTOS } from '@/i18n/textos.es';
import { formatTemp, formatElevation } from '@/utils/formatters';

export default function ZoneStationGrid({
  selectedZoneId,
  stationWeather,
  onSelectZone
}) {
  return (
    <div className="p-3 bg-bg border-t border-line grid grid-cols-1 sm:grid-cols-2 gap-3">
      {MANTARO_CORRIDOR_ZONES.map((zone) => {
        const weather = stationWeather[zone.id];
        const risk = getRiskFromTemp(weather?.TT_18);
        const isSelected = selectedZoneId === zone.id;

        return (
          <button
            key={zone.id}
            type="button"
            onClick={() => onSelectZone(zone.id)}
            className={`min-h-11 p-3 rounded-xl border text-left card-interactive hover-lift cursor-pointer space-y-2 ${
              isSelected
                ? 'bg-brand-soft border-brand-ink text-ink'
                : 'bg-surface border-line-strong hover:bg-brand-soft text-ink'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-label font-bold text-ink">
                {zone.name.split(' (')[0]}
              </span>
              <StatusBadge
                risk={risk}
                showThreshold={false}
                gapClass="gap-1"
                paddingClass="px-2 py-1 text-label"
                className="shrink-0"
              />
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-body text-brand-ink font-bold">
                {formatTemp(weather?.TT_18, 1)}
              </span>
              <span className="text-label text-ink-muted">
                {TEXTOS.mapa.altura}: {formatElevation(zone.elevation)}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

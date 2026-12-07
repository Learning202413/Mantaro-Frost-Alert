import React from 'react';
import { MapPin, ChevronDown, X, Check } from 'lucide-react';
import { MANTARO_CORRIDOR_ZONES, getFriendlyZoneName } from '@/services/weatherService';
import { TEXTOS } from '@/i18n/textos.es';

export default function ZonePickerPopover({
  selectedZoneId,
  isOpen,
  onToggle,
  onClose,
  onSelectZone
}) {
  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className="min-h-11 px-3 py-2 rounded-lg bg-surface border border-line-strong hover:bg-brand-soft inline-flex items-center gap-2 text-label font-bold text-ink transition-colors cursor-pointer"
      >
        <MapPin className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
        <span>{TEXTOS.acciones.cambiarZona}</span>
        <ChevronDown
          className={`w-4 h-4 text-ink-muted shrink-0 chevron-rotate ${
            isOpen ? 'is-open' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-backdrop md:bg-transparent"
            onClick={onClose}
            aria-hidden="true"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-label={TEXTOS.hoy.elegirZonaTitulo}
            className="fixed inset-x-0 bottom-0 top-10 z-50 rounded-t-2xl border-t border-line bg-surface p-4 flex flex-col gap-3 overflow-y-auto md:absolute md:inset-auto md:top-full md:left-0 lg:left-auto lg:right-0 md:mt-2 md:w-80 md:max-h-96 md:rounded-xl md:border md:p-4 qw-zone-popover"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-line">
              <div>
                <h2 className="text-card font-bold text-ink">{TEXTOS.hoy.elegirZonaTitulo}</h2>
                <p className="text-label text-ink-muted">{TEXTOS.hoy.zonasSugeridas}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={TEXTOS.acciones.cerrarLista}
                className="min-h-11 min-w-11 flex items-center justify-center rounded-lg text-ink-muted hover:text-ink hover:bg-brand-soft cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {MANTARO_CORRIDOR_ZONES.map((zone) => {
                const isSelected = zone.id === selectedZoneId;
                const zoneLabel = getFriendlyZoneName(zone);
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => onSelectZone(zone.id)}
                    className={`min-h-11 p-3 text-left rounded-xl border flex items-center justify-between gap-2 interactive-press cursor-pointer ${
                      isSelected
                        ? 'bg-brand-soft border-brand-ink text-brand-ink font-bold'
                        : 'bg-bg border-line-strong text-ink hover:bg-brand-soft font-normal'
                    }`}
                  >
                    <div>
                      <div className="text-body font-bold">{zoneLabel}</div>
                      <div className="text-label text-ink-muted">
                        {zone.province} · {zone.department}
                      </div>
                    </div>
                    {isSelected && <Check className="w-5 h-5 text-brand-ink shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

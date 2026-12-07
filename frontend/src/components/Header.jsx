import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { MapPin, Clock, RefreshCw, AlertTriangle, WifiOff } from 'lucide-react';
import { useStation } from '../context/StationContext';
import { getFriendlyZoneName } from '../services/weatherService';
import { formatDateTimePeru, formatUpdatedAgo } from '../utils/formatters';
import { TEXTOS } from '../i18n/textos.es';
import Button from './Button';

export default function Header() {
  const location = useLocation();
  const isTodayScreen = location.pathname === '/predict';
  const {
    selectedZone,
    lastUpdatedAt,
    weatherError,
    weatherLoading,
    isOnline,
    refreshCorridorWeather
  } = useStation();

  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  const showFailureBanner = !isOnline || Boolean(weatherError);
  const shortZoneLabel = getFriendlyZoneName(selectedZone);

  return (
    <header className="w-full border-b border-line bg-surface">
      <div className="px-4 py-1 md:px-6 md:py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-1 lg:gap-4">
        {/* Línea 1 (móvil): Logo + QASA WILLAY + Zona seleccionada */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex md:hidden items-center gap-3 min-w-0">
            <img
              src="/brand/logo-qasa-willay-96.png"
              srcSet="/brand/logo-qasa-willay-192.png 2x"
              alt=""
              className="w-10 h-10 object-contain shrink-0 qw-logo"
            />
            <span className="text-card font-bold text-ink whitespace-nowrap">
              {TEXTOS.app.nombre}
            </span>
          </div>

          <div className="flex items-center gap-2 text-ink shrink-0">
            <MapPin className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
            <span className="text-label md:text-body font-bold text-ink whitespace-nowrap">
              {shortZoneLabel}
            </span>
          </div>

          {!isTodayScreen && (
            <span
              key={weatherLoading ? 'loading' : `ok-${lastUpdatedAt}`}
              className="hidden sm:inline lg:hidden text-label text-ink-muted fade-in-status"
            >
              {weatherLoading ? TEXTOS.encabezado.actualizando : formatUpdatedAgo(lastUpdatedAt, nowMs)}
            </span>
          )}
        </div>

        {/* Línea 2 (móvil/tablet): Fecha y hora actual de Perú + actualizado */}
        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2 lg:gap-3 text-label text-ink-muted">
          <div className="flex items-center gap-2 text-ink">
            <Clock className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
            <span>{formatDateTimePeru(nowMs)}</span>
          </div>
          {!isTodayScreen && (
            <>
              <span className="hidden lg:inline text-ink-muted" aria-hidden="true">•</span>
              <span
                key={`desk-${weatherLoading ? 'loading' : lastUpdatedAt}`}
                className="sm:hidden lg:inline text-ink-muted fade-in-status"
              >
                {weatherLoading ? TEXTOS.encabezado.actualizando : formatUpdatedAgo(lastUpdatedAt, nowMs)}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Aviso humano cuando falla la conexión o un servicio */}
      {showFailureBanner && (
        <div
          role="status"
          className="px-4 py-2 md:px-6 border-t border-line bg-brand-soft flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
        >
          <div className="flex items-start gap-2 text-label text-ink">
            {!isOnline ? (
              <WifiOff className="w-4 h-4 text-brand-ink shrink-0 mt-1" aria-hidden="true" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-brand-ink shrink-0 mt-1" aria-hidden="true" />
            )}
            <span>
              {!isOnline ? TEXTOS.encabezado.sinConexion : weatherError}
            </span>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            icon={RefreshCw}
            loading={weatherLoading}
            onClick={refreshCorridorWeather}
            className="self-start sm:self-auto shrink-0"
          >
            {TEXTOS.acciones.reintentar}
          </Button>
        </div>
      )}
    </header>
  );
}

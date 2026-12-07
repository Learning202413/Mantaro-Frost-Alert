import React, { useState, useEffect, useMemo, Suspense, lazy } from 'react';
import { useNavigate } from 'react-router-dom';

import PageContainer from '@/components/PageContainer';
import KpiCard from '@/components/KpiCard';
import Button from '@/components/Button';
import StaggerBlock from '@/components/StaggerBlock';
import MapLegend from '@/components/map/MapLegend';
import { TILE_LAYERS } from '@/config/mapLayers';

const CorridorLeafletMap = lazy(() => import('@/components/map/CorridorLeafletMap'));
import ZoneStationGrid from '@/components/map/ZoneStationGrid';
import SelectedStationCard from '@/components/map/SelectedStationCard';
import { useStation } from '@/context/StationContext';
import { useSettings } from '@/hooks/useSettings';
import { useMotionSettings } from '@/utils/motion';
import { RISK_DEFINITIONS, getRiskFromTemp } from '@/constants/riskThresholds';
import { TEXTOS } from '@/i18n/textos.es';
import { formatTemp, formatUpdatedAgo } from '@/utils/formatters';
import { getDewPointInfo } from '@/utils/meteorology';
import {
  Radio,
  ThermometerSnowflake,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';

export default function MantaroMapPage() {
  const navigate = useNavigate();
  const {
    setSelectedZoneId,
    selectedZone,
    stationWeather,
    selectedWeather,
    weatherLoading,
    weatherError,
    lastUpdatedAt,
    refreshCorridorWeather
  } = useStation();

  const [tileLayerKey, setTileLayerKey] = useState('osm');
  const { settings } = useSettings();
  const { reducedMotion } = useMotionSettings();
  const [markersEntered, setMarkersEntered] = useState(false);

  useEffect(() => {
    if (markersEntered) return undefined;
    const timer = setTimeout(() => setMarkersEntered(true), 600);
    return () => clearTimeout(timer);
  }, [markersEntered]);

  const selectedRisk = getRiskFromTemp(selectedWeather?.TT_18);
  const selectedDewPoint = getDewPointInfo(selectedWeather?.TT_18, selectedWeather?.HR_18);

  const kpiData = useMemo(() => {
    const temps = Object.values(stationWeather)
      .map((w) => w?.T_min_today)
      .filter((t) => t !== undefined && !isNaN(t));

    const minProjected = temps.length > 0 ? Math.min(...temps) : null;

    let severeCount = 0;
    let preventiveCount = 0;
    Object.values(stationWeather).forEach((w) => {
      const risk = getRiskFromTemp(w?.TT_18);
      if (risk.code === 'SEVERE') severeCount++;
      if (risk.code === 'PREVENTIVE') preventiveCount++;
    });

    let valleyAlert = RISK_DEFINITIONS.SAFE.label;
    let valleyRisk = RISK_DEFINITIONS.SAFE;
    if (severeCount > 0) {
      valleyAlert = TEXTOS.mapa.estacionesConHelada(severeCount);
      valleyRisk = RISK_DEFINITIONS.SEVERE;
    } else if (preventiveCount > 0) {
      valleyAlert = TEXTOS.mapa.estacionesConPrecaucion(preventiveCount);
      valleyRisk = RISK_DEFINITIONS.PREVENTIVE;
    }

    return {
      minProjected,
      valleyAlert,
      valleyRisk
    };
  }, [stationWeather]);

  const handleLoadInPredictor = () => {
    navigate('/predict', {
      state: {
        zone: selectedZone,
        weather: selectedWeather
      }
    });
  };

  const hasAnyWeather = Object.keys(stationWeather).length > 0;
  const isInitialLoading = weatherLoading && !hasAnyWeather;

  return (
    <PageContainer
      title={TEXTOS.mapa.titulo}
      subtitle={TEXTOS.mapa.subtitulo}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            icon={RefreshCw}
            onClick={refreshCorridorWeather}
            loading={weatherLoading}
          >
            {TEXTOS.acciones.actualizarDatos}
          </Button>
          <div className="hidden sm:flex flex-wrap items-center gap-1 bg-surface border border-line-strong rounded-lg p-1 text-label max-w-full">
            <span className="px-2 text-ink-muted">{TEXTOS.mapa.vistaLabel}</span>
            {Object.entries(TILE_LAYERS).map(([key, layer]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTileLayerKey(key)}
                className={`min-h-11 px-3 py-1 rounded-lg text-label transition-colors cursor-pointer ${
                  tileLayerKey === key
                    ? 'bg-brand text-on-brand font-bold'
                    : 'text-ink hover:bg-brand-soft font-normal'
                }`}
              >
                {layer.label || layer.name}
              </button>
            ))}
          </div>
        </div>
      }
    >
      {/* Estado cargando (esqueleto) */}
      {isInitialLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" aria-label="Cargando resumen del valle">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="rounded-xl border border-line bg-surface p-4 space-y-3 skeleton-pulse"
            >
              <div className="h-4 w-32 bg-brand-soft rounded-lg" />
              <div className="h-6 w-48 bg-brand-soft rounded-lg" />
              <div className="h-4 w-40 bg-brand-soft rounded-lg" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StaggerBlock index={0}>
            <KpiCard
              title={TEXTOS.mapa.kpiRiesgoValle}
              value={kpiData.valleyAlert}
              subtitle={formatUpdatedAgo(lastUpdatedAt)}
              icon={kpiData.valleyRisk.icon}
              color={kpiData.valleyRisk.kpiColor}
            />
          </StaggerBlock>

          <StaggerBlock index={1}>
            <KpiCard
              title={TEXTOS.mapa.kpiMinimaNoche}
              value={formatTemp(kpiData.minProjected, 1)}
              subtitle={TEXTOS.mapa.kpiMinimaSubtitulo}
              icon={ThermometerSnowflake}
              color="brand"
            />
          </StaggerBlock>

          <StaggerBlock index={2}>
            <KpiCard
              title={TEXTOS.mapa.kpiZonasValle}
              value="4 zonas"
              subtitle={TEXTOS.mapa.kpiZonasSubtitulo}
              icon={Radio}
              color="brand"
            />
          </StaggerBlock>
        </div>
      )}

      {/* Estado de error o vacío */}
      {!weatherLoading && !hasAnyWeather && (
        <div className="rounded-xl border border-line bg-surface p-6 text-center space-y-3">
          <AlertTriangle className="w-8 h-8 text-brand mx-auto" aria-hidden="true" />
          <p className="text-card font-bold text-ink">
            {weatherError || TEXTOS.mapa.errorCargarZonas}
          </p>
          <p className="text-label text-ink-muted">
            {TEXTOS.mapa.revisaConexion}
          </p>
          <div>
            <Button
              type="button"
              variant="primary"
              size="md"
              icon={RefreshCw}
              onClick={refreshCorridorWeather}
            >
              {TEXTOS.acciones.reintentar}
            </Button>
          </div>
        </div>
      )}

      {/* Mapa y detalle de la zona elegida */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <StaggerBlock
          index={3}
          className="lg:col-span-7 bg-surface border border-line rounded-xl overflow-hidden"
        >
          <MapLegend />

          <Suspense
            fallback={
              <div
                aria-label="Cargando mapa"
                className="w-full h-[300px] sm:h-[360px] lg:h-[400px] bg-bg skeleton-pulse"
              />
            }
          >
            <CorridorLeafletMap
              tileLayerKey={tileLayerKey}
              hand={settings.hand}
              reducedMotion={reducedMotion}
              selectedZone={selectedZone}
              stationWeather={stationWeather}
              markersEntered={markersEntered}
              onSelectZone={setSelectedZoneId}
            />
          </Suspense>

          <ZoneStationGrid
            selectedZoneId={selectedZone.id}
            stationWeather={stationWeather}
            onSelectZone={setSelectedZoneId}
          />
        </StaggerBlock>

        {/* Ficha de la zona seleccionada */}
        <StaggerBlock index={4} className="lg:col-span-5">
          <SelectedStationCard
            selectedZone={selectedZone}
            selectedWeather={selectedWeather}
            selectedRisk={selectedRisk}
            selectedDewPoint={selectedDewPoint}
            lastUpdatedAt={lastUpdatedAt}
            isInitialLoading={isInitialLoading}
            onRetry={refreshCorridorWeather}
            onLoadInPredictor={handleLoadInPredictor}
          />
        </StaggerBlock>
      </div>
    </PageContainer>
  );
}

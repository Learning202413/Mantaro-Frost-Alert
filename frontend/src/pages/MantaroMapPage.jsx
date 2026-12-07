import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { renderToStaticMarkup } from 'react-dom/server';
import L from 'leaflet';
import {
  MapContainer,
  TileLayer,
  Marker,
  Polygon,
  Popup,
  Tooltip,
  ZoomControl,
  useMap
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

import PageContainer from '../components/PageContainer';
import KpiCard from '../components/KpiCard';
import Button from '../components/Button';
import QueSignifica from '../components/QueSignifica';
import StaggerBlock from '../components/StaggerBlock';
import { useStation } from '../context/StationContext';
import { useSettings } from '../hooks/useSettings';
import { useMotionSettings } from '../utils/motion';
import { MANTARO_CORRIDOR_ZONES } from '../services/weatherService';
import {
  RISK_DEFINITIONS,
  getRiskFromTemp
} from '../constants/riskThresholds';
import { getRecomendacionesPorNivel } from '../data/recomendaciones';
import { TEXTOS } from '../i18n/textos.es';
import {
  formatDecimal,
  formatTemp,
  formatHumidity,
  formatWind,
  formatRain,
  formatElevation,
  formatUpdatedAgo
} from '../utils/formatters';
import {
  MapPin,
  Sparkles,
  Radio,
  Thermometer,
  ThermometerSnowflake,
  Wind,
  Droplets,
  ShieldAlert,
  AlertTriangle,
  RefreshCw,
  CloudRain
} from 'lucide-react';

const MAP_CENTER = [-12.01, -75.33];
const DEFAULT_ZOOM = 11;

const CORRIDOR_POLYGON = [
  [-11.73, -75.53],
  [-11.75, -75.44],
  [-11.84, -75.34],
  [-11.90, -75.25],
  [-12.02, -75.17],
  [-12.11, -75.19],
  [-12.13, -75.26],
  [-12.08, -75.36],
  [-11.97, -75.37],
  [-11.85, -75.54],
  [-11.73, -75.53]
];

const TILE_LAYERS = {
  osm: {
    name: 'OpenStreetMap',
    label: TEXTOS.mapa.vistas.osm,
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap'
  },
  satellite: {
    name: 'Satelital',
    label: TEXTOS.mapa.vistas.satellite,
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri'
  },
  topo: {
    name: 'Relieve',
    label: TEXTOS.mapa.vistas.topo,
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri'
  }
};

function MapController({ center, zoom, reducedMotion }) {
  const map = useMap();
  useEffect(() => {
    map.invalidateSize();
  }, [map]);

  useEffect(() => {
    if (!center) return;
    if (reducedMotion) {
      map.setView(center, zoom, { animate: false });
    } else {
      map.flyTo(center, zoom, { duration: 0.8 });
    }
  }, [center, zoom, map, reducedMotion]);

  return null;
}

function createStationDivIcon(risk, isSelected, { index = 0, animateEntry = false, animateRing = false } = {}) {
  const IconComp = risk.icon;
  const ringClass = isSelected ? 'ring-3 ring-brand ring-offset-2' : '';

  const html = renderToStaticMarkup(
    <div
      className={`w-11 h-11 flex items-center justify-center ${
        animateEntry ? 'marker-cascade-enter' : ''
      }`}
      style={animateEntry ? { '--marker-index': index } : undefined}
    >
      <div
        className={`w-9 h-9 flex items-center justify-center ${risk.markerClass} ${ringClass} ${
          animateRing ? 'marker-ring-pulse' : ''
        }`}
      >
        <span className={`flex items-center justify-center ${risk.innerRotate}`}>
          <IconComp className="w-5 h-5" aria-hidden="true" />
        </span>
      </div>
    </div>
  );

  return L.divIcon({
    html,
    className: 'mantaro-risk-marker',
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -22]
  });
}

function getDewPointInfo(temp, rh) {
  if (temp === undefined || temp === null || rh === undefined || rh === null || isNaN(temp) || isNaN(rh) || rh <= 0) {
    return { dewPoint: '--', depression: '--', type: 'Sin lectura' };
  }
  const a = 17.27;
  const b = 237.7;
  const alpha = (a * temp) / (b + temp) + Math.log(rh / 100);
  const td = (b * alpha) / (a - alpha);
  const depression = temp - td;

  let type = 'Ambiente normal';
  if (td <= 0 && depression <= 2.5) {
    type = 'Escarcha en las hojas (helada blanca)';
  } else if (td < 0 && rh < 48) {
    type = 'Aire muy seco (riesgo de helada negra)';
  }

  return {
    dewPoint: formatDecimal(td, 1),
    depression: formatDecimal(depression, 1),
    type
  };
}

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
  const SelectedRiskIcon = selectedRisk.icon;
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
          <div className="p-3 sm:p-4 bg-bg border-b border-line space-y-2">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
              <span className="text-label font-bold text-ink">
                {TEXTOS.mapa.leyendaTitulo}
              </span>
            </div>

            {/* Celular (< 640 px): 3 columnas iguales en una sola fila */}
            <div className="grid grid-cols-3 gap-2 sm:hidden text-label">
              <span className={`flex flex-wrap items-center justify-center gap-1 px-1.5 py-1.5 rounded-lg border font-bold text-center ${RISK_DEFINITIONS.SEVERE.badgeClass}`}>
                <RISK_DEFINITIONS.SEVERE.icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {TEXTOS.mapa.heladaCorta}{' '}
                  <span className="whitespace-nowrap">{TEXTOS.riesgo.umbralCorto.SEVERE}</span>
                </span>
              </span>
              <span className={`flex flex-wrap items-center justify-center gap-1 px-1.5 py-1.5 rounded-lg border font-bold text-center ${RISK_DEFINITIONS.PREVENTIVE.badgeClass}`}>
                <RISK_DEFINITIONS.PREVENTIVE.icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {TEXTOS.riesgo.precaucion}{' '}
                  <span className="whitespace-nowrap">{TEXTOS.riesgo.umbralCorto.PREVENTIVE}</span>
                </span>
              </span>
              <span className={`flex flex-wrap items-center justify-center gap-1 px-1.5 py-1.5 rounded-lg border font-bold text-center ${RISK_DEFINITIONS.SAFE.badgeClass}`}>
                <RISK_DEFINITIONS.SAFE.icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {TEXTOS.riesgo.sinRiesgo}{' '}
                  <span className="whitespace-nowrap">{TEXTOS.riesgo.umbralCorto.SAFE}</span>
                </span>
              </span>
            </div>

            {/* Tablet y escritorio (>= 640 px): una sola fila flex sin salto */}
            <div className="hidden sm:flex sm:flex-nowrap sm:items-stretch sm:gap-2 text-label">
              <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border font-bold sm:whitespace-normal xl:whitespace-nowrap flex-[0_1_auto] ${RISK_DEFINITIONS.SEVERE.badgeClass}`}>
                <RISK_DEFINITIONS.SEVERE.icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {TEXTOS.riesgo.heladaProbable}{' '}
                  <span className="whitespace-nowrap">({TEXTOS.riesgo.umbralCorto.SEVERE})</span>
                </span>
              </span>
              <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border font-bold sm:whitespace-normal xl:whitespace-nowrap flex-[0_1_auto] ${RISK_DEFINITIONS.PREVENTIVE.badgeClass}`}>
                <RISK_DEFINITIONS.PREVENTIVE.icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {TEXTOS.riesgo.precaucion}{' '}
                  <span className="whitespace-nowrap">({TEXTOS.riesgo.umbralCorto.PREVENTIVE})</span>
                </span>
              </span>
              <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border font-bold sm:whitespace-normal xl:whitespace-nowrap flex-[0_1_auto] ${RISK_DEFINITIONS.SAFE.badgeClass}`}>
                <RISK_DEFINITIONS.SAFE.icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {TEXTOS.riesgo.sinRiesgo}{' '}
                  <span className="whitespace-nowrap">({TEXTOS.riesgo.umbralCorto.SAFE})</span>
                </span>
              </span>
            </div>
          </div>

          <div data-tile-layer={tileLayerKey} className="h-[340px] sm:h-[420px] lg:h-[520px] w-full relative z-0">
            <MapContainer
              center={MAP_CENTER}
              zoom={DEFAULT_ZOOM}
              zoomControl={false}
              scrollWheelZoom={true}
              className="h-full w-full"
              style={{ background: 'var(--color-bg)' }}
            >
              <ZoomControl
                key={settings.hand}
                position={settings.hand === 'left' ? 'topleft' : 'topright'}
              />
              <MapController
                center={[selectedZone.latitude, selectedZone.longitude]}
                zoom={DEFAULT_ZOOM}
                reducedMotion={reducedMotion}
              />

              <TileLayer
                url={TILE_LAYERS[tileLayerKey].url}
                attribution={TILE_LAYERS[tileLayerKey].attribution}
              />

              <Polygon
                positions={CORRIDOR_POLYGON}
                pathOptions={{
                  color: 'var(--color-brand-ink)',
                  weight: 2,
                  dashArray: '6, 6',
                  fillColor: 'var(--color-brand-soft)',
                  fillOpacity: 0.25
                }}
              >
                <Tooltip sticky direction="center">
                  <div className="text-label font-bold text-ink">
                    {TEXTOS.mapa.poligonoTooltip}
                  </div>
                </Tooltip>
              </Polygon>

              {MANTARO_CORRIDOR_ZONES.map((station, index) => {
                const weather = stationWeather[station.id];
                const risk = getRiskFromTemp(weather?.TT_18);
                const isSelected = selectedZone.id === station.id;
                const stationIcon = createStationDivIcon(risk, isSelected, {
                  index,
                  animateEntry: !markersEntered,
                  animateRing: isSelected
                });
                const RiskIcon = risk.icon;

                return (
                  <Marker
                    key={station.id}
                    position={[station.latitude, station.longitude]}
                    icon={stationIcon}
                    alt={station.name.split(' (')[0]}
                    title={station.name.split(' (')[0]}
                    eventHandlers={{
                      click: () => {
                        setSelectedZoneId(station.id);
                      }
                    }}
                  >
                    <Tooltip direction="top" offset={[0, -18]} opacity={1}>
                      <div className="text-label text-ink space-y-1">
                        <div className="font-bold">
                          {station.name.split(' (')[0]}
                        </div>
                        <div className="text-label text-ink">
                          <span className="whitespace-nowrap">{TEXTOS.app.horaClaveLectura}</span>: <strong>{formatTemp(weather?.TT_18, 1)}</strong>
                        </div>
                        <div className="text-label text-ink-muted flex items-center gap-1">
                          <RiskIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{risk.label}</span>
                        </div>
                      </div>
                    </Tooltip>

                    <Popup>
                      <div className="p-1 text-ink text-label space-y-2">
                        <div className="font-bold text-card text-brand-ink">{station.name.split(' (')[0]}</div>
                        <div className="grid grid-cols-2 gap-2 text-label">
                          <div><span className="whitespace-nowrap">{TEXTOS.app.horaClaveLectura}</span>: <strong>{formatTemp(weather?.TT_18, 1)}</strong></div>
                          <div>Humedad <span className="whitespace-nowrap">{TEXTOS.app.aLas6CortoPm}</span>: <strong>{formatHumidity(weather?.HR_18, 0)}</strong></div>
                          <div>{TEXTOS.mapa.viento}: <strong>{formatWind(weather?.FF_18, 1)}</strong></div>
                          <div>{TEXTOS.mapa.altura}: <strong>{formatElevation(station.elevation)}</strong></div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedZoneId(station.id)}
                          className="w-full min-h-11 py-2 px-3 text-center bg-brand text-on-brand rounded-lg font-bold text-label hover:bg-brand-hover cursor-pointer"
                        >
                          {TEXTOS.mapa.popupVerDetalles}
                        </button>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>

          {/* Selector rápido de zona debajo del mapa */}
          <div className="p-3 bg-bg border-t border-line grid grid-cols-1 sm:grid-cols-2 gap-3">
            {MANTARO_CORRIDOR_ZONES.map((zone) => {
              const weather = stationWeather[zone.id];
              const risk = getRiskFromTemp(weather?.TT_18);
              const RiskIcon = risk.icon;
              const isSelected = selectedZone.id === zone.id;

              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setSelectedZoneId(zone.id)}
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
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-label font-bold shrink-0 ${risk.badgeClass}`}
                    >
                      <RiskIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{risk.label}</span>
                    </span>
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
        </StaggerBlock>

        {/* Ficha de la zona seleccionada */}
        <StaggerBlock index={4} className="lg:col-span-5">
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

              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-label font-bold shrink-0 ${selectedRisk.badgeClass}`}>
                <SelectedRiskIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{selectedRisk.label}</span>
              </div>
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
                    onClick={refreshCorridorWeather}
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
                onClick={handleLoadInPredictor}
                className="w-full"
              >
                {TEXTOS.acciones.verPronosticoManana}
              </Button>
              <p className="text-label text-ink-muted text-center">
                {TEXTOS.mapa.notaBotonPronostico(selectedZone.name.split(' (')[0])}
              </p>
            </div>
          </div>
        </StaggerBlock>
      </div>
    </PageContainer>
  );
}

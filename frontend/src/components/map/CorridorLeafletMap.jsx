import React, { useEffect } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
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
import { MANTARO_CORRIDOR_ZONES } from '@/services/weatherService';
import { TILE_LAYERS } from '@/config/mapLayers';
import { getRiskFromTemp } from '@/constants/riskThresholds';
import { TEXTOS } from '@/i18n/textos.es';
import {
  formatTemp,
  formatHumidity,
  formatWind,
  formatElevation
} from '@/utils/formatters';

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

export default function CorridorLeafletMap({
  tileLayerKey,
  hand,
  reducedMotion,
  selectedZone,
  stationWeather,
  markersEntered,
  onSelectZone
}) {
  return (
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
          key={hand}
          position={hand === 'left' ? 'topleft' : 'topright'}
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
                  onSelectZone(station.id);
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
                    onClick={() => onSelectZone(station.id)}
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
  );
}

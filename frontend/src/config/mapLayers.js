import { TEXTOS } from '@/i18n/textos.es';

export const TILE_LAYERS = {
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

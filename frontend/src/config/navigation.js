import {
  MapPin,
  Sun,
  History,
  MoreHorizontal,
  HelpCircle,
  Wrench,
  Settings,
  Download
} from 'lucide-react';
import { TEXTOS } from '@/i18n/textos.es';

export const MORE_SECTION_ROUTES = ['/more', '/model', '/explorer', '/ajustes', '/descargar'];

export const PRIMARY_NAV_ITEMS = [
  {
    path: '/predict',
    label: TEXTOS.nav.hoy,
    icon: Sun
  },
  {
    path: '/',
    label: TEXTOS.nav.mapa,
    icon: MapPin,
    end: true
  },
  {
    path: '/history',
    label: TEXTOS.nav.historial,
    icon: History
  }
];

export const MORE_SUBNAV_ITEMS = [
  {
    path: '/model',
    label: TEXTOS.nav.comoFunciona,
    icon: HelpCircle
  },
  {
    path: '/explorer',
    label: TEXTOS.nav.modoTecnico,
    icon: Wrench
  },
  {
    path: '/ajustes',
    label: TEXTOS.nav.ajustes,
    icon: Settings
  },
  {
    path: '/descargar',
    label: 'Descargar la app',
    icon: Download,
    browserOnly: true
  }
];

export const MOBILE_NAV_ITEMS = [
  ...PRIMARY_NAV_ITEMS,
  {
    path: '/more',
    label: TEXTOS.nav.mas,
    icon: MoreHorizontal,
    matchMore: true
  }
];

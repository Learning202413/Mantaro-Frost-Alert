import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute
} from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import {
  CacheFirst,
  NetworkFirst,
  NetworkOnly,
  StaleWhileRevalidate
} from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';

const SEVEN_DAYS_SECONDS = 7 * 24 * 60 * 60;
const THIRTY_DAYS_SECONDS = 30 * 24 * 60 * 60;

cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);

// Nunca cachear la carpeta de APK ni /descargar
registerRoute(
  ({ url }) => url.pathname.startsWith('/descargas/') || url.pathname === '/descargar',
  new NetworkOnly(),
  'GET'
);

// Navegación offline con App Shell (excluye descargas, manifiesto, SW y archivos estáticos)
registerRoute(
  new NavigationRoute(createHandlerBoundToURL('/index.html'), {
    denylist: [
      /^\/descargar(?:\/|$)/,
      /^\/descargas\//,
      /^\/\.well-known\//,
      /^\/sw\.js$/,
      /^\/manifest\.webmanifest$/,
      /^\/api\//,
      /\/[^/?]+\.[^/]+$/
    ]
  })
);

// Lecturas de pronósticos, historial y clima (solo GET, NetworkFirst con timeout 3 s)
registerRoute(
  ({ request, url }) => {
    if (request.method !== 'GET') return false;
    const isForecastApi =
      url.pathname.startsWith('/api/') &&
      (url.hostname === self.location.hostname ||
        url.hostname === 'heladas-api.astrazynk.pp.ua' ||
        url.hostname === 'mantaro-api.astrazynk.pp.ua' ||
        url.hostname === 'localhost');
    const isOpenMeteo = url.hostname === 'api.open-meteo.com';
    return isForecastApi || isOpenMeteo;
  },
  new NetworkFirst({
    cacheName: 'qasa-forecast-api-v1',
    networkTimeoutSeconds: 3,
    plugins: [
      new CacheableResponsePlugin({ statuses: [200] }),
      new ExpirationPlugin({
        maxEntries: 50,
        maxAgeSeconds: SEVEN_DAYS_SECONDS,
        purgeOnQuotaError: true
      })
    ]
  }),
  'GET'
);

// Fuentes locales o referenciadas
registerRoute(
  ({ request, url }) =>
    request.destination === 'font' || /\.(?:woff2?|ttf|otf|eot)$/i.test(url.pathname),
  new StaleWhileRevalidate({
    cacheName: 'qasa-fonts-v1',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({
        maxEntries: 20,
        maxAgeSeconds: THIRTY_DAYS_SECONDS,
        purgeOnQuotaError: true
      })
    ]
  }),
  'GET'
);

// Teselas del mapa con límite acotado (sin descargas masivas)
registerRoute(
  ({ url }) =>
    url.hostname === 'tile.openstreetmap.org' ||
    url.hostname.endsWith('.tile.openstreetmap.org') ||
    (url.hostname === 'server.arcgisonline.com' && url.pathname.includes('/MapServer/tile/')),
  new CacheFirst({
    cacheName: 'qasa-map-tiles-v1',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({
        maxEntries: 200,
        maxAgeSeconds: SEVEN_DAYS_SECONDS,
        purgeOnQuotaError: true
      })
    ]
  }),
  'GET'
);

// Actualización controlada: solo toma control si el usuario pulsa "Actualizar" o al reiniciar la app
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Hook futuro para notificaciones push de heladas (siguiente fase)
// self.addEventListener('push', (event) => { ... });

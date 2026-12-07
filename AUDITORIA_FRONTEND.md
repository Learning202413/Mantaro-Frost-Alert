# AUDITORIA_FRONTEND — QASA WILLAY (`frontend/src/`)

> **Estado inicial documentado:** Fase 0 completada (línea base visual en rama `refactor/arquitectura-componentes`, commit `bc1361e`).  
> **Estado final:** Fases 0–4 completadas en rama `refactor/arquitectura-componentes` (`0` clones JS/JSX/TS, `60/60` pruebas visuales aprobadas).

---

## Métricas de línea base (Fase 0)

| Métrica | Valor medido |
| :--- | :--- |
| Linter (`npm run lint` / `oxlint`) | **0 errores**, **6 warnings** (`react(only-export-components)` en `StationContext.jsx:188`; `react(set-state-in-effect)` en `StationContext.jsx:111`, `PredictionHistory.jsx:72`, `StationDataExplorer.jsx:109`, `StationDataExplorer.jsx:188`, `PredictEvening.jsx:316`) sobre 44 archivos |
| Build (`npm run build`) | **0 errores** — `dist/index.html` `2.66 kB` (gzip `1.06 kB`), `dist/assets/index-PPRiKGGM.css` `57.43 kB` (gzip `15.21 kB`), `dist/assets/index-CZINVYot.js` `827.12 kB` (gzip `241.60 kB`) |
| `npx jscpd src` | **44 archivos analizados** (`9,950` líneas / `58,625` tokens), **9 clones exactos**, **112 líneas duplicadas (1.13%)**, **763 tokens duplicados (1.30%)** |
| Suite visual Playwright (`tests/visual/visual.spec.js`) | **60/60 pruebas aprobadas** (`360x640`, `768x1024`, `1366x768`, `maxDiffPixelRatio: 0.001`) |

Desglose de `jscpd` por formato:

| Formato | Archivos | Líneas | Clones | Líneas duplicadas | % |
| :--- | ---: | ---: | ---: | ---: | ---: |
| CSS | 3 | 1,014 | 2 | 14 | 1.38% |
| JavaScript | 10 | 1,711 | 1 | 17 | 0.99% |
| JSX | 27 | 6,475 | 6 | 81 | 1.25% |
| TypeScript | 4 | 750 | 0 | 0 | 0.00% |

---

## (a) Estructura actual del proyecto y tamaño por archivo

Total bajo `frontend/src/`: **46 archivos de código** (JS/JSX/TS/CSS) + **3 assets binarios/SVG** (`hero.png`, `react.svg`, `vite.svg`).  
Se marcan con **`[> 200]`** los **14 archivos** que superan las 200 líneas (conteo exacto de líneas de editor):

### Páginas (`src/pages/`)
- `src/pages/PredictEvening.jsx` — **1,183 líneas `[> 200]`**
- `src/pages/StationDataExplorer.jsx` — **1,007 líneas `[> 200]`**
- `src/pages/MantaroMapPage.jsx` — **742 líneas `[> 200]`**
- `src/pages/SettingsPage.jsx` — **440 líneas `[> 200]`**
- `src/pages/PredictionHistory.jsx` — **314 líneas `[> 200]`**
- `src/pages/ModelTransparency.jsx` — **266 líneas `[> 200]`**
- `src/pages/MorePage.jsx` — **192 líneas**

### Componentes y Layouts (`src/components/`, `src/layouts/`)
- `src/components/ImmersiveReader.jsx` — **443 líneas `[> 200]`**
- `src/components/Sidebar.jsx` — **245 líneas `[> 200]`**
- `src/components/PredictionTable.jsx` — **244 líneas `[> 200]`**
- `src/components/Modal.jsx` — **186 líneas**
- `src/layouts/MainLayout.jsx` — **134 líneas**
- `src/components/InputField.jsx` — **131 líneas**
- `src/components/Header.jsx` — **119 líneas**
- `src/components/RazonesPronostico.jsx` — **96 líneas**
- `src/components/MotionPreferenceToggle.jsx` — **78 líneas**
- `src/components/KpiCard.jsx` — **64 líneas**
- `src/components/FormMessage.jsx` — **50 líneas**
- `src/components/Button.jsx` — **48 líneas**
- `src/components/QueSignifica.jsx` — **47 líneas**
- `src/components/PageContainer.jsx` — **46 líneas**
- `src/components/StaggerBlock.jsx` — **37 líneas**
- `src/components/StatusBadge.jsx` — **22 líneas**

### Estilos, Contextos, Hooks, Servicios, Datos, Utilidades y Raíz
- `src/index.css` — **766 líneas `[> 200]`**
- `src/i18n/textos.es.js` — **402 líneas `[> 200]`**
- `src/utils/lecturaVoz.ts` — **262 líneas `[> 200]`**
- `src/utils/formatters.js` — **217 líneas `[> 200]`**
- `src/services/speech.ts` — **211 líneas `[> 200]`**
- `src/services/weatherService.js` — **199 líneas**
- `src/context/StationContext.jsx` — **194 líneas**
- `src/utils/motion.js` — **185 líneas**
- `src/App.css` — **184 líneas** (plantilla Vite sin usar)
- `src/services/api.js` — **173 líneas**
- `src/data/recomendaciones.ts` — **144 líneas**
- `src/services/frostPredictionService.js` — **134 líneas**
- `src/utils/formato.ts` — **133 líneas**
- `src/utils/settings.js` — **120 líneas**
- `src/constants/riskThresholds.js` — **117 líneas**
- `src/context/SettingsContext.jsx` — **99 líneas**
- `src/utils/sampleData.js` — **84 líneas**
- `src/utils/riskReasons.js` — **80 líneas**
- `src/styles/tokens.css` — **64 líneas**
- `src/App.jsx` — **35 líneas**
- `src/main.jsx` — **13 líneas**
- `src/hooks/useSettings.js` — **10 líneas**
- `src/context/settingsContextObj.js` — **3 líneas**
- `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg` (assets Vite sin usar)

---

## (b) Duplicación detectada (clones exactos + estructurales/semánticos)

### b.1 Clones exactos reportados por `jscpd` (9 clones)

| # | Archivo A (rango aproximado reportado) | Archivo B (rango aproximado reportado) | Qué duplica |
| :-: | :--- | :--- | :--- |
| 1 | `components/ImmersiveReader.jsx:29-38` | `components/Modal.jsx:21-31` | Estado `prevIsOpen` / `animatingOut` + hook `useMotionSettings` |
| 2 | `components/ImmersiveReader.jsx:120-140` | `components/Modal.jsx:56-77` | `Escape` + `Tab` focus-trap en diálogos (`FOCUSABLE_SELECTOR`) |
| 3 | `components/Sidebar.jsx:15-31` | `layouts/MainLayout.jsx:17-20` | Configuración base de ítems de navegación (`/predict`, `/`, `/history`) |
| 4 | `components/Sidebar.jsx:80-92` | `layouts/MainLayout.jsx:31-43` | Función `handleNavClick` / `handleNavTransition` con `document.startViewTransition` |
| 5 | `index.css:108-115` | `index.css:115-122` | Propiedades base de `.leaflet-popup-content-wrapper/.leaflet-popup-tip` y `.leaflet-tooltip` |
| 6 | `index.css:627-632` | `index.css:694-699` | Overrides de `prefers-reduced-motion` y `html.motion-reduced` |
| 7 | `pages/MantaroMapPage.jsx:147-153` | `pages/StationDataExplorer.jsx:196-202` | Fórmula Magnus de punto de rocío (`a = 17.27`, `b = 237.7`) |
| 8 | `pages/StationDataExplorer.jsx:792-804` | `pages/StationDataExplorer.jsx:867-879` | Mapeo `r.scenario -> RISK_DEFINITIONS` y formato de fecha `dd/mm/yyyy` en tabla móvil vs escritorio |
| 9 | `services/api.js:9-25` | `services/api.js:82-98` | Construcción de `vpsPayload` y `fetch(${VPS_URL}/api/v1/predict)` |

### b.2 Duplicación estructural y lógica en UI / páginas

1. **Patrón Acordeón CSS (7 instancias en 5 archivos):**
   - `div.accordion-panel > div.accordion-inner` + `<button aria-expanded>` con `ChevronDown.chevron-rotate` repetido en:
     - `PredictEvening.jsx:870-900` (lista de recomendaciones)
     - `PredictEvening.jsx:918-945` ("¿Por qué lo decimos?" en móvil/tablet)
     - `PredictEvening.jsx:1141-1166` ("Palabras que usamos" dentro del modal)
     - `PredictionTable.jsx:165-232` (datos técnicos por tarjeta)
     - `QueSignifica.jsx:20-45` ("¿Qué significa este aviso?")
     - `ModelTransparency.jsx:169-259` ("Detalles técnicos")
     - `StationDataExplorer.jsx:692-724` ("Zonas excluidas del dominio de calibración")

2. **Ciclo de vida de diálogos (scroll-lock, foco inicial, `Escape`, `Tab` trap, animación de salida):**
   - `Modal.jsx:25-80` e `ImmersiveReader.jsx:32-57, 106-154` duplican prácticamente línea a línea la sincronización `animatingOut`, `setTimeout(100 | 150)`, `document.body.style.overflow = 'hidden'`, restauración de `previousFocusRef` y manejo de `Escape`/`Tab`.
   - `PredictEvening.jsx:210-219, 531-580` tiene un tercer diálogo (`showZonePicker`) con escucha de `Escape` inline.

3. **Controles de Ajustes (`Switch` y `SegmentedControl`):**
   - **Interruptor booleano (`role="switch"`):** `SettingsPage.jsx:75-112` (`SettingSwitch`) y `MotionPreferenceToggle.jsx:47-78` usan exactamente las mismas clases Tailwind para pista, riel (`translate-x-5` / `translate-x-1`) y texto `"Activado" / "Desactivado"`.
   - **Control segmentado (`role="radiogroup"` / `role="radio"`):** `SettingsPage.jsx:43-73` (`SegmentedControl`) e `ImmersiveReader.jsx:412-436` (selector de velocidad en el pie) comparten la misma estructura accesible.

4. **Navegación y rutas de "Más":**
   - El arreglo `['/more', '/model', '/explorer', '/ajustes']` aparece repetido en `Sidebar.jsx:40`, `Sidebar.jsx:62` y `MainLayout.jsx:29`.
   - Los ítems primarios de navegación (`Hoy`, `Mapa`, `Historial`) están duplicados entre `Sidebar.jsx:15-32` y `MainLayout.jsx:17-22`.

5. **Fórmula de punto de rocío (Magnus) y umbral blanca/negra:**
   - `MantaroMapPage.jsx:143-165` (`getDewPointInfo`) y `StationDataExplorer.jsx:191-221` (`dewPointAnalysis`) duplican el cálculo (`td`, `depression`) y las condiciones `td <= 0 && depression <= 2.5` / `td < 0 && rh < 48`.

6. **Píldoras de riesgo y chips de umbrales fuera de `StatusBadge.jsx`:**
   - Aunque existe `StatusBadge.jsx`, siguen existiendo badges manuales inline con `${risk.badgeClass}` en:
     - `MantaroMapPage.jsx:362-409` (chips de leyenda móvil/desktop) y `539-544, 576-579` (tarjetas de estación y ficha derecha)
     - `PredictionHistory.jsx:190-203` (chips de resumen 30 días)
     - `PredictEvening.jsx:431-444, 1114-1127` (chips de niveles en modal)
     - `StationDataExplorer.jsx:810-813, 888-891` (escenarios de tabla IGP móvil/desktop)

7. **Mini-celdas de dato (`label` arriba + `value` abajo) y estados de carga/error:**
   - Celdas compactas `p-2 rounded-lg bg-bg border border-line` (`label` muted + `value` bold) en `PredictionTable.jsx:198-226`, `StationDataExplorer.jsx:674-685, 816-833` y `MantaroMapPage.jsx` ficha derecha.
   - Bloques de error/reintento (`AlertTriangle` + mensaje + `<Button icon={RefreshCw}>Reintentar</Button>`) repetidos en `MantaroMapPage.jsx:325-344`, `PredictionHistory.jsx:238-244`, `PredictEvening.jsx:968-981` y `StationDataExplorer.jsx:354-363, 954-959`.
   - Esqueletos con `skeleton-pulse` construidos inline en `MantaroMapPage.jsx:277-288, 603-610`, `PredictEvening.jsx:694-732`, `PredictionHistory.jsx:176-179, 297` y `StationDataExplorer.jsx:346-353`.

8. **Lógica API VPS (`services/api.js`):**
   - `predictViaVpsOnly` (`api.js:8-43`) y el fallback de `request` (`api.js:82-116`) duplican el armado de `vpsPayload` (`TT_18`, `HR_18`, `PP_18`, `FF_18`, `DD_18`, `T_min_today`, `date`) y el mapeo de la respuesta JSON (`vpsData` -> objeto de predicción).

---

## (c) Catálogo de componentes, hooks y utilidades propuestos

Principio rector: **no crear abstracciones genéricas de un solo consumidor** y conservar intactos todos los tokens, clases visuales, `aria-*` y textos.

### 1. Primitivas y componentes compartidos (`src/components/`)

| Componente | Responsabilidad | Props principales | Consumidores |
| :--- | :--- | :--- | :--- |
| `Accordion.jsx` | Envuelve `.accordion-panel > .accordion-inner` + botón accesible con `ChevronDown.chevron-rotate` y soporte opcional de tarjeta o ítem de lista | `isOpen`, `onToggle`, `title`, `children`, `buttonClassName`, `chevronClassName`, `panelClassName`, `iconSize` | `PredictEvening`, `QueSignifica`, `ModelTransparency`, `StationDataExplorer` (y panel expandible en `PredictionTable`) |
| `SwitchControl.jsx` | Botón `role="switch"` accesible con etiqueta `"Activado"/"Desactivado"` y riel animado | `id`, `checked`, `onToggle`, `className` | `SettingsPage` (`SettingSwitch`) y `MotionPreferenceToggle` |
| `SegmentedControl.jsx` | `role="radiogroup"` con opciones `role="radio"` accesibles (extraído de `SettingsPage`) | `ariaLabel`, `options` (`[{value,label,icon?}]`), `value`, `onChange`, `columnsClass`, `buttonClassName` | `SettingsPage`, `ImmersiveReader` (selector de velocidad) |
| `StatTile.jsx` | Celda compacta de par etiqueta/valor (`bg-bg` o `bg-surface`) | `label`, `value`, `className`, `valueClassName` | `PredictionTable`, `StationDataExplorer`, `MantaroMapPage` |
| `StatusBadge.jsx` *(ampliar sin romper)* | Píldora de semáforo reutilizable (ya existente); permitir `risk` o `level` + `children`/`countPrefix` opcional para reutilizarla en píldoras con icono exacto | `level`, `risk`, `labelOverride`, `size`, `showThreshold`, `className` | `PredictionTable`, `StationDataExplorer`, `PredictionHistory`, `MantaroMapPage` |
| `SectionErrorBanner.jsx` *(o `RetryCard.jsx`)* | Card centrada `AlertTriangle` + mensaje + `<Button icon={RefreshCw}>` cuando falla carga | `title`, `description`, `onRetry`, `retryLabel`, `variant` | `MantaroMapPage`, `PredictionHistory`, `PredictEvening`, `StationDataExplorer` |

*(Nota: los esqueletos con geometría específica de página como el esqueleto completo de `Hoy` en `PredictEvening.jsx:694-732` no se unifican a la fuerza para no alterar píxeles ni dimensiones).*

### 2. Configuración, hooks y utilidades (`src/config/`, `src/hooks/`, `src/utils/`, `src/services/`)

| Módulo | Qué centraliza | Consumidores |
| :--- | :--- | :--- |
| `src/config/navigation.js` | `PRIMARY_NAV_ITEMS`, `MORE_SECTION_ROUTES`, `MOBILE_NAV_ITEMS` | `Sidebar.jsx`, `MainLayout.jsx` |
| `src/hooks/useViewTransitionNav.js` | Navegación respetando teclas modificadoras y `document.startViewTransition` con fallback por `reducedMotion` | `Sidebar.jsx`, `MainLayout.jsx` |
| `src/hooks/useDialogLifecycle.js` | `useAnimatedPresence(isOpen, exitMs)` + scroll-lock, foco inicial, restauración al cerrar, `Escape` y `Tab` trap | `Modal.jsx`, `ImmersiveReader.jsx` |
| `src/utils/meteorology.js` | `computeDewPointMetrics(tempC, relativeHumidity)` (Magnus + clasificación helada blanca/negra) | `MantaroMapPage.jsx`, `StationDataExplorer.jsx` |
| `src/utils/todayCache.js` *(o `utils/predictionMapper.js`)* | Caché local `mantaro_today_last_prediction_cache` y mapeo `mapHistoryItemToEntry` / `findSavedDawnForecast` | `PredictEvening.jsx` (y `today/` submodules) |
| `src/services/api.js` *(helpers internos)* | `buildVpsPredictPayload(parsedBody)` y `mapVpsPredictionResponse(vpsData, extras)` | `predictViaVpsOnly` y fallback de `request` |

### 3. Modularización de páginas extensas (arquitectura por feature)

Ninguna página superará las ~250 líneas al extraer sus secciones internas ya existentes:

- **`src/pages/PredictEvening.jsx` (1,183 -> ~200 líneas)** + carpeta `src/components/today/`:
  - `AnimatedStatusIcon.jsx`
  - `ZonePickerPopover.jsx` (selector de zona con `aria-haspopup="dialog"` y popover móvil/desktop)
  - `TodayAnswerCard.jsx` (tarjeta principal de respuesta + nota secundaria + modo diurno)
  - `TodayActionsAndReasons.jsx` (grid "¿Qué hacer?" con acordeón + "¿Por qué lo decimos?")
  - `TodayDetailsModal.jsx` (contenido + footer del modal reutilizando `Modal`, `RazonesPronostico` y `Accordion`)
- **`src/pages/StationDataExplorer.jsx` (1,007 -> ~150 líneas)** + carpeta `src/components/explorer/`:
  - `SystemStatusSection.jsx`
  - `DemoScenariosSection.jsx`
  - `ManualSimulatorSection.jsx` (incluyendo resultado Base Ridge / Residual RF + acordeón de zonas excluidas)
  - `IgpHistoricalSection.jsx` (unificando mapeo de fila/escenario en móvil y tabla desktop)
  - `TechnicalHistorySection.jsx` (tabla + export CSV)
- **`src/pages/MantaroMapPage.jsx` (742 -> ~180 líneas)** + carpeta `src/components/map/`:
  - `CorridorLeafletMap.jsx` (`MapController`, `MapContainer`, `ZoomControl`, `TileLayer`, polígono, marcadores y leyenda responsiva)
  - `ZoneStationGrid.jsx` (selector de tarjetas rápidas de estaciones)
  - `SelectedStationCard.jsx` (ficha derecha con punto de rocío vía `meteorology.js` y métricas)
- **`src/pages/SettingsPage.jsx` (440 -> ~140 líneas)** + subsecciones en `src/components/settings/`:
  - Reutilizando `SwitchControl` y `SegmentedControl`, con tarjetas separadas si mejora legibilidad (`ThemeSection`, `HandednessSection`, `ReaderSettingsSection`, `MotionSettingsSection`).

---

## (d) Código muerto confirmado con grep

### Archivos sin ninguna referencia en `src/` ni `index.html` (candidatos seguros a eliminar en Fase 3)
- `src/App.css` (`184` líneas — estilos de bienvenida iniciales de Vite; `grep` = `0` coincidencias en `src/` e `index.html`).
- `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg` (`grep` = `0` coincidencias en `src/` e `index.html`).

### Exports sin consumidores externos (candidatos a dejar como privados o limpiar en Fase 3)
- `src/utils/formato.ts`: `fijarEspaciosHora` (L14) y `formatearHoraFija` (L25) -> `0` referencias en otros archivos; validar internamente y eliminar si tampoco se usan dentro de `formato.ts`.
- `src/utils/lecturaVoz.ts`: `enteroAPalabrasEs`, `numeroAPalabrasEs`, `temperaturaAHablado`, `velocidadVientoAHablado`, `porcentajeAHablado`, `horaAHablado`, `normalizarFraseParaVoz` son helpers internos usados por `construirGuionLectura`; no necesitan estar en la superficie pública del módulo (`export`).
- `src/utils/motion.js`: `MOTION_CHANGE_EVENT` (L11 — constante declarada, verificar uso en el propio archivo) e `isLowMemoryDevice` (re-export duplicado desde `settings.js`, usado solo en `MotionPreferenceToggle.jsx` que puede leerlo directo de `settings.js` o conservar el import).

### CSS (`src/index.css`)
- Todas las clases personalizadas definidas en `index.css` tienen coincidencia en `src/` o `index.html` (no se encontraron clases CSS huérfanas).
- Los 2 clones CSS detectados en `index.css` L108-122 (Leaflet popups/tooltips) y L623-645 vs L690-710 (`@media (prefers-reduced-motion)` vs `html.motion-reduced`): el primer bloque puede agruparse de forma segura (`popup-content-wrapper, popup-tip, tooltip`); el segundo **solo debe consolidarse donde el comportamiento de cascada CSS y pseudo-elementos `::view-transition-*` sea idéntico**.

---

## (e) Zonas de riesgo al refactorizar

1. **Leaflet (`MantaroMapPage.jsx` + `index.css`):**
   - `ZoomControl` depende de `key={settings.hand}` para recrearse en `topleft` (zurdo) o `topright` (diestro).
   - `MapController` controla `flyTo` / `setView` respetando `reducedMotion`.
   - `data-tile-layer` en el contenedor controla los filtros dark-mode en `index.css` para `osm`/`topo` sin invertir `satellite` ni marcadores. Cualquier cambio de estructura DOM alrededor del mapa rompe estos selectores y snapshots visuales.
2. **Web Speech API (`ImmersiveReader.jsx`, `speech.ts`, `lecturaVoz.ts`):**
   - Al desmontar/cerrar o cambiar de ruta (`location.pathname`) debe ejecutarse siempre `speechService.stop()`.
   - Extraer `useDialogLifecycle` no debe interferir con la secuencia `handleClose` -> `stopAudio()` -> `onClose()` ni con el foco inicial / restauración de foco.
3. **Ajustes persistidos y script pre-React (`index.html`, `settings.js`, `SettingsContext.jsx`):**
   - `index.html` lee `localStorage['qasa-willay:settings']` antes del montaje de React para aplicar `data-theme`, `data-hand`, `data-reader-size` y `.motion-reduced` sin parpadeos (FOUC). Mantener sin cambios ese contrato.
4. **Animaciones CSS, SVG stroke y accesibilidad (`index.css`, `StaggerBlock.jsx`, `AnimatedStatusIcon`):**
   - Las clases `.accordion-panel`, `.accordion-inner`, `.chevron-rotate`, `.card-collapse-wrapper`, `.check-circle-draw`, `.check-tick-draw`, `.skeleton-pulse` tienen reglas explícitas de `@media (prefers-reduced-motion: reduce)` y `html.motion-reduced`. Preservar los nombres de clase exactos.
5. **Portales y jerarquía `z-index` (`Modal.jsx`, `ImmersiveReader.jsx`, `MainLayout.jsx`):**
   - `Modal` e `ImmersiveReader` se montan vía `createPortal(..., document.body)` con `z-50` para superponerse a la barra sticky superior (`z-30` en `MainLayout.jsx`). No mover al árbol interno del layout ni bajar el `z-index`.
6. **Caché offline e `inFlightKeyRef` (`PredictEvening.jsx`):**
   - Preservar exactamente la clave `mantaro_today_last_prediction_cache`, la prioridad de pronóstico de madrugada (`DAYTIME` / `DAWN` vs `EVENING`), el modo demostración (`demoState`) y la bandera `canCountUp` en `sessionStorage` para no alterar las capturas de `loading`, `error`, `offline` y `demo`.

---

## (f) Plan paso a paso para Fase 2 y Fase 3

> **Nota sobre imports (`@/`):** en `vite.config.js` actualmente no existe alias `@/`; se configurará en **Fase 2** únicamente si se aprueba, antes de comenzar los movimientos de Fase 3, para mantener imports limpios y consistentes.

### Fase 2 — Configuración base de arquitectura (sin refactorizar lógica ni pantallas)
1. Crear la estructura de carpetas objetivo vacía o con módulos base mínimos si aplica, y configurar alias `@/` en `vite.config.js` / `jsconfig.json` (solo si aporta a `oxlint`/Vite sin romper build).
2. Verificar `npm run build` y `npm run lint`.

### Fase 3 — Refactor incremental (verificando `build`, `lint` y `playwright test` 60/60 tras cada bloque)

1. **Paso 1 — Limpieza de código muerto seguro y duplicación en `api.js` / CSS Leaflet:**
   - Eliminar `src/App.css` y assets no usados (`src/assets/hero.png`, `react.svg`, `vite.svg`).
   - Limpiar exports muertos en `formato.ts` (`fijarEspaciosHora`, `formatearHoraFija` si tampoco tienen uso interno) y dejar internos los helpers privados de `lecturaVoz.ts`.
   - Extraer `buildVpsPredictPayload` + `mapVpsPredictionResponse` en `services/api.js`.
   - Consolidar selectores idénticos de popup/tooltip Leaflet en `src/index.css` L107-120.
   - Verificación + commit.

2. **Paso 2 — Extraer configuración/hooks transversales (`navigation`, `useViewTransitionNav`, `useDialogLifecycle`, `meteorology`):**
   - Crear `src/config/navigation.js` y `src/hooks/useViewTransitionNav.js`; conectar `Sidebar.jsx` y `MainLayout.jsx`.
   - Crear `src/hooks/useDialogLifecycle.js`; conectar `Modal.jsx` e `ImmersiveReader.jsx` preservando `stopAudio` y `onClose`.
   - Crear `src/utils/meteorology.js`; conectar `MantaroMapPage.jsx` y `StationDataExplorer.jsx`.
   - Verificación completa (`build` + `lint` + `playwright test`) + commit.

3. **Paso 3 — Primitivas UI compartidas (`Accordion`, `SwitchControl`, `SegmentedControl`, `StatTile`, `SectionErrorBanner`):**
   - Crear primitivas con paridad 100% de clases Tailwind/CSS y atributos ARIA.
   - Adoptar `SwitchControl` y `SegmentedControl` en `SettingsPage.jsx`, `MotionPreferenceToggle.jsx` e `ImmersiveReader.jsx`.
   - Adoptar `Accordion` en `QueSignifica.jsx`, `ModelTransparency.jsx`, `PredictionTable.jsx`, `StationDataExplorer.jsx` y `PredictEvening.jsx`.
   - Adoptar `StatTile` y `SectionErrorBanner` donde el markup sea idéntico.
   - Verificación completa (`build` + `lint` + `playwright test`) + commit.

4. **Paso 4 — Modularización de `SettingsPage.jsx` y `MantaroMapPage.jsx`:**
   - Separar subsecciones de `SettingsPage.jsx` y `MantaroMapPage.jsx` (`CorridorLeafletMap`, `ZoneStationGrid`, `SelectedStationCard`, leyenda usando `StatusBadge`/tokens existentes).
   - Verificación completa (`build` + `lint` + `playwright test` incluyendo snapshots `mapa-*` y `ajustes-*` claro/oscuro/zurdo) + commit.

5. **Paso 5 — Modularización de `StationDataExplorer.jsx` y `PredictEvening.jsx`:**
   - Extraer `src/components/explorer/*` (reduciendo `StationDataExplorer.jsx` < 200 líneas y unificando render móvil/tabla del explorador IGP).
   - Extraer `src/utils/todayCache.js` y `src/components/today/*` (`AnimatedStatusIcon`, `ZonePickerPopover`, `TodayAnswerCard`, `TodayActionsAndReasons`, `TodayDetailsModal`), dejando `PredictEvening.jsx` < 250 líneas.
   - Verificación completa (`build` + `lint` + `playwright test` 60/60) + commit.

6. **Paso 6 — Validación final, `jscpd src` comparativo y cierre de métricas:**
   - Comparar línea base de Fase 0 vs estado final (`build`, `oxlint`, `jscpd src`, conteo de líneas por archivo, `60/60` Playwright).
   - Reporte final al usuario antes de cualquier merge o despliegue.

---

## Métricas finales post-refactor (Fase 4)

| Métrica | Línea base (Fase 0) | Post-refactor (commit `97de7b0`) | Variación |
| :--- | :--- | :--- | :--- |
| Linter (`npm run lint` / `oxlint`) | `0` errores, `6` warnings (`44` archivos) | `0` errores, `6` warnings (`78` archivos) | `0` regresiones; sin warnings nuevos |
| Build (`npm run build`) | `index.html` `2.66 kB` / CSS `57.43 kB` (gzip `15.21 kB`) / JS `827.12 kB` (gzip `241.60 kB`) | `index.html` `2.66 kB` / CSS `56.21 kB` (gzip `15.03 kB`) / JS `823.09 kB` (gzip `242.94 kB`) | `-1.22 kB` CSS, `-4.03 kB` JS |
| `npx jscpd src` | `44` archivos (`9,950` líneas), `9` clones, `112` líneas duplicadas (`1.13%`), `763` tokens (`1.30%`) | `74` archivos (`10,177` líneas), `1` clone CSS (`6` líneas / `0.06%`), `0` clones JS/JSX/TS | **`-94.6%` en líneas duplicadas** (`0.00%` en JS/JSX/TS) |
| Suite visual Playwright | `60/60` aprobadas | `60/60` aprobadas (`46.1s`, `maxDiffPixelRatio: 0.001`) | Paridad pixel a pixel verificada |

### Reducción de pantallas monolíticas principales
- `src/pages/PredictEvening.jsx`: `1,183` -> **`564` líneas** (extraídos `todayCache.js` y 6 subcomponentes en `src/components/today/`)
- `src/pages/StationDataExplorer.jsx`: `1,007` -> **`262` líneas** (extraídos `csvExport.js` y 7 subcomponentes en `src/components/explorer/`)
- `src/pages/MantaroMapPage.jsx`: `742` -> **`248` líneas** (extraídos `mapLayers.js` y 4 subcomponentes en `src/components/map/`)
- `src/pages/SettingsPage.jsx`: `440` -> **`177` líneas** (extraídos `SwitchControl`, `SegmentedControl` y 3 subcomponentes en `src/components/settings/`)
- `src/components/ImmersiveReader.jsx`: `443` -> **`367` líneas** (extraído `useDialogLifecycle.js` y reutilizado `SegmentedControl`)

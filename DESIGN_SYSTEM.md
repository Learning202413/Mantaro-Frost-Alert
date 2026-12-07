# Sistema Visual — Mantaro Frost Alert

**Valores aprobados. Solo modificar bajo petición explícita del usuario.**

Este documento es la referencia oficial de colorimetría, tipografía y accesibilidad de **Mantaro Frost Alert** (diseñado para agricultores del Valle del Mantaro bajo luz solar intensa y pantallas móviles). Ningún componente debe definir valores de color, familias tipográficas ni tamaños fuera de `frontend/src/styles/tokens.css` y `frontend/src/index.css`.

---

## 1. Tokens de Color (`frontend/src/styles/tokens.css`)

### Marca y neutros

| Token CSS | Valor | Utilidad Tailwind | Uso aprobado |
| :--- | :--- | :--- | :--- |
| `--color-brand` | `#1D4E7A` | `brand` | Azul andino: acciones principales, enlaces, menú activo, íconos de marca y foco visible |
| `--color-brand-hover` | `#173F63` | `brand-hover` | Estados `:hover` y `:active` sobre `--color-brand` |
| `--color-brand-soft` | `#E4EEF6` | `brand-soft` | Azul escarcha: selección, fondos suaves y banners informativos |
| `--color-bg` | `#F6F1E7` | `bg` | Paja de ichu: fondo general de página y bloques secundarios |
| `--color-surface` | `#FFFFFF` | `surface` | Tarjetas, tablas, encabezado y barra lateral |
| `--color-text` | `#2A2118` | `ink` | Tierra oscura: texto principal |
| `--color-text-muted` | `#5E5144` | `ink-muted` | Tierra media: texto secundario y etiquetas de apoyo |
| `--color-border` | `#D9CFBE` | `line` | Tierra clara: bordes de `1px` y divisiones |

### Semáforo de riesgo de helada (USO EXCLUSIVO para estado de riesgo)

| Estado | Sólido | Fondo | Texto | Ícono obligatorio | Palabra |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Sin riesgo (`> 2.0 °C`) | `--risk-ok-solid` (`#217A47`) | `--risk-ok-bg` (`#E2F2E7`) | `--risk-ok-text` (`#14502E`) | Check-círculo (`CheckCircle2`) | Sin riesgo |
| Precaución (`<= 2.0 °C`) | `--risk-warn-solid` (`#F2B01E`) | `--risk-warn-bg` (`#FFF0C7`) | `--risk-warn-text` (`#5C3A00`) | Triángulo de alerta (`AlertTriangle`) | Precaución |
| Helada probable (`<= 1.0 °C`) | `--risk-danger-solid` (`#C62828`) | `--risk-danger-bg` (`#FBE0DC`) | `--risk-danger-text` (`#7F1717`) | Copo de nieve (`Snowflake`) | Helada probable |

### Regla de texto sobre fondos sólidos
- Sobre `--risk-ok-solid`, `--risk-danger-solid` y `--color-brand`: usar `#FFFFFF` (`--color-surface`).
- Sobre `--risk-warn-solid`: usar `--color-text` (`#2A2118`). **Nunca usar blanco sobre amarillo.**

---

## 2. Tipografía

- **Familia única:** `"Atkinson Hyperlegible Next", system-ui, -apple-system, "Segoe UI", sans-serif`
- **Autoalojamiento:** paquete `@fontsource/atkinson-hyperlegible-next` (solo pesos `400` y `700`, `font-display: swap`). Prohibido usar CDN de Google Fonts.
- **Prohibición de monoespaciada:** no usar `font-mono` ni fuentes monoespaciadas en números, badges, coordenadas ni métricas.
- **Prohibición de mayúsculas extendidas:** no usar `uppercase` ni `tracking-wide` / `tracking-wider`. Escribir en formato normal (primera letra mayúscula).

### Escala fija (mobile-first)

| Rol | Utilidad Tailwind | Tamaño | Peso | `line-height` |
| :--- | :--- | :--- | :--- | :--- |
| Dato principal (temperatura) | `text-temp` | `52px` | `700` | `1.1` |
| Título de página | `text-page` | `28px` | `700` | `1.2` |
| Subtítulo / título de tarjeta | `text-card` | `20px` | `700` | `1.3` |
| Cuerpo (base de `<body>`) | `text-body` | `18px` | `400` | `1.5` |
| Apoyo / etiquetas (mínimo absoluto) | `text-label` | `14px` | `400` | `1.4` |

---

## 3. Reglas de Uso y Accesibilidad

1. **Sin hex ni rgb en componentes:** todo color se consume desde tokens CSS o utilidades Tailwind mapeadas en `@theme inline` (`frontend/src/index.css`).
2. **Semáforo exclusivo de riesgo:** verde, amarillo y rojo se usan únicamente para indicar riesgo de helada. Los chips técnicos del encabezado (`BD`, `IA`), la marca, los botones y los íconos decorativos usan tokens neutros o de marca (`brand`).
3. **Información de riesgo redundante:** todo indicador de riesgo combina **color + ícono + palabra** (nunca solo color). En el mapa Leaflet, cada estado tiene forma, ícono y color diferenciados.
4. **Contraste y legibilidad:** contraste mínimo `4.5:1` en todo texto. No usar grises fríos ni `opacity` para atenuar texto.
5. **Foco e interacción:** anillo de foco visible de `3px` con `--color-brand` y `offset` de `2px` en todo elemento interactivo (`:focus-visible`). Áreas táctiles de al menos `44x44px` (`min-h-11 min-w-11`).
6. **Superficies limpias:** sin modo oscuro, sin gradientes y sin sombras decorativas.

---

## 4. Reglas de UX

**Usuario:** agricultor del Valle del Mantaro, sin conocimientos técnicos, que usa celular de gama media/baja, a veces bajo sol y con internet débil.

1. **Móvil primero:** diseñar desde `360 px` de ancho y escalar a escritorio.
2. **Una pantalla = una pregunta principal.** La respuesta debe entenderse en 3 segundos.
3. **Lenguaje del campo:** prohibido mostrar siglas o términos técnicos al agricultor (`TT`, `HR`, `RF`, `EMA`, `ML`, `BD`, `IA`, `ms`, `UBIGEO`, `PostgreSQL`, "corte vespertino", "modelo dual", "geovisualizador"). Los datos técnicos solo existen en el "Modo técnico".
4. **Formatos únicos en toda la app:** decimal con punto (`1.2 °C`), fecha `dd/mm/aaaa` o `"dom 6 dic"`, hora de 12 h con `"p. m."` / `"a. m."`, zona horaria de Perú (`America/Lima`).
5. **Nunca truncar con `"…"` información importante.** Los textos se parten en varias líneas.
6. **Mayúsculas:** solo la primera letra de cada título/etiqueta (sin Title Case).
7. **Todo riesgo se comunica con color + icono + palabra.**
8. **Todo dato debe tener su unidad y su hora de actualización cuando aplique.**
9. **Estados obligatorios en cada pantalla:** cargando (esqueleto), vacío, error con mensaje humano y acción para reintentar, y sin conexión.
10. **Umbrales centralizados:** los umbrales de riesgo (`≤1 °C` helada probable, `≤2 °C` precaución, `>2 °C` sin riesgo) viven en **UNA sola constante central**; no los dupliques ni los cambies.
11. **Accesibilidad táctil y visual:** áreas táctiles mínimas `44x44 px`, foco visible, contraste mínimo `4.5:1`.
12. **Límite de alcance:** no cambies lógica de negocio, endpoints ni base de datos salvo que el prompt lo indique expresamente. Si algo requiere cambiar el backend, detente y avisa antes.

---

## 5. Identidad

- **Nombre oficial:** **QASA WILLAY** (excepción explícita de mayúsculas únicamente para el nombre de marca; escribirlo directamente en mayúsculas sin usar `text-transform: uppercase`). Subtítulo de marca: `Alertas para el campo`.
- **Diferenciación geográfica:** `"Valle del Mantaro"` designa el ámbito geográfico y se mantiene intacto; no forma parte del nombre de la marca.
- **Archivos de logo e íconos (`frontend/public/brand/`):**
  - Logos transparentes (ficha completa sin marco ni contenedor adicional): `logo-qasa-willay-512.png`, `logo-qasa-willay-192.png`, `logo-qasa-willay-96.png`.
  - Favicons simplificados (uso exclusivo para íconos `< 48 px` en pestaña/marcadores): `favicon.ico`, `favicon-32.png`, `favicon-16.png`.
  - Íconos PWA y Apple Touch (`frontend/public/manifest.webmanifest` e `index.html`): `apple-touch-icon-180.png`, `icon-192.png`, `icon-512.png`, `icon-512-maskable.png`.
- **Reglas de uso del logo:**
  - Tamaño mínimo en interfaz: `32 px` (`56×56 px` en barra lateral de escritorio, `40×40 px` en encabezado móvil), siempre con `object-fit: contain`.
  - No recolorear, no estirar, no aplicar sombras ni envolver con fondos o bordes extra.
  - Cuando el texto `"QASA WILLAY"` acompaña al logo, usar `alt=""` en la imagen; si aparece solo, usar `alt="QASA WILLAY"`.

---

## 6. Movimiento

El movimiento comunica estado (apareció, se abrió, se guardó, cambió el riesgo) sin adornos permanentes ni librerías externas. Todo el sistema se implementa con CSS nativo y utilidades propias (`frontend/src/styles/tokens.css`, `frontend/src/index.css` y `frontend/src/utils/motion.js`).

### Tokens de duración, curva y escalonamiento (`frontend/src/styles/tokens.css`)
- `--dur-fast: 120ms;` — micro-interacciones (`:active`, foco visible, botón, interruptor)
- `--dur-base: 200ms;` — acordeones, modales de escritorio, barra activa de navegación, colapso al eliminar
- `--dur-slow: 320ms;` — entrada escalonada de bloques principales
- `--ease-out: cubic-bezier(.2, .8, .2, 1);` — curva estándar de entrada y transición
- `--ease-in: cubic-bezier(.4, 0, 1, 1);` — curva corta de salida (`150ms`)
- `--stagger: 60ms;` — desfase entre bloques principales en cascada
- **Excepciones controladas:** conteo numérico de temperatura en **Hoy** (`600ms` ease-out) y `flyTo` del mapa Leaflet (`800ms`).

### Reglas invariables
- Solo animar `transform` y `opacity`. Excepciones permitidas: `grid-template-rows` en acordeones/colapsos y `stroke-dashoffset` en íconos SVG.
- Prohibido: degradados animados (incluido *shimmer*), sombras animadas (`box-shadow`), *glow*, `blur` animado, *parallax*, partículas, bucles infinitos (salvo el pulso de opacidad `1 -> 0.55 -> 1` de los *skeletons*) y librerías externas de animación.
- No dejar `will-change` permanente; activarlo solo mientras dura la transición/animación y limpiarlo al terminar (`onAnimationEnd`).
- El contenido debe permanecer legible e interactivo desde el primer instante.

### Inventario por pantalla
- **Global (`MainLayout`, `Sidebar`, `Header`, `Button`, `Modal`):**
  - Crossfade entre pantallas (`150ms` con `View Transitions API` en `<main>` y respaldo `.page-crossfade`).
  - Barra lateral de escritorio: entrada del logo una vez por sesión (`opacity` + `scale .9 -> 1`, `400ms`) y barra activa izquierda de `4px` deslizada con `translateY` (`200ms`).
  - Barra inferior móvil: ícono activo con `-2px` en Y + píldora suave con `scale .9 -> 1` (`120ms`).
  - Botones y tarjetas interactivas: elevación suave (`translateY(-2px)` + borde marca) solo dentro de `@media (hover: hover)`, pulsado `:active scale(.98)` (`120ms`) y foco visible con transición de `120ms`.
  - Modales: backdrop fade `150ms`; diálogo escritorio (`opacity + scale .98 -> 1`, `200ms`), *bottom sheet* móvil (`translateY 100% -> 0`, `280ms`) y salida de `150ms`.
  - Botón **Actualizar**: ícono gira a `1 vuelta / 800ms` mientras carga; `"Actualizado hace ..."` aparece con fade al terminar.
- **Hoy (`PredictEvening`):**
  - Entrada escalonada (`opacity + translateY 8px -> 0`, `320ms`, `--stagger`, máx. 6 bloques).
  - Ícono de estado: **Sin riesgo** dibuja círculo (`450ms`) + marca (`300ms`) con `stroke-dashoffset`; **Helada probable** gira copo `-30° -> 0°` (`400ms`) y pulsa borde 2 veces (`scale 1 -> 1.03` vía `::after`); **Precaución** hace sacudida corta (`±8°`, `400ms`, 1 vez).
  - Temperatura mínima: conteo `0 -> valor` en `600ms` solo en la primera carga de sesión o al cambiar de zona (con `aria-label` del valor final); va directo al valor si proviene de caché *offline* o movimiento reducido.
  - Acordeones (*Qué hacer*, *¿Por qué lo decimos?* móvil, glosario): `grid-template-rows: 0fr -> 1fr` (`200ms`) + rotación de flecha `180°`.
  - Copiar resumen WhatsApp: ícono `Check` (`scale-in 160ms`), texto `"Resumen copiado"` por `2 s` con región `aria-live="polite"`.
- **Mapa (`MantaroMapPage`):**
  - Entrada escalonada de tarjetas resumen, mapa y ficha; pines iniciales en cascada (`-6px -> 0`, `40ms` entre sí); aro de selección pulsa una vez; `flyTo` de `0.8s` (`800ms`); crossfade de `150ms` en la ficha de zona.
- **Historial (`PredictionHistory` y `PredictionTable`):**
  - Cascada en las primeras 8 tarjetas visibles (`IntersectionObserver`), contadores resumen siempre estáticos, colapso + fade (`200ms`) al eliminar mostrando `"Deshacer"`, acordeón en `"Ver más"`.
- **Cómo funciona, Más y Modo técnico:**
  - Entrada escalonada de secciones (`<= 6`), acordeones con `grid-template-rows` en detalles técnicos y zonas excluidas, *skeletons* de opacidad pura (`1.2s`).
  - El interruptor accesible **"Reducir animaciones"** vive ahora en **Ajustes** (`/ajustes`).

### Accesibilidad y movimiento reducido
- Se respeta `@media (prefers-reduced-motion: reduce)`, se activa automáticamente modo ligero cuando `navigator.deviceMemory <= 2` y existe el interruptor **"Reducir animaciones"** (guardado en `qasa-willay:settings` y clase `<html class="motion-reduced">`, con prioridad sobre todo lo demás).
- En modo reducido: sin desplazamientos, sin conteo numérico, sin pulsos de borde ni skeletons, `setView(..., { animate: false })` en Leaflet y únicamente transiciones de `opacity` de máximo `100ms`.

---

## 7. Tema oscuro

Soporte explícito mediante `:root[data-theme="dark"]` en `frontend/src/styles/tokens.css`, `color-scheme: light | dark` y actualización dinámica de `<meta name="theme-color">` (`#1D4E7A` en claro, `#17130F` en oscuro). En modo `Automático` sigue a `prefers-color-scheme: dark` en vivo.

### Tokens oscuros aprobados
- **Superficies y texto:** `--color-bg: #17130F`, `--color-surface: #211B15`, `--color-border: #3B3228`, `--color-border-strong: #8C7B68` (claro `#8E7D6A`, contraste `>= 3:1` para campos y botones), `--color-text: #F3ECDF`, `--color-text-muted: #BFB2A1`, `--color-backdrop: rgba(8, 6, 4, 0.75)`.
- **Marca (`--color-brand` vs `--color-brand-ink`):**
  - `--color-brand: #2F6EA5` (`--color-brand-hover: #3B7FBF`, `--color-brand-soft: #1E3448`) queda reservado exclusivamente para rellenos de botones, barras activas y avisos de marca con texto blanco (`--color-on-brand: #FFFFFF`).
  - `--color-brand-ink` (`#1D4E7A` en claro, `#8FBDE8` en oscuro) es obligatorio para usar la marca como **texto, enlaces, ítem activo o icono** sobre superficies.
- **Semáforo oscuro:**
  - Sin riesgo: `--risk-ok-bg: #12301F`, `--risk-ok-solid: #3DAE72`, `--risk-ok-text: #9BE3B8`.
  - Precaución: `--risk-warn-bg: #3A2D0B`, `--risk-warn-solid: #F2B01E`, `--risk-warn-text: #FFD87A` (sobre `--risk-warn-solid` usar siempre `--color-on-warn: #2A2118`).
  - Helada probable: `--risk-danger-bg: #3D1715`, `--risk-danger-solid: #FF7A70`, `--risk-danger-text: #FFB4AE`.
- **Mapa (Leaflet) y logo:**
  - Solo `.leaflet-tile-pane` de las vistas `Estándar` (`osm`) y `Relieve` (`topo`) reciben `filter: invert(1) hue-rotate(180deg) brightness(0.85) contrast(0.9)` en oscuro; **nunca** `Satelital` ni los marcadores. Popups, tooltips y controles usan `--color-surface` y `--color-text`.
  - El logo `QASA WILLAY` no se invierte ni filtra; en oscuro lleva `outline: 1px solid var(--color-border)`.

---

## 8. Mano dominante

Controlado mediante `html[data-hand="right" | "left"]` con cambio instantáneo (sin animación) y sin `dir="rtl"`:

- **Escritorio y tablet (`>= 768 px`):** en `data-hand="left"`, la barra lateral pasa al borde derecho (`flex-direction: row-reverse` en `.qw-app-shell`), su línea divisoria y el indicador activo de `4 px` pasan al borde opuesto.
- **Celular (`< 768 px`) y acciones:** `.qw-mobile-nav` invierte visualmente el orden (`Más, Historial, Mapa, Hoy`) manteniendo el orden lógico del DOM para tabulación y lectores de pantalla (`Saltar al contenido` al inicio); `.qw-page-header`, `.qw-page-actions`, `.qw-action-group` y `.qw-reader-controls` alinean las acciones principales hacia la mano izquierda y el control de zoom de Leaflet pasa a `topleft`.
- Los íconos direccionales (flechas, chevrons de acordeón) nunca se espejan.

---

## 9. Lector inmersivo

Servicio desacoplado (`frontend/src/services/speech.ts`) sobre `window.speechSynthesis` con prioridad de voz en español (`es-PE`, `es-419`, `es-MX`, `es-US`, `es-ES`, cualquier `es-*`), reproducción frase por frase (`Lenta 0.8`, `Normal 1.0`, `Rápida 1.2`) y guion natural (`frontend/src/utils/lecturaVoz.ts`) generado desde los datos mostrados en **Hoy**.

- **Tamaños de lectura (`data-reader-size`):** `--reader-size-normal: 20px`, `--reader-size-large: 28px`, `--reader-size-xlarge: 36px`, `line-height: 1.6`, ancho máximo `60ch`, alineado a la izquierda en `Atkinson Hyperlegible Next`.
- **Controles:** botón **"Escuchar"** (`>= 48 px`) en **Hoy** y en el modal de detalles; barra inferior en Modo lectura con botones de mínimo `56 px` (`Anterior`, `Reproducir/Pausar`, `Siguiente`), selector de velocidad, barra de progreso `"Frase X de N"`, resaltado opcional (`--color-brand-soft`) y detención automática al cerrar o cambiar de pantalla.
- **Estados:** cargando voces, sin voz española instalada (mantiene lectura visual completa), error de reproducción y sin pronóstico disponible. No implementa ni promete voz en quechua.

---

## 10. Ajustes

Ruta `/ajustes` (accesible debajo de `Modo técnico` en la barra lateral y dentro de `Más` en móvil) respaldada por `SettingsContext` + `useSettings` y persistida en `localStorage` bajo la clave `"qasa-willay:settings"`:

- **Esquema versionado:** `{ v: 1, theme: "auto" | "light" | "dark", hand: "right" | "left", reader: { enabled: true, rate: "normal" | "slow" | "fast", size: "normal" | "large" | "xlarge", highlight: true }, reduceMotion: false }`.
- **Valores por defecto:** `theme: "auto"`, `hand: "right"`, `reader: { enabled: true, rate: "normal", size: "normal", highlight: true }`, `reduceMotion: false`.
- **Hidratación sin destello:** script inline en `<head>` de `frontend/index.html` lee `"qasa-willay:settings"` antes de cargar React y fija `data-theme`, `data-hand`, `data-reader-size`, `color-scheme`, `<meta name="theme-color">` y `.motion-reduced`.
- Cada cambio aplica al instante sin botón `"Guardar"` con aviso breve `"Guardado"` (`aria-live="polite"`) y confirmación antes de `"Restablecer ajustes"`.

# QASA WILLAY — PWA Instalable y APK Android (TWA)

Guía operativa para generar, firmar, verificar y publicar el APK de QASA WILLAY usando PWABuilder sobre el sitio desplegado en Cloudflare Pages (`https://mantaro-frost-alert.pages.dev`).

---

## 1. Principio clave (qué es el APK)

El APK generado con PWABuilder es una **Trusted Web Activity (TWA)**: un contenedor Android liviano que abre `https://mantaro-frost-alert.pages.dev/?source=pwa` en modo independiente (`standalone`).

- **Todos los cambios de interfaz, texto, cálculos o correcciones se hacen en el frontend web** (`frontend/src/`) y se despliegan automáticamente en Cloudflare Pages al subir a GitHub.
- Los usuarios con el APK instalado **reciben los cambios de la app sin reinstalar el APK** (a través del Service Worker en el siguiente arranque o pulsando **Actualizar** en el banner).
- Solo se vuelve a generar o distribuir un APK nuevo si cambia la identidad Android (nombre del paquete, firma, ícono del lanzador o configuración TWA nativa).

---

## 2. Requisitos previos antes de generar el APK

1. Tener desplegada la versión más reciente del frontend en `https://mantaro-frost-alert.pages.dev`.
2. Verificar en producción que respondan sin error (`200 OK`):
   - `https://mantaro-frost-alert.pages.dev/manifest.webmanifest` (`Content-Type: application/manifest+json`)
   - `https://mantaro-frost-alert.pages.dev/sw.js` (`Cache-Control: no-cache`)
3. Tener un celular Android (Chrome 90 o superior) o lector de archivos para probar el APK antes de publicarlo.

---

## 3. Cómo generar el APK en PWABuilder (paso a paso)

1. Abre [https://www.pwabuilder.com](https://www.pwabuilder.com).
2. Ingresa la URL definitiva: `https://mantaro-frost-alert.pages.dev` y pulsa **Start**.
3. Verifica en el reporte de PWABuilder que **Manifest**, **Service Worker** e **HTTPS/Security** aparezcan en verde.
4. Pulsa **Package for stores** y selecciona **Android**.
5. Configura los datos principales:
   - **Package ID:** por ejemplo `pe.mantaro.qasawillay` (no lo cambies en versiones futuras o Android no permitirá actualizar encima).
   - **App name:** `QASA WILLAY`
   - **Short name:** `Qasa`
   - **Host:** `mantaro-frost-alert.pages.dev`
   - **Start URL:** `/?source=pwa`
   - **Display mode:** `standalone`
   - **Status bar / Splash color:** `#1D4E7A` / `#F6F1E7`
   - **Signing key:** elige **New** en la primera versión (o **Use mine** en futuras versiones si reutilizas tu `.keystore`).
6. Descarga el paquete ZIP generado por PWABuilder. Dentro encontrarás:
   - El archivo `.apk` firmado (para distribución directa fuera de Play Store)
   - El archivo `assetlinks.json` (Digital Asset Links)
   - El archivo de llave (`.keystore` / `signing.keystore`) y el archivo con la contraseña y alias (`signing-key-info.txt`)

### Configurar `assetlinks.json` (para ocultar la barra de Chrome en el APK)

1. Copia el archivo `assetlinks.json` que entregó PWABuilder a:
   `frontend/public/.well-known/assetlinks.json`
2. Sube el cambio a GitHub para que Cloudflare Pages lo sirva en `https://mantaro-frost-alert.pages.dev/.well-known/assetlinks.json` con `Content-Type: application/json`.

---

## 4. Dónde guardar la llave de firma (CRÍTICO)

**NUNCA subas el archivo `.keystore` / `.jks` ni sus contraseñas al repositorio GitHub** (`.gitignore` ya ignora `*.keystore`, `*.jks`, `*.p12` y `signing-key-info.txt`).

Guarda esos archivos en al menos dos ubicaciones privadas y seguras:
1. Un gestor de contraseñas o bóveda cifrada del equipo (Bitwarden / 1Password / Google Drive privado con acceso restringido).
2. Una copia física cifrada o disco local de respaldo fuera del repositorio (ej. `~/Documentos/Qasa-Signing-Backup/`).

Si pierdes la llave o su contraseña, Android rechazará cualquier actualización futura del APK firmada con otra llave y obligará al usuario a desinstalar la versión anterior.

---

## 5. Cómo publicar una versión en `/descargar`

Cada vez que generes o actualices un `.apk` para distribuir directamente en la web:

```bash
cd frontend
npm run publish:apk -- ../ruta/al/Qasa-signed.apk --version 1.0.0
```

Este comando:
1. Valida que el archivo `.apk` exista y que `--version` tenga formato `X.Y.Z`.
2. Copia el binario a `frontend/public/descargas/Qasa.apk`.
3. Calcula tamaño en bytes (`sizeBytes`), fecha actual (`date`), `versionCode` incremental y huella `sha256`.
4. Escribe `frontend/public/descargas/version.json`.
5. Al hacer commit y push de `public/descargas/Qasa.apk` y `public/descargas/version.json`, Cloudflare Pages activa automáticamente la descarga en `https://mantaro-frost-alert.pages.dev/descargar`.

*(Nota: si se actualiza solo una corrección web que no requiera nuevo APK, NO ejecutes `publish:apk`; basta con subir el código web).*

---

## 6. Limitaciones conocidas

- **Cloudflare Pages límite por archivo:** Cloudflare Pages admite archivos estáticos de hasta **25 MiB** por archivo. Un APK TWA de PWABuilder pesa normalmente ~2–4 MB, muy por debajo del límite; nunca agregues binarios pesados dentro de `public/descargas/`.
- **Notificaciones Push en TWA:** la estructura base del Service Worker (`frontend/src/sw.js`) ya está preparada para `injectManifest`, pero la suscripción y el evento `push` se implementarán en su fase dedicada.
- **Instalación fuera de Play Store (APK directo):** Android muestra un aviso estándar de "app de origen desconocido" al instalar desde Chrome. La página `/descargar` incluye la guía paso a paso y la verificación SHA-256 para dar confianza al agricultor.
- **iPhone / iOS:** Apple no instala APK; la página `/descargar` detecta iOS y muestra la instrucción para instalar la PWA desde Safari (**Compartir > Agregar a inicio**).
- **Conexión inicial offline:** el usuario debe abrir la app al menos una vez con internet para que el Service Worker instale el App Shell y guarde el último pronóstico por zona localmente.

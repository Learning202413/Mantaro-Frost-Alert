# Regla Operativa — PWA y APK Android (TWA)

- El APK de QASA WILLAY distribuido desde `/descargas/Qasa.apk` es exclusivamente un contenedor **TWA (Trusted Web Activity)** que abre `https://mantaro-frost-alert.pages.dev/?source=pwa`.
- Todos los cambios funcionales, visuales, de modelos, textos o correcciones de la aplicación se realizan en el **frontend web** (`frontend/src/`) y se despliegan automáticamente en Cloudflare Pages sin requerir reinstalar el APK.
- Nunca subas archivos `.keystore`, `.jks`, `.p12`, certificados privados ni contraseñas de firma al repositorio.
- Nunca modifiques la configuración de despliegue automático de Cloudflare Pages ni caches archivos `/descargas/*.apk` o endpoints de escritura (`POST`/`PUT`/`DELETE`) en el Service Worker (`frontend/src/sw.js`).

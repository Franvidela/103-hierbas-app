# Flauta Traversa · Método

Método interactivo para aprender flauta traversa: teoría, digitación, afinador, metrónomo, rutinas y canciones. Funciona sin conexión, sin cuentas y sin dependencias externas; la flauta y los sonidos se sintetizan con la Web Audio API.

## Qué incluye

- **10 capítulos de teoría** (con 30 secciones): conocimiento del instrumento, postura, embocadura, respiración, primeras notas, lectura, escalas, articulación, afinación y errores típicos.
- **25 notas** (MIDI 60–84, Do4 a Do6) con nombre, solfa y digitación.
- **10 canciones** tradicionales y de dominio público, con melodía y digitación.
- **5 ejercicios** de práctica guiada.
- **Rutina diaria de 5 pasos** (calentamiento, notas largas, cambios de nota, una melodía y enfriamiento).
- **Afinador** y **metrónomo** con sonido sintetizado.
- **Progreso local** en `localStorage` (clave `flauta.v1`): capítulos, minutos, rutina y ejercicios.
- **PWA instalable** con manifest, service worker e iconos; también se puede empaquetar como IPA desde `mobile/`.

## Cómo usar la app web

1. Abre `flauta/index.html` con un navegador moderno (Chrome, Edge, Firefox o Safari).
2. Si el navegador bloquea el audio o el almacenamiento local al abrir con `file://`, sirve la carpeta con un servidor local:

   ```powershell
   python -m http.server 8765 --directory flauta
   ```

   Y entra en <http://127.0.0.1:8765>.

El audio se activa con el primer toque o clic, como exigen los navegadores móviles. No hace falta internet.

## Estructura

```
index.html            Interfaz (sin dependencias)
styles.css            Estilos y diseño adaptable
data.js               Dataset: CHAPTERS, NOTES, SONGS, ROUTINE, EXERCISES, SOURCES
js/core.js            Utilidades y tabla de notas
js/views.js           Vistas de teoría, canciones y ejercicios
js/practice.js        Práctica, afinador y metrónomo
js/progress.js        Progreso y localStorage
manifest.webmanifest  Instalación como PWA
sw.js                 Service worker: uso sin conexión
icons/                Iconos PWA/iOS (192, 512, 1024, maskable, apple-touch)
icon.svg              Ícono SVG
scripts/sync_android.ps1  Copia la app web dentro del proyecto Android
android/              Proyecto Android (WebView + assets/www)
```

## Versión Android

El APK listo para instalar está en `dist\\Flauta-Traversa-1.0.apk` y también en
`Desktop\\Apk\\Flauta-Traversa-1.0.apk` (Android 8.0 o superior).

1. Copia el APK al teléfono (cable, Google Drive, correo…).
2. Ábrelo y acepta instalar desde origen desconocido si el sistema lo pide.
3. La app aparece como **Flauta Traversa** y funciona sin conexión.

La app es un envoltorio nativo (WebView) con la interfaz y los **25 archivos de assets** dentro del APK: no pide permiso de internet y guarda el progreso en el propio dispositivo.

### Compilar el APK

Requisitos: JDK 17+ y Android SDK 34 (Android Studio sirve). Desde `flauta/`:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\\sync_android.ps1
cd android
.\\gradlew.bat clean assembleRelease
```

El APK queda en `android\\app\\build\\outputs\\apk\\release\\app-release.apk`. El script `sync_android.ps1` limpia los assets anteriores antes de copiar `index.html`, `styles.css`, `data.js`, `icon.svg`, `manifest.webmanifest`, `sw.js`, `js/` e `icons/`, así no quedan archivos obsoletos dentro del APK.

La firma usa `android\\keystore.properties` (clave local de uso personal). Es una clave local: consérvala si quieres instalar actualizaciones sobre la misma app. Para publicar en Google Play debes usar tu propia clave y subir un `.aab`.

## Versión iPhone y iPad (iOS)

iOS no instala APK. Hay dos caminos:

- **PWA instalable** (gratis, sin Mac): publica la carpeta `site/flauta/` en cualquier hosting HTTPS (GitHub Pages, Netlify, Cloudflare Pages) y desde Safari elige *Compartir → Añadir a pantalla de inicio*. Queda con su icono propio y funciona sin conexión.
- **IPA nativo**: `mobile/` contiene el proyecto Capacitor. Se compila con `bash mobile/build-ios.sh flauta` en un Mac, o en la nube con el flujo `.github/workflows/ios.yml`. Para instalarlos hay que firmarlos con Sideloadly/AltStore (Apple ID gratis, 7 días) o con una cuenta de Apple Developer.

## Fuentes

- *Esfera Musical — Cómo tocar la flauta traversa: embocadura y primeras notas*.
- *Esfera Musical — Notas y digitación de la flauta traversa*.
- *FluteTunes — Basic Flute Fingerings*.
- *The Woodwind Fingering Guide — Basic Fingering Chart for Flute and Piccolo*.
- *Yamaha — Fingering diagrams for the flute*.
- *National Flute Association — Basic Flute Fingering Chart*.
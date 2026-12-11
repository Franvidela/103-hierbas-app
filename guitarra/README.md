# Guitarra paso a paso

App en español para aprender guitarra desde cero: **teoría, técnica y práctica** en una sola ruta. Funciona sin conexión, sin cuentas y sin dependencias externas. El sonido de la guitarra se sintetiza con la Web Audio API (cuerda pulsada tipo Karplus–Strong), así que no necesita archivos de audio.

## Qué incluye

- **Ruta de 10 capítulos de teoría**: partes del instrumento, afinación, postura, notas del mástil, tablatura, primeros acordes, cambios, ritmo, escalas y método de estudio.
- **Mástil interactivo** de seis cuerdas y doce trastes: toca cualquier traste para oír la nota y ver su nombre.
- **Afinador** con cuerdas de referencia, detección automática por micrófono y aguja de cents.
- **39 acordes** con diagramas, notas, fórmula, digitación, consejos y sonido.
- **6 escalas** (mayor, menor natural, pentatónicas, blues y dórica) en las doce tonalidades, con posiciones sobre el mástil.
- **Entrenador de cambios de acorde** de un minuto, con tempo, compás, pulso y récord personal.
- **Metrónomo** de 40 a 208 BPM, compases de 2, 3, 4 y 6 tiempos y *tap tempo*.
- **6 patrones de rasgueo** con reproducción de ejemplo y guía de práctica.
- **7 riffs guiados** nota por nota (cromatismo, pentatónica, melodías y blues) con precisión y récord.
- **7 canciones tradicionales** con progresiones, letra acordeada, tempo ajustable y reproducción.
- **Rutina diaria de 15 minutos** en cinco pasos, con temporizador y progreso.
- **Quiz de teoría** de 10 preguntas por ronda.
- **Progreso local**: capítulos, minutos, racha, rutina, afinaciones, cambios y récords en `localStorage` (clave `guitarra.v1`).
- **PWA instalable** con manifest, service worker e iconos; también se puede empaquetar como APK desde `android/`.

## Cómo usar la app web

1. Abre `guitarra/index.html` con un navegador moderno (Chrome, Edge, Firefox o Safari).
2. Si el navegador bloquea el audio, el micrófono o el almacenamiento local al abrir con `file://`, sirve la carpeta con un servidor local:

   ```powershell
   python -m http.server 8765 --directory guitarra
   ```

   Y entra en <http://127.0.0.1:8765>.

El audio se activa con el primer toque o clic, como exigen los navegadores móviles. El micrófono solo se enciende cuando pulsas **Activar micrófono** y la app no graba ni envía audio. No hace falta internet.

## Controles y flujo

### Afinador

- Pulsa una cuerda (`6.ª` a `1.ª`) para oír la referencia y seleccionarla.
- **Detección automática** reconoce la cuerda que toques.
- **Activar micrófono** mide la altura real: si la aguja está a la izquierda, tensa; si está a la derecha, afloja.

### Acordes

- En **Acordes**, filtra por primeros, cejilla, séptimas, suspendidos o power chords.
- Toca un diagrama para ver las notas sobre el mástil, escucharlo y abrir el entrenador.
- En **Escalas**, elige tónica y tipo; los puntos dorados marcan la tónica.
- En **Técnica**, repasa postura, manos, rasgueo y calentamiento.

### Práctica

- **Rutina**: cinco pasos con temporizador de 15 minutos.
- **Acordes**: entrenador de cambios con dos acordes, tempo y compás.
- **Ritmo**: metrónomo y patrones de rasgueo.
- **Canciones**: progresiones con letra, tempo ajustable y reproducción.
- **Mástil**: mástil libre y riffs guiados nota por nota.
- **Más**: quiz, fuentes y acceso al progreso.

## Estructura

```
guitarra/
├─ index.html              Estructura de la app y navegación
├─ styles.css              Diseño adaptable, mástil, diagramas, afinador y componentes
├─ data.js                 Teoría, acordes, escalas, riffs, canciones, rutina, quiz y fuentes
├─ js/
│  ├─ core.js              Estado, fechas, audio de guitarra, navegación e iconos
│  ├─ guitar.js            Mástil, acordes, afinador, entrenador, riffs y canciones
│  ├─ views.js             Inicio, teoría, capítulos, acordes, escalas y técnica
│  ├─ practice.js          Práctica, metrónomo, rutina, quiz y acerca de
│  └─ progress.js          Progreso, eventos globales, reinicio y arranque
├─ icons/                  Iconos PWA/iOS generados
├─ icon.svg                Icono vectorial de la app
├─ manifest.webmanifest    Instalación como PWA
├─ sw.js                   Service worker para uso sin conexión
├─ android/                Envoltorio nativo y compilación del APK
└─ README.md
```

Los módulos se cargan en orden desde `index.html`; no hay compilación ni paquetes para la versión web.

## Accesibilidad

- HTML semántico, encabezados, regiones y navegación etiquetada.
- Trastes, acordes y cuerdas son botones o zonas táctiles con etiquetas.
- Región de estado para avisos y mensajes de la práctica.
- Foco visible, botones grandes y diseño adaptable a móvil.
- Respeta `prefers-reduced-motion`.
- El audio no es imprescindible para navegar, pero sí para el objetivo de la app.

## iPhone, iPad y Android

La app se puede instalar como **PWA** desde Safari o Chrome (*Compartir → Añadir a pantalla de inicio*) si se publica con HTTPS. El proyecto `mobile/` de la raíz permite compilar un **IPA** con Capacitor usando el identificador `cl.guitarra.pasoapaso`; la guía completa está en [`IOS.md`](../IOS.md).

### APK de Android

La carpeta `android/` contiene un envoltorio nativo mínimo: un `WebView` que sirve los archivos de la app desde `assets/www` bajo el origen ficticio `https://guitarra.local`. Así el progreso guardado en `localStorage` funciona igual que en un navegador y la app **no pide permiso de internet**. Solo declara el permiso de micrófono, que se solicita cuando activas el afinador por micrófono.

Requisitos: Android SDK con `build-tools 34.0.0` y `platform android-34`, más un JDK. El script los busca en `ANDROID_SDK_ROOT`, `ANDROID_HOME`, `%LOCALAPPDATA%\Android\Sdk` y `JAVA_HOME`. No usa Gradle.

```powershell
powershell -ExecutionPolicy Bypass -File guitarra\android\build.ps1
```

El script genera los iconos con `guitarra\android\make_icons.py`, compila con `aapt2 + javac + d8`, firma con `guitarra\android\guitarra.keystore` y deja el resultado en:

- `guitarra\android\Guitarra-paso-a-paso.apk`
- `guitarra\Guitarra-paso-a-paso.apk`
- `Guitarra-paso-a-paso.apk` en el escritorio

El APK usa el paquete `cl.guitarra.pasoapaso`, versión 1.0 (código 1), `minSdk 26` y `targetSdk 34`. Se puede instalar en cualquier Android 8.0 o superior.

## Créditos y fuentes

- **JustinGuitar — Beginner Guitar Course**: secuencia de acordes abiertos, cambios y ritmo.
- **Fender — How to Play Guitar**: postura, acordes y rasgueo.
- **Berklee Online — Guitar Basics**: tablatura, escalas y armonía aplicada.
- **Hal Leonard Guitar Method** (W. Schmid y G. Koch): método clásico de iniciación.
- **Wikipedia — Standard tuning** y **Guitar chord**: frecuencias, intervalos y diagramas.

Las posiciones de acordes y escalas son convenciones extendidas; algunos métodos proponen alternativas. Las canciones incluidas son melodías tradicionales o de dominio público.

## Limitaciones

- El sonido depende del dispositivo y del navegador. En móviles hay que tocar una vez antes de que suene.
- La síntesis de cuerda pulsada es una aproximación: no sustituye el timbre de una guitarra real.
- El micrófono necesita permiso del navegador y un entorno silencioso para afinar con precisión.
- El progreso se guarda solo en el navegador o teléfono donde se usa la app. No hay cuentas ni sincronización.
- La app es material didáctico y no sustituye a un profesor ni la práctica con una guitarra acústica.

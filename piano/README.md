# Piano paso a paso

App en español para aprender piano desde cero: **teoría, técnica y práctica** en una sola ruta. Funciona sin conexión, sin cuentas y sin dependencias externas. El piano se sintetiza con la Web Audio API, así que no necesita archivos de sonido.

## Qué incluye

- **Ruta de 10 capítulos de teoría**: el teclado, el pentagrama, pulso y compás, intervalos, escalas, acordes, tonalidad, pedales y método de estudio.
- **Piano interactivo** de una o dos octavas, con nombres de notas, pedal, cambio de octava y sonido sintetizado de piano.
- **Entrada por pantalla, teclado del computador o MIDI**: puntero y multitáctil, teclas `A`–`K` para las blancas, `W E T Y U O P` para las negras, `Mayús` para el pedal y conexión Web MIDI por USB.
- **Técnica guiada**: postura, posiciones de cinco dedos, escalas, arpegios, acordes y demostraciones con digitación.
- **8 ejercicios y 6 canciones** con reproducción de ejemplo, práctica nota por nota, precisión, récord y consejos.
- **Juego de lectura** en clave de Sol: 10 notas al azar, pistas y récord personal.
- **Metrónomo** de 40 a 208 BPM, compases de 2, 3, 4 y 6 tiempos, acento y *tap tempo*.
- **Rutina diaria de 15 minutos** en cinco pasos, con temporizador y progreso.
- **Quiz de teoría** de 10 preguntas por ronda.
- **Progreso local**: capítulos, minutos, racha, rutina, récords, piezas y mejores resultados en `localStorage` (clave `piano.v1`).
- **PWA instalable** con manifest, service worker e iconos; también se puede empaquetar como IPA desde `mobile/`.

## Cómo usar la app web

1. Abre `piano/index.html` con un navegador moderno (Chrome, Edge, Firefox o Safari).
2. Si el navegador bloquea el audio o el almacenamiento local al abrir con `file://`, sirve la carpeta con un servidor local:

   ```powershell
   python -m http.server 8765 --directory piano
   ```

   Y entra en <http://127.0.0.1:8765>.

El audio se activa con el primer toque o clic, como exigen los navegadores móviles. No hace falta internet.

## Controles

### Piano

| Entrada | Acción |
| --- | --- |
| Clic o toque en una tecla | Tocar la nota |
| `A S D F G H J K` | Blancas: Do, Re, Mi, Fa, Sol, La, Si, Do |
| `W E T Y U O P` | Negras de la octava |
| `;` y `'` | Continúan la escala cromática |
| `Mayús` (mantener) | Pedal de resonancia |
| `Esc` | Cerrar la hoja abierta |

En las hojas de ejercicios y canciones, las teclas del computador tocan el rango visible de esa hoja. Para notas fuera del rango se puede usar el teclado en pantalla, cambiar de octava o conectar un teclado MIDI.

### Práctica

- **Practicar**: escucha la nota objetivo y tócala en el teclado. La app marca aciertos y errores.
- **Escuchar**: reproduce la pieza completa con el tempo indicado.
- **Reiniciar**: vuelve a la primera nota sin borrar el récord.
- **Doble octava**: añade una octava grave a la reproducción.
- **Juego de lectura**: identifica la nota escrita en el pentagrama y tócala.

## Estructura

```
piano/
├─ index.html              Estructura de la app y navegación
├─ styles.css              Diseño adaptable, teclado, pentagrama y componentes
├─ data.js                 Teoría, técnica, ejercicios, canciones, rutina, quiz y fuentes
├─ js/
│  ├─ core.js              Estado, fechas, audio, reproducción, navegación e iconos
│  ├─ piano.js             Teclado, MIDI, piezas, práctica guiada y lectura
│  ├─ views.js             Inicio, teoría, capítulos y técnica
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
- Teclas del piano con `aria-label` y `aria-pressed`; se pueden activar con `Enter` o `Espacio`.
- Región de estado para avisos y mensajes de la práctica.
- Foco visible, botones grandes y diseño adaptable a móvil.
- Respeta `prefers-reduced-motion`.
- El audio no es imprescindible para navegar, pero sí para el objetivo de la app.

## iPhone, iPad y Android

La app se puede instalar como **PWA** desde Safari o Chrome (*Compartir → Añadir a pantalla de inicio*) si se publica con HTTPS. El proyecto `mobile/` de la raíz permite compilar un **IPA** con Capacitor usando el identificador `cl.piano.pasoapaso`; la guía completa está en [`IOS.md`](../IOS.md).

### APK de Android

La carpeta `android/` contiene un envoltorio nativo mínimo: un `WebView` que sirve los archivos de la app desde `assets/www` bajo el origen ficticio `https://piano.local`. Así el progreso guardado en `localStorage` funciona igual que en un navegador y la app **no pide permiso de internet**.

Requisitos: Android SDK con `build-tools 34.0.0` y `platform android-34`, más un JDK. El script los busca en `ANDROID_SDK_ROOT`, `ANDROID_HOME`, `%LOCALAPPDATA%\Android\Sdk` y `JAVA_HOME`. No usa Gradle.

```powershell
powershell -ExecutionPolicy Bypass -File piano\android\build.ps1
```

El script genera los iconos con `piano\android\make_icons.py` (opcional, ya están incluidos), compila con `aapt2 + javac + d8`, firma con `piano\android\piano.keystore` y deja el resultado en:

- `piano\android\Piano-paso-a-paso.apk`
- `piano\Piano-paso-a-paso.apk`
- `Piano-paso-a-paso.apk` en el escritorio

El APK usa el paquete `cl.piano.pasoapaso`, versión 1.0 (código 1), `minSdk 26` y `targetSdk 34`. Se puede instalar en cualquier Android 8.0 o superior.


## Créditos y fuentes

- **Open Music Theory**: escalas, intervalos, acordes, tonalidad y ritmo.
- **musictheory.net**: fundamentos del pentagrama, claves, figuras y compases.
- **Fundamentals of Piano Practice** (Chuan C. Chang): práctica por fragmentos, relajación y memoria muscular.
- **Hanon — The Virtuoso Pianist** (IMSLP): ejercicios clásicos de independencia, en dominio público.
- **Wikipedia — Equal temperament**: afinación temperada y las 12 notas por octava.

Las digitaciones son convenciones extendidas; algunos métodos proponen alternativas. Las canciones incluidas son melodías tradicionales o de dominio público.

## Limitaciones

- El sonido depende del dispositivo y del navegador. En móviles hay que tocar una vez antes de que suene.
- El teclado del computador cubre un rango limitado; para piezas más amplias conviene usar la pantalla, cambiar de octava o un teclado MIDI.
- El progreso se guarda solo en el navegador o teléfono donde se usa la app. No hay cuentas ni sincronización.
- La app es material didáctico y no sustituye a un profesor ni la práctica en un piano acústico.

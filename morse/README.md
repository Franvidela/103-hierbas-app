# Morse paso a paso

App en español para aprender código morse **de oído**, con una ruta progresiva, un entrenador que se adapta a tus fallos, un manipulador para practicar el envío y una referencia completa. Funciona sin conexión, sin cuentas y sin dependencias externas.

El material de partida es el PDF `CODIGOS` (alfabeto morse, alfabeto fonético y 56 señales Q), ampliado con prosignos, abreviaturas de radio, informe RST, historia, método de estudio y tiempos de transmisión.

## Qué incluye

- **Ruta de 15 lecciones en 5 etapas**, basada en el método Koch:
  1. **Oído**: primeras letras a velocidad real, sin contar puntos.
  2. **Alfabeto**: el resto de las letras internacionales.
  3. **Español**: CH (`----`) y Ñ (`--.--`).
  4. **Números**: del 1 al 0.
  5. **Radio**: puntuación esencial, SOS y prosignos.
- **Audio generado con Web Audio API**: tono sinusoidal limpio, sin archivos de sonido. Velocidad de carácter independiente de la velocidad efectiva (tiempos Farnsworth).
- **Entrenador** con cinco formas de practicar: escuchar y elegir, escuchar y escribir, leer el patrón, copiar grupos y modo mixto. Conjuntos: lo aprendido, alfabeto, números, signos, todo o tus caracteres más débiles.
- **Manipulador** de tecla recta: mantén pulsado para enviar puntos y rayas, con medición de duración, modo libre con decodificación automática y práctica por objetivo.
- **Traductor** texto ↔ morse, con CH y Ñ, reproducción con resaltado y copia al portapapeles.
- **Referencia**: alfabeto, números, signos, prosignos, las 56 señales Q del PDF, alfabeto fonético de la OTAN, abreviaturas y guía de estudio.
- **Reto del día**, racha, precisión global, estrellas por lección y mejor velocidad.
- **Ajustes**: tono, volumen, velocidad de carácter y efectiva, patrón visible, CH/Ñ, reproducción automática, vibración, alto contraste y reducción de animaciones.
- **Progreso local** en `localStorage` (clave `morse.progreso.v1`).

## Cómo usar la app web

1. Abre `morse/index.html` con un navegador moderno (Chrome, Edge, Firefox o Safari).
2. Si el navegador bloquea el almacenamiento local o el audio al abrir con `file://`, sirve la carpeta con un servidor local:

   ```powershell
   cd morse
   python -m http.server 8765 --bind 127.0.0.1
   ```

   Y entra en <http://127.0.0.1:8765>.

No hace falta internet. El audio se activa con el primer toque o clic, como exigen los navegadores móviles.

## App para Android (APK)

La carpeta `morse/android/` contiene un envoltorio nativo mínimo: un `WebView` que sirve los archivos de la app desde los *assets* internos del APK bajo el origen `https://morse.local`, interceptado en el propio teléfono. Así `localStorage` (donde vive el progreso) funciona igual que en un navegador y la app **no declara el permiso `INTERNET`**.

- **Paquete**: `cl.morse.pasoapaso`
- **Versión**: 1.0 (versionCode 1)
- **Android mínimo**: 8.0 (API 26) · objetivo: 34
- **Tamaño**: ~80 KB
- **APK listo para instalar**: `morse/Morse-paso-a-paso.apk`

### Instalar en el teléfono

1. Copia `Morse-paso-a-paso.apk` al teléfono (cable USB, correo o nube).
2. Ábrelo desde el administrador de archivos.
3. Acepta el aviso de «instalar apps de origen desconocido» para esa aplicación.
4. Abre **Morse paso a paso** desde el cajón de aplicaciones.

Funciona sin conexión, sin cuentas y sin publicidad. La vibración usa el puente nativo `AndroidVibrate`; el botón Atrás cierra los ajustes o vuelve al inicio antes de salir de la app.

### Compilar el APK

Requisitos: JDK 17 o superior y Android SDK con `build-tools;34.0.0` y `platforms;android-34`. No usa Gradle: el script llama directamente a `aapt2`, `javac`, `d8`, `zipalign` y `apksigner`.

```powershell
cd morse\android
powershell -ExecutionPolicy Bypass -File .\build.ps1
```

El script:

1. copia la app web (sin `android/`, `scripts/` ni README) a una carpeta temporal;
2. compila recursos y manifiesto con `aapt2`;
3. compila `MainActivity.java` y lo convierte a `classes.dex` con `d8`;
4. añade los *assets* y el dex al APK y lo alinea con `zipalign`;
5. firma con `android/morse.keystore` (se genera la primera vez) y deja el resultado en `android/Morse-paso-a-paso.apk` y en `morse/Morse-paso-a-paso.apk`.

Para publicar en Google Play hay que usar un keystore propio y guardarlo: si se pierde, no se pueden publicar actualizaciones de la misma app.

## iPhone y iPad (iOS)

La app se puede instalar como **PWA** desde Safari (*Compartir → Añadir a
pantalla de inicio*) si se publica con HTTPS, y el proyecto `mobile/` de la raíz
permite compilar un **IPA** con Capacitor. La guía completa está en
[`IOS.md`](../IOS.md).

## Método de aprendizaje

La app sigue dos ideas clásicas de la enseñanza del morse:

- **Método Koch**: empezar con pocos caracteres a velocidad real y añadir nuevos solo cuando se reconocen con seguridad. La app desbloquea la siguiente lección al superar el **75 %**; el método recomienda repetir hasta el **90 %**. Las estrellas son 1 estrella ≥ 75 %, 2 ≥ 85 % y 3 ≥ 95 %.
- **Tiempos Farnsworth**: cada letra suena a la velocidad de carácter elegida (20 WPM por defecto), pero las pausas se alargan para que el mensaje llegue a la velocidad efectiva (12 WPM por defecto). Así se aprende el ritmo correcto desde el primer día sin ir demasiado rápido.

Regla de oro: **no cuentes puntos y rayas**. Escucha la forma completa de cada letra, como si fuera una palabra corta.

### Tiempos

| Elemento | Duración |
| --- | --- |
| Punto | 1 unidad |
| Raya | 3 unidades |
| Pausa entre señales | 1 unidad |
| Pausa entre letras | 3 unidades |
| Pausa entre palabras | 7 unidades |

La unidad en milisegundos es `1200 / WPM`. A 20 WPM, un punto dura 60 ms.

## Teclado

### Cuestionario

| Tecla | Acción |
| --- | --- |
| `Espacio` | Repetir la señal |
| `1`–`4` | Elegir una opción |
| `Enter` | Comprobar la respuesta o pasar a la siguiente |
| `Esc` | Cerrar los ajustes |

### Manipulador

| Tecla | Acción |
| --- | --- |
| `Espacio` o `Enter` (mantener) | Enviar tono |
| Soltar antes del umbral | Punto |
| Soltar después del umbral | Raya |

El umbral se calcula a partir de la velocidad: aproximadamente dos unidades (120 ms a 20 WPM).

## Estructura

```
morse/
├─ index.html              Estructura, navegación y ajustes
├─ styles.css              Estilos, alto contraste y adaptación móvil
├─ data/
│  └─ morse.js             Alfabeto, números, signos, prosignos, Q, fonético, lecciones y guía
├─ js/
│  ├─ core.js              Estado, audio, tiempos, router y utilidades
│  ├─ views.js             Inicio y ruta
│  ├─ quiz.js              Lecciones, entrenador y resumen
│  ├─ keyer.js             Manipulador
│  ├─ reference.js         Referencia y guía
│  ├─ translator.js        Traductor
│  └─ boot.js              Arranque
├─ android/
│  ├─ build.ps1            Compila y firma el APK sin Gradle
│  ├─ AndroidManifest.xml  Paquete, versión, permisos y actividad
│  ├─ src/cl/morse/pasoapaso/MainActivity.java   WebView, assets y vibración
│  └─ res/                 Icono y tema del sistema
├─ Morse-paso-a-paso.apk   APK firmado listo para instalar
└─ README.md
```

Los módulos se cargan en orden desde `index.html`; cada uno registra sus vistas y acciones en `window.MorseApp`. No hay compilación ni paquetes para la versión web.

## Accesibilidad

- HTML semántico con encabezados, regiones, migas y navegación etiquetada.
- Región `aria-live` para anunciar aciertos, errores y cambios de lección.
- Cada patrón morse tiene una etiqueta de texto («punto raya punto…»).
- Botones con nombres accesibles, foco visible y áreas táctiles de al menos 44 px.
- Modo de alto contraste y opción de reducir animaciones.
- Respeta `prefers-reduced-motion`.
- El audio no es imprescindible para navegar, pero sí para el objetivo de la app.

## Créditos y fuentes

- Alfabeto morse, alfabeto fonético y las 56 señales Q: PDF **«CODIGOS»**, cortesía de **XE1GXI Fco. Javier Gutiérrez**.
- Código morse internacional: recomendación **ITU-R M.1677-1**.
- Extensiones españolas CH (`----`) y Ñ (`--.--`): convención del morse en español.
- Métodos **Koch** y **Farnsworth**: documentación pública sobre la enseñanza del CW.
- Prosignos, abreviaturas, RST e historia: práctica habitual de la radioafición.

**Morse paso a paso** es un proyecto independiente. No está afiliado, patrocinado ni publicado por la UIT, la ARRL ni ninguna asociación de radioaficionados. Las convenciones no oficiales (por ejemplo `!` o `$`) se indican en su ficha.

## Limitaciones

- El audio depende del dispositivo y del navegador. En móviles hay que tocar una vez antes de que suene.
- El progreso se guarda solo en el navegador o teléfono donde se usa la app. No hay cuentas ni sincronización.
- El manipulador mide pulsaciones con `performance.now()`; en pantallas muy lentas o con el navegador en segundo plano los tiempos pueden variar.
- La traducción de morse a texto exige separar letras con espacios y palabras con `/`; sin separadores no hay una lectura única.
- No sustituye la práctica real con radio, un manipulador físico o una estación de CW.

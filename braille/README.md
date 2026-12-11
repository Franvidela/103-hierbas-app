# Braille paso a paso

App en español para aprender a leer y escribir braille, pensada para personas adultas ciegas, con baja visión y también para personas videntes que quieren acompañar el aprendizaje.

Funciona sin conexión y sin dependencias externas. Hay tres formas de usarla:

- **App web**: se abre directamente desde `index.html`.
- **APK de Android**: envoltorio nativo que guarda la app dentro del teléfono y añade voz y vibración del sistema.
- **iPhone/iPad**: PWA instalable desde Safari o IPA compilado con Capacitor (ver [`IOS.md`](../IOS.md)).

## Qué incluye

- **Ruta de 42 lecciones** organizada en las tres fases del método de la guía de la ONCE:
  1. **Prerrequisitos**: el cajetín, la numeración de los puntos, la postura y el tacto.
  2. **Adquisición**: vocales, consonantes, signos, mayúsculas, números y letras acentuadas.
  3. **Afianzamiento**: palabras, frases, textos cortos y dictado.
- **Cajetín interactivo** para tocar puntos, escuchar su número y comparar la celda con la signografía oficial.
- **Práctica inteligente** que mezcla reconocer, escribir y leer, y repite lo que más cuesta.
- **Juegos**: el cajetín, el punto que falta, memoria de puntos y dictado.
- **Traductor** de texto en tinta a braille y vista en espejo para escribir con pauta.
- **Referencia completa**: alfabeto, números, signos de puntuación, mayúscula, número y letras acentuadas.
- **Textos cortos** con versión en braille y en tinta.
- **Voz de la app** opcional, sonidos, vibración, alto contraste y tres tamaños de cajetín.
- **Progreso guardado** en el propio dispositivo.

## Cómo usar la app web

1. Abre `braille/index.html` con un navegador moderno (Chrome, Edge, Firefox o Safari).
2. Si el navegador bloquea el almacenamiento local al abrir con `file://`, sirve la carpeta con un servidor local:

   ```powershell
   cd braille
   python -m http.server 8765 --bind 127.0.0.1
   ```

   Y entra en <http://127.0.0.1:8765>.

La app no necesita internet en ningún momento.

## Teclado Perkins

En el cajetín y en las actividades de escritura:

| Tecla | Punto |
| --- | --- |
| `S` | 1 |
| `D` | 2 |
| `F` | 3 |
| `J` | 4 |
| `K` | 5 |
| `L` | 6 |
| `Espacio` | Comprobar |
| `Retroceso` | Borrar |

Las teclas se pueden pulsar en cualquier orden. También se puede escribir tocando o haciendo clic en los puntos.

## Accesibilidad

- HTML semántico, encabezados, regiones y enlaces con nombres claros.
- Región `aria-live` para anunciar aciertos, errores y cambios importantes.
- Cada cajetín anuncia sus puntos y su significado con el lector de pantalla.
- Botones de punto con `aria-pressed` y descripción de la posición.
- Modo de alto contraste y tamaños de celda grande y muy grande.
- Respeto por `prefers-reduced-motion` y opción de reducir animaciones.
- La voz de la app se puede desactivar para no solaparse con TalkBack, VoiceOver o NVDA.

## APK de Android

### Requisitos

- JDK 17 o superior.
- Android SDK con la plataforma 34 instalada.
- Gradle se descarga solo con el wrapper incluido.

### Sincronizar la app web dentro del APK

Cada vez que cambies `index.html`, `styles.css`, `app.js` o `data/`, copia los archivos a los assets de Android:

```powershell
powershell -ExecutionPolicy Bypass -File braille\scripts\sync_android.ps1
```

### Compilar

```powershell
cd braille\android
.\gradlew.bat assembleDebug
.\gradlew.bat assembleRelease
```

Los APK quedan en:

- `braille/android/app/build/outputs/apk/debug/app-debug.apk`
- `braille/android/app/build/outputs/apk/release/app-release.apk`

También hay una copia lista para instalar en `braille/Braille-paso-a-paso.apk`.

El APK de release se firma con la clave local `braille/android/keystore/braille.jks`. Esa clave es solo para uso personal: si publicas la app en una tienda, crea una clave propia y guarda `keystore.properties` fuera del control de versiones.

### Instalar

Con el teléfono conectado por USB y la depuración activada:

```powershell
adb install -r braille\android\app\build\outputs\apk\release\app-release.apk
```

También puedes copiar el APK al teléfono y abrirlo desde el explorador de archivos, permitiendo la instalación de aplicaciones de origen desconocido para esa app.

### Qué añade el envoltorio Android

- Sirve los archivos locales desde un origen `https://braille.local` interceptado en el dispositivo, sin permiso de internet.
- Puente `AndroidTTS` para usar la voz del sistema en español.
- Puente `AndroidVibrate` para la vibración.
- Botón Atrás integrado con la navegación de la app: primero cierra ajustes o la vista abierta, después retrocede en el historial y al final sale.

## iPhone y iPad (iOS)

La app se puede instalar como **PWA** desde Safari (*Compartir → Añadir a
pantalla de inicio*) si se publica con HTTPS, y el proyecto `mobile/` de la raíz
permite compilar un **IPA** con Capacitor. La guía completa está en
[`IOS.md`](../IOS.md). No hay IPA dentro de esta carpeta porque Apple exige
compilarlo en macOS.

## Estructura

```
braille/
├─ index.html               Estructura de la app
├─ styles.css               Estilos, alto contraste y adaptación móvil
├─ app.js                   Navegación, lecciones, juegos y accesibilidad
├─ data/
│  └─ braille.js            Signografía, lecciones, textos y glosario
├─ scripts/
│  └─ sync_android.ps1      Copia la app web a los assets del APK
├─ Braille-paso-a-paso.apk  APK de release listo para instalar
└─ android/                 Proyecto Android (WebView + TTS + vibración)
```

## Limitaciones importantes

- La app **no produce relieve físico**. Para leer braille de verdad hacen falta una **línea braille**, una **impresora braille** o una **pauta y punzón**. La pantalla sirve para aprender la estructura, la numeración y la correspondencia con las letras, no para sustituir el tacto.
- La voz y la vibración dependen del dispositivo. En Android, la calidad de la voz varía según el motor de texto a voz instalado.
- El progreso se guarda solo en el navegador o en el teléfono donde se usa la app. No hay cuentas ni sincronización.
- La app es material didáctico independiente. No es una publicación oficial de la ONCE.

## Créditos y licencia

- Método didáctico inspirado en **«Ponte a Punto. Guía didáctica del braille para personas adultas»** (ONCE, 2023), publicada con licencia **Creative Commons BY-NC-ND**.
- La signografía braille española se basa en la referencia de la **Comisión Braille Española / ONCE**.
- **Braille paso a paso** es un proyecto independiente. No está afiliado, patrocinado ni publicado por la ONCE.
- El contenido de la guía original no se reproduce; la app presenta una adaptación didáctica propia con ejercicios y explicaciones nuevas.

Si reutilizas o adaptas este proyecto, conserva estos créditos y revisa las condiciones de la licencia de la guía original.

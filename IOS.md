# Las apps en iPhone y iPad

Las once apps (103 Hierbas, Braille, SeñaRio, Primeras Manos, Morse, Piano, Guitarra, Flauta Traversa, Origami, Poemario y Carta Astral)
son aplicaciones web estáticas. En Android pueden ir dentro de un APK; en
iOS hay dos caminos y **no son intercambiables**:

| | PWA instalable | IPA nativo |
|---|---|---|
| Qué es | La misma web, instalada desde Safari con su icono | App empaquetada con Capacitor (WebView) |
| Dónde se consigue | Una URL HTTPS | Un archivo `.ipa` compilado y firmado |
| Costo | Gratis | Apple ID gratis (7 días) o 99 USD/año |
| ¿Necesita Mac? | No | Sí, o un servicio de CI con macOS |
| ¿App Store? | No | Solo con cuenta de pago |
| Offline | Sí, tras la primera visita | Sí, todo va dentro del IPA |

En iOS **no se puede instalar un APK**. Tampoco existe una forma de generar un
IPA en Windows: Apple exige compilar con Xcode en macOS. Por eso el proyecto
incluye las dos vías: la PWA funciona hoy y el IPA se compila en la nube o en un
Mac cuando haga falta.

---

## Opción A — PWA instalable (recomendada para empezar)

Cada app ya tiene lo necesario para instalarse en iPhone/iPad:

- `manifest.webmanifest` con nombre, iconos y color.
- `icons/` con 192, 512, 1024 px, versión *maskable* y `apple-touch-icon` de 180 px.
- `sw.js`: service worker que guarda la interfaz y los datos para uso sin conexión.
- Etiquetas `apple-mobile-web-app-*` en el `<head>` de cada `index.html`.

### 1. Publicar las apps

El service worker y la instalación **requieren HTTPS** (o `localhost`). Abrir el
`index.html` con doble clic sigue funcionando como web, pero no permite instalar
ni usar la app sin conexión en iPhone.

Hay tres formas sencillas:

**GitHub Pages (incluido en el repositorio).** El flujo
`.github/workflows/pwa.yml` arma la carpeta `site/` y la publica. Solo hay que
subir el proyecto a GitHub y activar *Settings → Pages → Source: GitHub Actions*.
La portada queda en `https://USUARIO.github.io/REPO/` y cada app en
`https://USUARIO.github.io/REPO/<app>/` (por ejemplo `/poemas/`).

**Netlify Drop.** Ejecuta `node scripts/build_site.mjs`, entra a
<https://app.netlify.com/drop> y arrastra la carpeta `site/`. Te da una URL HTTPS
al instante, sin cuenta de GitHub.

**Cloudflare Pages / Vercel / cualquier hosting estático.** Sube el contenido de
`site/` con la misma estructura de subcarpetas.

Para probar en el computador antes de publicar:

```powershell
node scripts/build_site.mjs
python -m http.server 8000 --directory site
# abre http://localhost:8000/
```

`localhost` cuenta como origen seguro: ahí sí se registra el service worker.

### 2. Instalar en el iPhone o iPad

1. Abre la URL de la app en **Safari** (no dentro de otra app).
2. Toca el botón **Compartir** (el cuadrado con la flecha).
3. Elige **Añadir a pantalla de inicio** y confirma.

Queda un icono propio, abre a pantalla completa (sin barra de Safari) y funciona
sin conexión. En iPad el menú Compartir está arriba, junto a la barra de
direcciones.

> **Nota:** la app instalada tiene su propio almacenamiento, separado del Safari
> normal. Las favoritas y el progreso que ya tenías en Safari no se copian; la
> app instalada empieza de cero y guarda desde ahí en adelante.

### 3. Qué queda disponible sin conexión

| App | Se guarda al instalar | Se guarda al usarla |
|---|---|---|
| 103 Hierbas | Interfaz y las 103 fichas | Las fotos de cada planta que abres (~28 MB en total) |
| Braille | Todo (menos de 1 MB) | — |
| SeñaRio | Interfaz, curso y datos de señas | Las fotos de las señas que vas viendo (~24 MB) |
| Morse | Todo (menos de 1 MB) | — |
| Piano | Todo (menos de 1 MB); el sonido se sintetiza en el dispositivo | — |
| Guitarra | Todo (menos de 1 MB); el sonido se sintetiza en el dispositivo | — |
| Flauta Traversa | Todo (menos de 1 MB) | — |
| Origami | Interfaz, guías y diagramas | Las 36 fotos de portada (~1,2 MB) |
| Poemario | Todo (los 200 poemas, menos de 1 MB) | — |
| Primeras Manos | Interfaz, alfabeto manual y 44 señas | — |
| Carta Astral | Todo (menos de 1 MB), con efemérides y ciudades | — |

Las búsquedas, favoritas y el progreso funcionan offline desde el primer momento
porque los datos van en el propio paquete. Si quieres que las fotos también
estén todas disponibles sin conexión, ábrelas una vez con WiFi o usa el IPA, que
las lleva dentro.

### Límites de la PWA

- No aparece en la App Store.
- iOS puede borrar los datos de una web que no se usa durante mucho tiempo si al
  dispositivo le falta espacio (se recupera al volver a abrirla con internet).
- No hay notificaciones push ni acceso a Bluetooth/NFC (no hacen falta aquí).
- Actualizar la app es automático: al abrirla con conexión descarga la versión
  nueva; sin conexión sigue usando la guardada.

---

## Opción B — IPA nativo con Capacitor

El proyecto `mobile/` envuelve cada app en un WebView nativo, igual que el APK de
Android, pero con la plantilla de iOS de Capacitor 8 (Swift Package Manager, sin
CocoaPods). Genera un `.ipa` **sin firmar**, que después se firma con tu Apple ID.

### Requisitos

- macOS con **Xcode 16 o superior** (solo para compilar).
- **Node 22 o superior**.
- Para instalar en el teléfono: **Sideloadly** o **AltStore** en Windows/Mac, o
  Xcode si tienes Mac.

### Compilar en la nube, sin Mac

1. Sube el proyecto a GitHub.
2. Ve a **Actions → iOS (IPA) → Run workflow**.
3. Al terminar (unos 10–15 minutos), descarga los artefactos `ipa-hierbas`,
   `ipa-braille`, `ipa-lsch`, `ipa-morse`, `ipa-piano`, `ipa-guitarra`,
   `ipa-origami` e `ipa-poemas`. Cada uno trae `<app>-unsigned.ipa`.

El flujo usa `macos-15` y no necesita ninguna cuenta de Apple, porque el IPA sale
sin firmar. Si el repositorio es privado, los minutos de macOS se descuentan de
la cuota de GitHub Actions.

También sirve cualquier CI con macOS (Codemagic, Bitrise, CircleCI). El único
comando necesario es:

```bash
bash mobile/build-ios.sh hierbas
```

### Compilar en un Mac

```bash
cd mobile
npm install
bash build-ios.sh hierbas   # o braille, lsch, morse, piano, guitarra, origami, poemas
```

El resultado queda en `mobile/build/<app>/<app>-unsigned.ipa`. El script:

1. copia la app web a `mobile/build/<app>/www`;
2. crea el proyecto Xcode con `npx cap add ios` (solo la primera vez);
3. sincroniza los assets con `npx cap sync ios`;
4. ajusta nombre visible, bundle id, versión e icono de 1024 px;
5. compila en Release sin firma y empaqueta el `.ipa`.

Para ver la app en el simulador de iOS (sin firmar):

```bash
cd mobile/build/hierbas
npx cap open ios
```

### Firmar e instalar el IPA

El `.ipa` sin firmar no se instala tal cual: iOS exige una firma. Hay dos caminos:

| | Apple ID gratis | Apple Developer Program |
|---|---|---|
| Costo | 0 | 99 USD al año |
| Duración de la app instalada | 7 días (hay que reinstalar) | 1 año |
| Apps simultáneas | 3 | Sin ese límite |
| TestFlight / App Store | No | Sí |
| Herramientas | Sideloadly o AltStore | Xcode, Transporter, App Store Connect |

**Con Apple ID gratis, desde Windows:**

1. Instala [Sideloadly](https://sideloadly.io/) (o AltStore).
2. Conecta el iPhone por USB y confía en el equipo.
3. Arrastra el `.ipa` a Sideloadly, escribe tu Apple ID y la contraseña
   (Sideloadly pide una contraseña de aplicación si tienes verificación en dos
   pasos).
4. Instala. En el iPhone, ve a **Ajustes → General → VPN y gestión de
   dispositivos** y confía en tu certificado.
5. En iOS 16 o superior activa **Ajustes → Privacidad y seguridad → Modo
   desarrollador** y reinicia.

A los 7 días la app deja de abrir: vuelve a firmarla con Sideloadly (el progreso
guardado se conserva si reinstalas sobre la misma app, sin borrarla).

**Con cuenta de pago:** abre `mobile/build/<app>/ios/App/App.xcodeproj` en Xcode,
elige tu equipo en *Signing & Capabilities*, conecta el iPhone y ejecuta. Para
TestFlight o App Store: *Product → Archive → Distribute App*.

> El IPA generado por el flujo de CI es solo para uso personal o para firmar y
> distribuir por tu cuenta. No se puede subir a App Store Connect sin firma.

### Publicar en App Store (opcional)

Con cuenta de pago, además de lo anterior:

1. Crea la app en App Store Connect con el mismo bundle id.
2. Archiva en Xcode con tu equipo y distribuye a App Store Connect.
3. Completa la ficha (capturas, política de privacidad, clasificación) y envía a
   revisión.

Las apps no piden datos ni tienen cuentas, así que la declaración de privacidad
es sencilla: no se recopila información.

---

## Identificadores y versiones

| App | Bundle ID | Nombre en iOS | Versión |
|---|---|---|---|
| 103 Hierbas | `cl.hierbas103.app` | 103 Hierbas | 1.0 |
| Braille | `cl.braille.pasoapaso` | Braille paso a paso | 1.0 |
| SeñaRio | `cl.senario.lsch` | SeñaRio | 2.0 |
| Morse | `cl.morse.pasoapaso` | Morse paso a paso | 1.0 |
| Piano | `cl.piano.pasoapaso` | Piano paso a paso | 1.0 |
| Guitarra | `cl.guitarra.pasoapaso` | Guitarra paso a paso | 1.0 |
| Origami | `cl.origami.pasoapaso` | Origami | 1.0 |
| Poemario | `cl.poemario.app` | Poemario | 1.0 |

Están definidos en `mobile/apps.json`. El bundle id debe coincidir con el que
registres en App Store Connect; no lo cambies después de publicar.

---

## Mantenimiento

Cada vez que cambies el contenido de una app:

```powershell
python scripts\build_pwa.py        # iconos, manifest, sw.js y etiquetas PWA
node scripts\build_site.mjs        # si publicas la PWA
```

Si cambias una versión, edita `version` y `build` en `mobile/apps.json` (el
`build` debe subir en cada envío a la App Store).

`python scripts\build_pwa.py` es idempotente: reescribe el bloque
`<!-- pwa:start --> … <!-- pwa:end -->` de cada `index.html`, así que no duplica
etiquetas. Si editas el `<head>`, no borres ese bloque.

---

## Estructura de archivos

```
mobile/
  apps.json            Metadatos de las 8 apps (bundle id, versión, archivos)
  prepare.mjs          Copia cada app a build/<app>/www y escribe la config
  build-ios.sh         Compila el IPA sin firmar (solo macOS)
  assets/<app>/        Pantalla de inicio del IPA (2732x2732)
  build/               Generado: no se versiona
scripts/
  build_pwa.py         Iconos, manifest, service worker y etiquetas iOS
  build_site.mjs       Arma site/ para publicar las PWA
.github/workflows/
  ios.yml              Compila los 7 IPA en macOS
  pwa.yml              Publica site/ en GitHub Pages
<cada app>/
  manifest.webmanifest
  sw.js
  icons/               192, 512, maskable, 1024 y apple-touch-icon
```

---

## Problemas frecuentes

**«No aparece Añadir a pantalla de inicio».** Tiene que ser Safari, con una URL
`https://`. Desde `file://` no se puede instalar.

**«La app instalada no guarda el progreso».** En iOS la app instalada tiene su
propio almacenamiento. Revisa que no estés abriendo la versión de Safari y la
instalada a la vez esperando los mismos datos.

**«Sideloadly da error de firma».** Suele ser la contraseña de aplicación
(cuenta con 2FA) o que ya hay 3 apps gratis instaladas. Borra una y reintenta.

**«La app deja de abrir a los 7 días».** Es el límite del Apple ID gratuito:
vuelve a firmarla sin desinstalarla.

**«El IPA no se instala».** Confirma que firmaste el archivo (no el `.app`
suelto) y que el dispositivo está en Modo desarrollador.

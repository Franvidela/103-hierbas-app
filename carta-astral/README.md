# Carta Astral

App en español para calcular una **carta natal completa** sin conexión: posiciones
planetarias, Ascendente, Medio Cielo, casas, aspectos, equilibrios de elementos y
una interpretación escrita, más una **frase para hoy** calculada con el cielo del
día y tu carta.

Es HTML, CSS y JavaScript estáticos, sin dependencias ni servidor. Abre
`carta-astral/index.html` con doble clic y funciona.

## Qué incluye

- **Datos de nacimiento**: nombre opcional, fecha, hora y lugar. El lugar se elige
  de una lista de **156 ciudades** de 59 países (41 de Chile) y el resto del mundo,
  o se ingresan latitud, longitud y zona horaria a mano. El rango disponible va de
  **1900 a 2035**.
- **Rueda natal en SVG** dibujada desde cero: sectores por signo, casas, planetas,
  grados, retrógrados, ejes ASC/MC y líneas de aspectos.
- **Posiciones completas**: Sol, Luna, Mercurio, Venus, Marte, Júpiter, Saturno,
  Urano, Neptuno, Plutón, Nodo Norte verdadero, Lilith media, Quirón, Ascendente
  y Medio Cielo, con signo, grado, casa y estado.
- **Casas Placidus**, con alternativas de **casas iguales** y **signos completos**.
  Si Placidus no existe en una latitud extrema, la app avisa y usa casas iguales.
- **Aspectos** con orbes, ordenados por exactitud, incluyendo conjunción, oposición,
  trígono, cuadratura, sextil, quincuncio, semisextil, semicuadratura y
  sesquicuadratura.
- **Equilibrio** de elementos (fuego, tierra, aire, agua) y modalidades (cardinal,
  fija, mutable), calculado con los diez planetas clásicos.
- **Interpretación en español**: Sol, Luna y Ascendente; cada planeta en su signo y
  casa; el Medio Cielo; los aspectos más importantes; el Nodo, Lilith y Quirón; y
  la fase lunar de nacimiento.
- **Frase del día**: 48 frases que rotan según la fecha, con la Luna de hoy, su fase,
  el porcentaje iluminado y un tránsito concreto sobre tu carta.
- **Enlace para compartir** (`#c=…`), copia del resumen, impresión y guardado local
  de la última carta en `localStorage`.
- **PWA instalable** con manifest, service worker e iconos; funciona sin conexión
  tras la primera visita.
- **Símbolos con fuente propia** (`fonts/simbolos.ttf`, 16 KB): signos, planetas y
  aspectos se ven siempre como dibujos de texto, también en Android e iOS, donde
  el sistema tiende a reemplazarlos por emoji a color.

## Versión Android (APK)

El APK listo para instalar está en `dist/Carta-Astral-1.0.apk` (~315 KB, Android
8.0 o superior) y en el escritorio, dentro de la carpeta `Apk`.

1. Copia el APK al teléfono (cable, Google Drive, correo…).
2. Ábrelo y acepta la instalación de aplicaciones de origen desconocido.
3. La app queda como «Carta Astral» en el cajón de aplicaciones.

Es un envoltorio nativo: la interfaz vive en `assets/www` y se sirve desde un
origen `https://cartaastral.local` interceptado dentro del propio teléfono. Por
eso **no pide permiso de internet**, no usa service worker y `localStorage`
funciona como en un sitio normal. El botón **Imprimir** abre el diálogo de
impresión de Android (también sirve para «Guardar como PDF»), con la lectura
completa desplegada.

### Compilar el APK

Requisitos: JDK 17+ y Android SDK 34. Desde la raíz del repositorio:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\sync_android_carta_astral.ps1
cd android-carta-astral
.\gradlew.bat assembleRelease
```

El APK queda en
`android-carta-astral\app\build\outputs\apk\release\app-release.apk`. El script
de sincronización borra los assets anteriores y vuelve a copiar `carta-astral/`,
así no quedan archivos obsoletos dentro del APK.

La firma usa `android-carta-astral\keystore\cartaastral.jks` (datos en
`keystore.properties`). Es una clave local de uso personal: si se pierde, las
actualizaciones deben instalarse desinstalando la versión anterior.

## Cómo usarla

1. Abre `carta-astral/index.html` en un navegador moderno.
2. Escribe tu fecha y hora, empieza a escribir el lugar y elige una ciudad.
3. Pulsa **Calcular mi carta**.

Si el navegador bloquea el service worker o `localStorage` con `file://`, sirve la
carpeta:

```powershell
python -m http.server 8123
```

Y entra en <http://localhost:8123/carta-astral/>. El cálculo y la interpretación
funcionan igual sin servidor; el servidor solo hace falta para la PWA y para
probar el enlace compartido.

## Motor astronómico

Todo se calcula en el navegador, sin efemérides externas ni llamadas de red:

- **Sol y planetas**: elementos orbitales aproximados de la NASA/JPL (Standish,
  válidos para 1800–2050), con corrección de tiempo-luz.
- **Luna**: teoría lunar truncada de Meeus, *Astronomical Algorithms*, capítulo 47.
- **Nodo Norte**: nodo verdadero, obtenido del momento angular instantáneo de la
  órbita lunar (`r × v`), no del nodo medio.
- **Lilith**: lilith media.
- **Quirón**: tabla interpolada cada 20 días desde JPL Horizons (dominio público),
  comprimida en `data/quiron.js`; cubre 1900–2035.
- **ΔT**: polinomios de Espenak y Meeus para pasar de UT a tiempo dinámico.
- **Casas**: Placidus por iteración, más casas iguales y signos completos.
- **Zonas horarias históricas**: `Intl.DateTimeFormat` con la base IANA del
  navegador. Así se aplican el horario de verano y los cambios históricos de cada
  país sin mantener una tabla propia.

### Precisión

Comparado con Swiss Ephemeris en 240 cartas aleatorias entre 1920 y 2030:

| Punto | Error medio |
| --- | --- |
| Sol | 0,0055° |
| Luna | 0,0007° |
| Júpiter | 0,045° |
| Saturno | 0,072° |
| Quirón | 0,0013° |
| Nodo Norte | 0,004° |
| Ascendente, MC y cúspides | 0,003° (máximo 0,011°) |

Es más que suficiente para astrología. Los planetas exteriores y los ángulos
pueden variar unas centésimas de grado frente a programas profesionales. Quirón
se comparó aparte en 574 fechas entre 1900 y 2035: error máximo 0,006°.

## Estructura

```
carta-astral/
├── index.html              Estructura, formulario y textos de portada
├── styles.css              Tema nocturno, diseño adaptable e impresión
├── data/
│   ├── ciudades.js         156 ciudades con coordenadas y zona IANA
│   └── quiron.js           Tabla de Quirón cada 20 días (1900–2035)
├── js/
│   ├── astro.js            Motor astronómico, casas, aspectos y fases
│   ├── textos.js           Signos, planetas, casas, aspectos y frases
│   ├── rueda.js            Dibujo SVG de la rueda natal
│   └── app.js              Formulario, cálculo, render, enlaces y eventos
├── fonts/
│   ├── simbolos.ttf        Subconjunto de 35 símbolos (OFL + Bitstream Vera)
│   └── LEEME.txt           Origen, licencias y cómo se generó
├── icons/                  Iconos PWA/iOS generados
├── manifest.webmanifest    Instalación como app
└── sw.js                   Service worker: uso sin conexión
```

Los scripts se cargan en orden desde `index.html`; no hay compilación ni paquetes.

## Privacidad y límites

- No hay cuentas, analítica ni envío de datos: todo ocurre en el dispositivo.
- La última carta y el nombre se guardan solo en `localStorage` del navegador.
- La carta astral es una herramienta de autoconocimiento y entretención. No
  reemplaza asesoría profesional ni hace predicciones sobre salud, dinero o futuro.
- Sin hora exacta, el Ascendente y las casas son aproximados; la app usa el
  mediodía y lo advierte en el resultado.

## PWA y publicación

Desde la raíz del repositorio:

```powershell
python scripts/build_pwa.py carta-astral   # iconos, manifest, sw.js y etiquetas
node scripts/build_site.mjs                # copia las apps a site/
```

El service worker precarga la interfaz, los datos, la fuente de símbolos y los
iconos. La app también está registrada en `mobile/apps.json` con el identificador
`cl.cartaastral.app`.

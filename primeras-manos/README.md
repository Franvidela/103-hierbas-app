# Primeras Manos

**ASL desde cero en 7 días.** Curso breve de lengua de señas americana (ASL) para principiantes, con interfaz y explicaciones en español. Funciona sin conexión y se puede instalar como app en el teléfono.

> **Aviso importante:** esta app enseña **ASL (American Sign Language)**, no Lengua de Señas Chilena (LSCh). Son lenguas distintas, con gramática y vocabulario propios. Para LSCh, ver la app `lsch/` de este mismo sitio.

## Qué incluye

- **Curso de 7 días** con una idea, un consejo, una misión cotidiana y 6 señas por día.
- **44 señas** con definición, pasos, fotogramas y atribución de cada imagen.
- **Alfabeto manual** completo (26 letras) y **deletreador** para escribir una palabra y verla en señas.
- **Cuestionarios** por día y **repaso** con sesiones mezcladas.
- **Diccionario** con búsqueda y filtros por categoría.
- **Progreso** local: días completados, señas vistas, racha y precisión.
- **Cultura sorda**, créditos, ajustes y borrado de datos.
- Diseño adaptable (escritorio y móvil), navegación por hash, sin dependencias ni build.

## Cómo abrirla

La app es estática. Para probarla con todas las funciones (incluido el service worker), sirve la carpeta con un servidor local:

```bash
cd primeras-manos
python -m http.server 8900 --bind 127.0.0.1
```

Luego abre <http://127.0.0.1:8900/>.

Abrir `index.html` con doble clic también muestra la app, pero el navegador bloquea el service worker en `file://`, así que no habrá caché offline ni instalación como PWA.

## Versión Android

El APK firmado está en el escritorio como **`Primeras-Manos-1.0.apk`** (~1,7 MB) y también en `dist/`. Es la app completa dentro de un WebView, funciona sin internet y no pide ningún permiso.

1. Copia el APK al teléfono.
2. Ábrelo y acepta instalar desde origen desconocido si el sistema lo pide.
3. La app aparece como **Primeras Manos** y guarda el progreso en el propio dispositivo.

Requiere Android 8.0 o superior. El proyecto nativo está en `android-primeras-manos/` y usa el paquete `cl.primerasmanos.asl`.

Para actualizar el APK después de cambiar la app web:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\sync_android_primeras_manos.ps1
cd android-primeras-manos
.\gradlew.bat assembleRelease
```

El APK queda en `android-primeras-manos\app\build\outputs\apk\release\app-release.apk`. La firma local usa `android-primeras-manos\keystore\primerasmanos.jks` (datos en `keystore.properties`); conserva esa clave para instalar actualizaciones sobre la misma app. Si publicas una actualización, sube también `versionCode` en `android-primeras-manos\app\build.gradle`.


## Estructura

```
primeras-manos/
├── index.html              Estructura y navegación
├── styles.css              Sistema de diseño y responsive
├── app.js                  Rutas, vistas, cuestionarios y progreso
├── data.js                 Contenido generado (no editar a mano)
├── manifest.webmanifest    Metadatos PWA
├── sw.js                   Service worker y caché offline
├── img-list.json           Lista de las 103 imágenes precacheadas
├── icons/                  Iconos PWA y favicon
├── img/
│   ├── senas/              77 fotogramas de señas (WebP)
│   └── alfabeto/           26 letras del alfabeto manual (WebP)
└── scripts/
    ├── build_assets.py     Define el curso y regenera data.js + descargas
    ├── fetch_missing.py    Descarga fotogramas faltantes del alfabeto
    ├── stage_cache.py      Copia miniaturas cacheadas a los nombres finales
    ├── upgrade_images.py   Mejora o restaura fotogramas concretos
    ├── generate_icons.py   Genera los iconos PNG con Pillow
    └── source/             Metadatos de Wikimedia Commons usados por el build
```

El proyecto Android vive fuera de esta carpeta, en `android-primeras-manos/`.

## Rutas principales

| Hash | Vista |
| --- | --- |
| `#/` | Inicio |
| `#/curso` | Los 7 días |
| `#/dia/1` | Detalle de un día |
| `#/leccion/1` | Estudio guiado de las señas del día |
| `#/quiz/1` | Cuestionario del día |
| `#/alfabeto` | Alfabeto manual y deletreador |
| `#/letra/a` | Detalle de una letra |
| `#/diccionario` | Diccionario con búsqueda |
| `#/sena/hello` | Ficha de una seña |
| `#/repaso` | Repaso y sesión mezclada |
| `#/progreso` | Progreso y racha |
| `#/cultura`, `#/creditos`, `#/ajustes` | Cultura, créditos y ajustes |

## Datos y privacidad

Todo el progreso se guarda en `localStorage` bajo la clave `primerasmanos.v1`. No hay cuentas, servidor ni envío de datos. Para empezar de cero: **Ajustes → Borrar mi progreso**.

## Imágenes y licencias

Las fotografías **no provienen del libro de LSCh** y no se usan con permiso de sus autores. Se descargaron de **Wikimedia Commons** y cada ficha muestra autor, archivo original, licencia y enlace a la página de origen.

- **77 fotogramas de señas**: 72 con licencia **CC BY-SA 3.0** y 5 con **CC BY-SA 4.0**. Autoría principal: Rodasmith y otros colaboradores de Commons.
- **26 letras del alfabeto manual**: **dominio público**, originales de wpclipart.com, vía Commons.
- Los textos del curso se publican bajo **CC BY-SA 4.0**.

La página `#/creditos` incluye la tabla completa de atribuciones y enlaces a las categorías de Commons. Si reutilizas este material, conserva esa atribución y la licencia correspondiente.

## Regenerar contenido e imágenes

Requiere Python 3 y Pillow (`pip install pillow`). Los metadatos ya están en `scripts/source/`, así que no hace falta consultar la API de Commons para reconstruir el contenido.

```bash
cd primeras-manos
python scripts/build_assets.py        # descarga/verifica imágenes y escribe data.js
python scripts/generate_icons.py      # vuelve a generar los iconos
```

Los scripts de descarga usan `thumb.wikimedia.org` para evitar los límites de `upload.wikimedia.org`. Si cambias el contenido, revisa que `img-list.json` siga teniendo las 103 rutas y actualiza la versión de caché en `sw.js`.

## PWA y modo offline

- `manifest.webmanifest` define nombre, colores e iconos (incluido uno *maskable*).
- `sw.js` precachea el shell y las 103 imágenes; las navegaciones usan primero la red y caen a `index.html` en caché si falla.
- **Al cambiar archivos del shell o imágenes, sube `VERSION` en `sw.js`** (por ejemplo `primerasmanos-v1.0.2`) para invalidar la caché anterior.
- En iOS: abrir en Safari → Compartir → **Añadir a pantalla de inicio**.

## Accesibilidad

- HTML semántico, enlace para saltar al contenido y foco visible.
- Navegación por teclado y etiquetas accesibles en iconos y controles.
- Imágenes con texto alternativo contextual.
- Respeta `prefers-reduced-motion` y ofrece estilos de impresión.
- Auditoría Lighthouse: 100 en accesibilidad, buenas prácticas y SEO.

## Estado

Versión 1.0. Contenido y licencias verificados; app probada en escritorio, móvil y sin conexión.

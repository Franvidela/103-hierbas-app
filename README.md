# 103 Hierbas Medicinales · Buscador

Buscador offline de las **103 plantas medicinales** de la tradición chilena.
Reúne los usos y preparaciones de la guía *103 Hierbas Medicinales*
(FUCOA / Ministerio de Agricultura de Chile, 2022) y las monografías completas
de *Medicina Herbal Tradicional* (MINSAL, 2010).

No requiere internet, instalación ni servidor: es una aplicación web estática
que funciona con solo abrir `index.html`, y también está empaquetada como
**app nativa para Android** y se puede instalar en **iPhone/iPad** como PWA o
compilar como IPA (ver más abajo).

## Repos

Este repo es el **hub** con las 11 apps. Algunas también existen como
repositorio independiente:

- **`Franvidela/senario`** — SeñaRio (LSCh). Código en `lsch/` aquí, repo
  independiente, publicado en <https://franvidela.github.io/senario/>.
- **`Franvidela/primeras-manos`** — Primeras Manos (ASL). Código en
  `primeras-manos/` aquí, repo independiente, publicado en
  <https://franvidela.github.io/primeras-manos/>.
- **`Franvidela/morse`** — Morse paso a paso. Código en `morse/` aquí, repo
  independiente, publicado en <https://franvidela.github.io/morse/>.
- **`Franvidela/piano`** — Piano paso a paso. Código en `piano/` aquí, repo
  independiente, publicado en <https://franvidela.github.io/piano/>.
- **`Franvidela/guitarra`** — Guitarra paso a paso. Código en `guitarra/` aquí,
  repo independiente, publicado en <https://franvidela.github.io/guitarra/>.
- **`Franvidela/origami`** — Origami paso a paso. Código en `origami/` aquí,
  repo independiente, publicado en <https://franvidela.github.io/origami/>.
- **`Franvidela/poemario`** — Poemario. Código en `poemas/` aquí, repo
  independiente, publicado en <https://franvidela.github.io/poemario/>.
- **`Franvidela/carta-astral`** — Carta Astral. Código en `carta-astral/` aquí,
  repo independiente, publicado en <https://franvidela.github.io/carta-astral/>.
- **`Franvidela/flauta-traversa`** — Flauta Traversa. Código en `flauta/` aquí,
  repo independiente, publicado en <https://franvidela.github.io/flauta-traversa/>.
- **`Franvidela/braille`** — Braille paso a paso. Código en `braille/` aquí,
  repo independiente, publicado en <https://franvidela.github.io/braille/>.

## Cómo usarla

1. Abre `index.html` con doble clic (o arrástralo a tu navegador).
2. Escribe en el buscador un **nombre** («manzanilla»), un **síntoma**
   («tos», «insomnio»), un **nombre científico** («betula») o un término de la
   monografía («salicilatos», «emenagogo»).
3. ¿No sabes qué buscar? Abre el **glosario de síntomas**, busca un malestar
   («tos», «acidez», «lumbago») y elige una entrada para filtrar las plantas.
4. Filtra con las etiquetas de categoría y ordena a tu gusto.
5. Abre una ficha y despliega **Monografía MHT 2010** para leer el texto
   completo del manual del MINSAL, con sus páginas de referencia.

También puedes servirla desde una carpeta compartida:

```powershell
python -m http.server 8000
# luego abre http://localhost:8000/
```

## Versión Android

El APK listo para instalar está en
`dist\103-Hierbas-Medicinales-1.0.apk` (~29,7 MB, Android 8.0 o superior).

1. Copia el APK al teléfono (cable, Google Drive, correo…).
2. Ábrelo y acepta instalar desde origen desconocido si el sistema lo pide.
3. La app aparece como **103 Hierbas** y funciona sin conexión.

La app es un envoltorio nativo (WebView) con la interfaz, las 103 fichas y las
**312 fotografías dentro del APK**: no pide permiso de internet y guarda las
favoritas en el propio dispositivo.

### Compilar el APK

Requisitos: JDK 17+ y Android SDK 34 (Android Studio sirve). Desde la raíz:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\sync_android.ps1
cd android
.\gradlew.bat assembleRelease
```

El APK queda en `android\app\build\outputs\apk\release\app-release.apk`.
Si cambias la app web, ejecuta primero `scripts\sync_android.ps1` para copiar
`index.html`, `styles.css`, `app.js`, `data/` e `img/fotos/` a `assets/www`.
El script limpia los assets anteriores antes de copiar, así no quedan fotos
obsoletas dentro del APK.

La firma usa `android\keystore\hierbas.jks` (datos en
`android\keystore.properties`, contraseña `hierbas103`). Es una clave local de
uso personal: consérvala si quieres instalar actualizaciones sobre la misma app.
Para publicar en Google Play debes usar tu propia clave y subir un `.aab`.

## Versión iPhone y iPad (iOS)

iOS no instala APK. Hay dos caminos, explicados paso a paso en `IOS.md`:

- **PWA instalable** (gratis, sin Mac): publica la carpeta `site/` en cualquier
  hosting HTTPS (GitHub Pages, Netlify, Cloudflare Pages) y desde Safari elige
  *Compartir → Añadir a pantalla de inicio*. Queda con su icono propio y funciona
  sin conexión.
- **IPA nativo**: `mobile/` contiene el proyecto Capacitor. Se compila con
  `bash mobile/build-ios.sh hierbas` en un Mac, o en la nube con el flujo
  `.github/workflows/ios.yml`, que deja los siete IPA sin firmar como
  artefactos. Para instalarlos hay que firmarlos con Sideloadly/AltStore
  (Apple ID gratis, 7 días) o con una cuenta de Apple Developer.

Cada app ya incluye `manifest.webmanifest`, `sw.js` e iconos en `icons/`.
Si cambias una app, ejecuta `python scripts\build_pwa.py` para regenerarlos.

## Funciones

- **Búsqueda tolerante a tildes y mayúsculas**, por palabras: `manz` encuentra
  *Manzanilla*, `insomnio` encuentra todas las plantas con ese efecto y
  `salicilatos` encuentra las que los contienen según el MINSAL. Los nombres y
  alias pesan más que el texto de efectos y monografías.
- **11 categorías** (Digestivo, Dolor y reumatismo, Fiebre e infección, Piel,
  Urinario, Respiratorio, Ginecológico, Circulatorio, Nervioso, Metabólico,
  Boca y ojos) con contador de plantas.
- **Glosario de síntomas**: 61 malestares explicados en lenguaje simple, con
  sus alias y las plantas asociadas. Se abre desde el botón «Síntomas» o desde
  la portada, se puede buscar por nombre o definición y, al elegir uno, filtra
  las fichas correspondientes. Los alias también funcionan en el buscador
  principal («agruras», «lumbago», «halitosis»…).
- **Ficha completa** de cada planta: nombre común y científico, alias, partes
  usadas, usos tradicionales, preparación, efectos (con glosario de las
  llamadas al pie), precauciones y otros antecedentes.
- **Galería de fotografías**: tres fotos por planta (cuatro en Anís, Romaza y
  Zarzaparrilla, que reúnen dos especies). La portada abre la galería; se puede
  cambiar con las flechas, las miniaturas o un deslizamiento en móvil. Cada foto
  muestra su autor, fuente y licencia con enlaces.
- **Monografía MHT 2010**: sección desplegable en cada ficha con el texto
  literal del manual *Medicina Herbal Tradicional* (MINSAL): descripción,
  nombres populares, farmacognosia, farmacodinamia, presentación comercial,
  cultivo y hábitat, entre otras. Está cerrada por defecto e indexada en la
  búsqueda. En el Anís se separan el anís verde y el anís estrellado.
- **Guardadas**: marca favoritas; se conservan en el navegador
  (`localStorage`, clave `hierbas.favoritas.v1`).
- **Sorpréndeme**: abre una planta al azar.
- **Enlaces directos**: cada ficha tiene URL propia (`index.html#planta-42`),
  con navegación anterior/siguiente.
- **Atajos de teclado**: `/` enfoca el buscador, `Esc` cierra la ficha,
  `←` / `→` cambian de planta.
- Diseño adaptable a móvil e impresión de fichas (al imprimir, las monografías
  se abren automáticamente).

## Estructura

```
index.html            Interfaz (sin dependencias)
styles.css            Estilos, diseño adaptable e impresión
app.js                Búsqueda, filtros, favoritas, fichas y rutas
data/plantas.js       Dataset que carga la app (window.PLANTAS_DATA)
data/plantas.json     El mismo dataset en JSON, para reutilizarlo
data/sintomas.js      Glosario de 61 síntomas (window.SINTOMAS_DATA)
img/fotos/            312 fotografías WebP de las fichas
img/001.jpeg … 103.jpeg  Ilustraciones originales del libro (fuente, no se usan en la app)
scripts/fetch_fotos.py   Descarga y optimiza fotos de iNaturalist y Commons
scripts/build_final.py   Extractor PDF → datos + imágenes (FUCOA 2022)
scripts/build_mht.py     Integra las monografías MINSAL 2010 al dataset
scripts/sync_android.ps1 Copia la app web dentro del proyecto Android
android/                 Proyecto Android (WebView + assets/www)
dist/                    APK firmado listo para instalar
manifest.webmanifest     Instalación como PWA (una por app)
sw.js                    Service worker: uso sin conexión
icons/                   Iconos PWA/iOS de cada app (192, 512, 1024, maskable)
scripts/build_pwa.py     Genera iconos, manifest, sw.js y etiquetas iOS
scripts/build_site.mjs   Arma site/ con las 11 apps para publicarlas
mobile/                  Proyecto Capacitor y script para compilar IPA
.github/workflows/       CI: IPA en macOS y PWA en GitHub Pages
IOS.md                   Guía de iPhone/iPad (PWA e IPA)
```

`data/plantas.js` existe porque abrir el archivo con `file://` impide leer un
JSON por `fetch`; así el buscador funciona sin servidor.

## Regenerar los datos

Solo si quieres reconstruir el dataset desde los PDF originales:

```powershell
python -m pip install pymupdf requests pillow
python scripts/build_final.py
python scripts/build_mht.py --write
python scripts/fetch_fotos.py
```

`build_final.py` lee el PDF de FUCOA indicado en su primera línea y escribe
`data/plantas.js`, `data/plantas.json` e `img/001.jpeg`…`img/103.jpeg`.
`build_mht.py` lee el PDF del MINSAL, agrega el campo `mht` a cada planta y
actualiza `data/plantas.js` y `data/plantas.json`; si se ejecuta sin `--write`,
solo genera una revisión legible en `work_mht_review.txt`. Si los PDF están en
otra ruta, edita las constantes `PDF` al inicio de cada script.

`fetch_fotos.py` descarga las fotografías de iNaturalist (y usa Wikimedia
Commons como respaldo), elige tres por planta y las guarda como WebP de 900 px
de lado mayor y calidad 80. Acepta `--only 7,49` para regenerar solo algunas
fichas y `--no-write` para revisar sin modificar el dataset. Las respuestas de
las API se guardan en `work_fotos_cache.json`, de modo que se puede repetir el
proceso sin volver a consultar los sitios.

Cada registro tiene esta forma (se abreviaron los textos):

```json
{
  "num": 49,
  "nombre": "Manzanilla",
  "alias": ["Manzanilla"],
  "cientifico": "Matricaria recutita L.",
  "partes": "flores",
  "usos": "a) uso interno: trastornos digestivos…",
  "indicaciones": "…",
  "preparacion": "…",
  "efectos": "antibacteriano1, antiespasmódico2, …",
  "efectos_lista": [
    { "t": "antibacteriano", "n": 1 },
    { "t": "anti-inflamatorio", "n": null }
  ],
  "notas": { "1": "Mata las bacterias o impide su desarrollo." },
  "precauciones": "…",
  "otros": "…",
  "categorias": ["Digestivo", "Urinario", "Nervioso"],
  "imagen": "img/fotos/049_1.webp",
  "fotos": [
    {
      "src": "img/fotos/049_1.webp",
      "autor": "Björn Sothmann",
      "lic": "CC BY-SA",
      "fuente": "iNaturalist",
      "enlace": "https://www.inaturalist.org/photos/83129359",
      "ancho": 900,
      "alto": 600
    }
  ],
  "pagina": 30,
  "paginas": [30],
  "busqueda": "texto normalizado para buscar",
  "mht": {
    "paginas": [61, 62],
    "cientifico": "Matricaria recutita",
    "secciones": [
      { "t": "Nombres populares", "x": "manzanilla…" },
      { "t": "Descripción", "x": "…" },
      { "t": "Cultivo y hábitat", "x": "…" }
    ],
    "texto": "todo el texto de las secciones, para buscar"
  }
}
```

`efectos_lista[].n` remite a la llamada al pie en `notas`; `null` cuando el efecto
no tiene glosario. `busqueda` es el texto en minúsculas y sin tildes que usa el
buscador, y `paginas` son las páginas del PDF de FUCOA donde aparece la planta.
En `mht`, `paginas` son las páginas impresas del manual MINSAL (se muestran como
«págs. 61–62»), `secciones` conserva el orden y los títulos del libro —con
`sub` para el anís verde y el anís estrellado— y `texto` es la versión plana que
se indexa en la búsqueda.

`imagen` es la portada de la tarjeta y coincide con el `src` de la primera
foto; `fotos` alimenta la galería de la ficha. En las fichas de dos especies
(Anís, Romaza y Zarzaparrilla) cada foto puede incluir `nota` con el nombre
científico de la especie que muestra.

## Sobre las fotografías

Las 312 fotografías (27,95 MB en WebP) se obtuvieron de **iNaturalist** y
**Wikimedia Commons**.
Solo se aceptan imágenes con licencias CC0, CC BY, CC BY-SA o dominio público;
se descartan las licencias NC (no comercial) y ND (sin obras derivadas). Se
priorizan autores distintos y se evitan láminas botánicas antiguas o imágenes
que no correspondan a la planta.

Cada foto se guarda en `img/fotos/NNN_1.webp`… y se reduce a 900 px de lado
mayor con calidad WebP 80. El autor, la fuente y la licencia se muestran al pie
de la imagen en cada ficha, con enlaces a la página original y al texto de la
licencia. Todas las fotos van dentro de la app y del APK: no se cargan desde
internet al usarla. La selección es una elección editorial para ilustrar las
especies y no sustituye las ilustraciones originales de FUCOA.

## Sobre los datos

Los textos son **transcripción literal** de los libros, incluidas sus variantes
de escritura (por ejemplo «Tropaelum majus», «antiespasmodico»). Las categorías
son una clasificación automática por palabras clave sobre los usos y efectos
descritos, solo para facilitar la búsqueda. En las monografías se excluyeron los
recuadros «PROPIEDADES» (que repiten la ficha de FUCOA), los pies de foto y las
URL, pero se conserva el resto del texto tal como aparece.

**Aviso:** la información es de carácter tradicional y educativo, tal como la
publican los libros. No reemplaza el diagnóstico ni el tratamiento de un
profesional de la salud. Varias plantas tienen precauciones explícitas
(embarazo, lactancia, dosis); respétalas y consulta a un especialista.

## Fuentes

- *103 Hierbas Medicinales*, Fundación de Comunicaciones, Capacitación y Cultura
  del Agro (FUCOA), Ministerio de Agricultura de Chile, 2022.
- *Medicina Herbal Tradicional*, Ministerio de Salud de Chile (MINSAL), 2010.
- Fotografías de iNaturalist (https://www.inaturalist.org) y Wikimedia Commons
  (https://commons.wikimedia.org), con las licencias indicadas en cada ficha.

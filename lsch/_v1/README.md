# Señario · Diccionario LSCh para aprender

App web estática para aprender **Lengua de Señas Chilena (LSCh)** con las señas del
*Diccionario Bilingüe Lengua de Señas Chilena–Español* (X. Acuña, D. Adamo e I. Cabrera,
UMCE, 2009), **tomos A–H e I–Z**.

No es solo un diccionario: incluye exploración, búsqueda, fichas con la secuencia de
fotos, tarjetas con repaso espaciado, quiz y progreso.

Creada por **Francisco Videla Mardones** para uso educativo y sin fines comerciales.

## Cómo abrirla

- Doble clic en `index.html` (funciona sin servidor, todo es local), o
- `python -m http.server 8765` dentro de esta carpeta y abrir <http://localhost:8765/>.

No necesita instalación, cuentas ni conexión. El progreso se guarda en el navegador
bajo la clave `senario.v1` (se puede borrar desde el diálogo «Acerca de la app»).

## APK para Android

El APK ya compilado está en el escritorio como `Senario-1.0.apk` (~25 MB, Android 5.0+).
Para instalarlo hay que permitir «apps de origen desconocido» la primera vez. Funciona
sin conexión y no pide ningún permiso.

Para recompilarlo después de cambiar la app:

```powershell
cd android
powershell -ExecutionPolicy Bypass -File .\build.ps1
```

Ver `android/README.md` para requisitos, firma y detalles.

## Qué incluye

- **Explorar**: 2.216 señas con buscador (glosa, definición, equivalentes, sinónimos,
  antónimos), filtro por letra (28 grupos, de la A a la Z, con Ch, Ll y Ñ) y por tipo de
  palabra.
- **Ficha**: fotos paso a paso (3.166 en total), definición, equivalentes en español,
  sinónimos, antónimos, categoría gramatical, tomo y página de origen, y enlace directo.
- **Aprender**: mazo diario con repaso espaciado por niveles (0–5; intervalos de
  0, 1, 3, 7, 16 y 35 días) y filtros por letra y tipo.
- **Quiz**: dos formatos (foto → palabra y palabra → foto), 5, 10 o 20 preguntas.
- **Progreso**: porcentaje aprendido, racha semanal, repasos hechos, avance por letra y
  señas guardadas.
- **Favoritos** y **copiar enlace** de cada seña (`#/sena/<id>`).

## Estructura

```
lsch/
├─ index.html            # shell de la app (vistas y diálogos)
├─ styles.css            # diseño, responsive y estilos de impresión
├─ app.js                # rutas, explorador, ficha, repaso, quiz, progreso
├─ data/
│  ├─ senas.js           # dataset que consume la app (window.LSCH_DATA)
│  └─ senas.json         # mismo dataset en JSON plano
├─ img/firmas/           # 3.166 fotografías en WebP (~24 MB)
├─ scripts/
│  └─ build_lsch.py      # extractor y generador del dataset y las imágenes
└─ android/              # proyecto y script para compilar el APK
```

## Regenerar los datos

Requiere Python 3 con `pymupdf` y `pillow`, y los dos PDF del diccionario.
Los primeros tomos no van incluidos en el repositorio.

```bash
pip install pymupdf pillow
python scripts/build_lsch.py
```

Por defecto lee los dos PDF desde `Descargas` (ver `DEFAULT_BOOKS` en el script). También
acepta rutas explícitas, en orden:

```bash
python scripts/build_lsch.py "ruta/A-H.pdf" "ruta/I-Z.pdf"
```

El pipeline:

1. Detecta la letra de cada página por el encabezado (tolera que los tomos tengan
   tamaños de página distintos: todo se reescala al marco del tomo A–H).
2. Agrupa títulos, definiciones, equivalentes y fotos por bandas horizontales.
3. Extrae cada foto, la normaliza a 384 px de alto, le aplica autocontraste y enfoque, y
   la guarda como WebP (calidad 82).
4. Escribe `data/senas.js` y `data/senas.json`, y reemplaza `img/firmas/`.

Los `id` de las señas son estables mientras no cambie el orden de los PDF, así que el
progreso guardado sigue siendo válido al regenerar.

## Cifras

| Dato | Valor |
| --- | --- |
| Señas | 2.216 (1.095 del tomo A–H, 1.121 del tomo I–Z) |
| Fotografías | 3.166 |
| Letras | 28 (no hay sección X en el diccionario) |
| Páginas de origen | 742 (349 + 393) |

Familias: sustantivo 1.394, verbo 394, adjetivo 246, nombre propio 109, adverbio 34,
expresión 28, pronombre 3, preposición 2 y 6 sin categoría en el libro.

## Créditos y derechos

Contenido tomado del *Diccionario Bilingüe Lengua de Señas Chilena–Español* de Ximena
Acuña Robertson, Dora Adamo Quintela e Irene Cabrera Ramirez (UMCE, 2009), con fines
educativos y de aprendizaje.

Señario es un proyecto educativo de **Francisco Videla Mardones**, sin fines
comerciales.

Las fotografías pertenecen a sus autoras. El diccionario indica: «Prohibida la
reproducción total o parcial de los textos, sin expresa autorización de las autoras».
Antes de publicar o distribuir esta app conviene pedir autorización a las autoras o a la
UMCE. La LSCh tiene variaciones regionales; estos tomos recogen señas de la Región
Metropolitana.

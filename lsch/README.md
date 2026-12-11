# Señario · Lengua de Señas Chilena paso a paso

App web estática para aprender **Lengua de Señas Chilena (LSCh)** con las señas del
*Diccionario Bilingüe Lengua de Señas Chilena–Español* (Ximena Acuña Robertson,
Dora Adamo Quintela e Irene Cabrera Ramirez, UMCE, 2009), tomos A–H e I–Z.

No es solo un diccionario: es un curso corto y ordenado. Treinta lecciones en seis
etapas, con vocabulario, práctica, alfabeto dactilológico, cultura sorda y progreso
guardado en el propio dispositivo.

Creada por **Francisco Videla Mardones** para uso educativo y sin fines comerciales.

## Cómo abrirla

- Doble clic en `index.html`: funciona sin servidor ni conexión, con rutas relativas y
  `file://`. El progreso se guarda en el navegador.
- O, si prefieres un servidor local:

```bash
python -m http.server 8765
```

y abrir <http://localhost:8765/>.

No hay cuentas, nube, analítica, publicidad ni dependencias externas. La app no pide
ningún permiso y puede usarse sin internet.

## La ruta: 30 lecciones en 6 etapas

Cada lección tiene una introducción, el vocabulario en fichas con fotografías, una
frase modelo, un consejo y una práctica de 6 preguntas. La siguiente lección se abre
al conseguir **al menos 75 %** en la anterior.

| Etapa | Lecciones |
| --- | --- |
| **Empezar** | La LSCh es una lengua · Escuchar con los ojos · El alfabeto, primera parte · El alfabeto, segunda parte |
| **Saludar** | Hola y chao · Por favor y gracias · Quién soy · Te presento a… · ¿Cómo estás? |
| **Personas** | Mi familia · Abuelos y tíos · Describir personas · Amistad y respeto · Cómo estoy |
| **Vida diaria** | La casa · Cocina y patio · En la mesa · Hambre y sed · Hoy, ayer, mañana · La semana y el año |
| **Conversar** | Querer, poder, saber · Hacer y ayudar · Decir que no · Me gusta, no me gusta · Ir y venir por la ciudad · Preguntar más |
| **Cultura sorda** | Una comunidad con historia · Derechos lingüísticos · Aprender y enseñar · Pedir ayuda en salud |

### Estrellas y desbloqueo

| Resultado | Estrellas |
| --- | --- |
| 75 %–84 % | 1 estrella · aprueba y abre la siguiente lección |
| 85 %–94 % | 2 estrellas |
| 95 %–100 % | 3 estrellas |

Se guarda la **mejor** nota de cada lección. Repetirla nunca baja las estrellas ya
conseguidas.

## Qué incluye

- **Inicio**: continuación de la ruta, resumen de avance y accesos a práctica,
  diccionario, alfabeto y cultura.
- **Ruta**: las seis etapas, con lecciones bloqueadas, estrellas y progreso por etapa.
- **Lección**: introducción → vocabulario con fotografías → frase en LSCh → práctica.
  La práctica mezcla cuatro tipos de pregunta: reconocer la seña, elegir su
  significado, asociar una definición y elegir la fotografía correcta.
- **Práctica libre**: señas de la ruta, todo el diccionario, las que más cuestan, las
  favoritas o el alfabeto. Permite elegir la cantidad de preguntas.
- **Diccionario**: 2.216 señas con buscador por glosa, definición, equivalentes,
  sinónimos y antónimos; filtro por letra (28 grupos, con Ch, Ll y Ñ) y por tipo de
  palabra.
- **Ficha de seña**: fotografías paso a paso (3.166 en total), definición,
  equivalentes, sinónimos, antónimos, categoría gramatical, tomo y página de origen,
  lecciones en que aparece, favorito y práctica de esa seña.
- **Alfabeto dactilológico**: las 27 letras (las 26 del español más la Ñ), detalle de
  cada configuración manual, deletreador de nombres y práctica.
- **Cultura sorda**: seis lecturas breves sobre la lengua, la comunidad, la Ley 21.303,
  la educación bilingüe, el rol del intérprete y cómo aprender con respeto.
- **Progreso**: lecciones completadas, estrellas, señas vistas y aprendidas, racha de
  días y repaso de las señas más difíciles.
- **Ajustes**: texto normal o grande, alto contraste, reducción de animaciones y borrado
  del progreso. La app también respeta `prefers-reduced-motion` y ofrece navegación por
  teclado (teclas 1–4 y Enter en las preguntas).

## Cómo se guarda el progreso

Todo vive en `localStorage`, bajo la clave **`senario.pasoapaso.v1`**:

- lecciones y estrellas;
- respuestas y nivel de repaso de cada seña;
- favoritos;
- días de actividad (racha);
- preferencias de lectura.

Si existe la clave antigua `senario.v1` (versión 1), la app recupera automáticamente
las señas practicadas, los favoritos y los días de actividad, y avisa con un mensaje.
El borrado se hace desde **Ajustes → Borrar todo mi progreso**; pide confirmación.

## Estructura

```text
lsch/
├─ index.html              # shell: topbar, pestañas, ajustes, pie
├─ styles.css              # diseño, responsive, alto contraste e impresión
├─ js/
│  ├─ core.js              # estado, migración, índices, desbloqueo, estadísticas, router
│  ├─ views.js             # inicio, ruta, progreso, acerca y páginas de error
│  ├─ lesson.js            # lecciones, motor de preguntas, práctica y teclado
│  ├─ dictionary.js        # diccionario, ficha, alfabeto y deletreador
│  ├─ culture.js           # lista y lector de artículos
│  └─ boot.js              # ajustes, accesibilidad, foco y arranque
├─ data/
│  ├─ curso.js             # 30 lecciones, 6 etapas y 6 lecturas de cultura
│  ├─ senas.js             # dataset que consume la app (window.LSCH_DATA)
│  └─ senas.json           # mismo dataset en JSON plano (no se incluye en el APK)
├─ img/firmas/             # 3.166 fotografías en WebP (~24 MB)
├─ img/alfabeto/           # 27 configuraciones manuales en WebP (~314 KB)
├─ scripts/
│  └─ build_lsch.py        # extractor y generador del dataset y las imágenes
├─ check_curso.js          # valida que todas las glosas del curso existan
├─ android/                # proyecto y script para compilar el APK
└─ _v1/                    # copia de la versión 1 (no se incluye en el APK)
```

## APK para Android

El APK compilado se entrega como **`Senario-2.0.apk`** (~25 MB, Android 5.0+). Se
instala encima de la versión 1.0 sin perder el progreso, porque conserva el paquete
`cl.senario.lsch` y la misma clave de firma.

Para instalarlo:

1. Copia el APK al teléfono.
2. Al abrirlo, permite «instalar apps desconocidas» para la app con la que lo abras.
3. Instala. No pide conexión ni permisos.

Al ser una firma propia (fuera de Play Store), Play Protect puede mostrar un aviso la
primera vez; es normal.

Para recompilarlo:

```powershell
cd android
powershell -ExecutionPolicy Bypass -File .\build.ps1
```

Ver `android/README.md` para requisitos, firma y detalles del envoltorio WebView.

## iPhone y iPad (iOS)

La app se puede instalar como **PWA** desde Safari (*Compartir → Añadir a
pantalla de inicio*) si se publica con HTTPS, y el proyecto `mobile/` de la raíz
permite compilar un **IPA** con Capacitor conservando el bundle
`cl.senario.lsch`. La guía completa está en [`IOS.md`](../IOS.md).

## Regenerar los datos

Requiere Python 3 con `pymupdf` y `pillow`, y los dos PDF del diccionario. Los PDF no
van incluidos en el repositorio.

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

1. Detecta la letra de cada página por el encabezado y normaliza los tamaños de página.
2. Agrupa títulos, definiciones, equivalentes y fotos por bandas horizontales.
3. Extrae cada foto, la normaliza a 384 px de alto, aplica autocontraste y enfoque, y la
   guarda como WebP.
4. Escribe `data/senas.js` y `data/senas.json`, y reemplaza `img/firmas/`.

Los `id` de las señas son estables mientras no cambie el orden de los PDF, así que el
progreso guardado sigue siendo válido al regenerar.

Para comprobar el currículo después de editarlo:

```bash
node check_curso.js
# lecciones 30 etapas 6 errores 0
```

## Cifras

| Dato | Valor |
| --- | --- |
| Lecciones | 30 en 6 etapas |
| Señas del diccionario | 2.216 (1.095 del tomo A–H, 1.121 del tomo I–Z) |
| Fotografías | 3.166 |
| Letras del diccionario | 28 (no hay sección X en el libro) |
| Páginas de origen | 742 (349 + 393) |
| Alfabeto dactilológico | 27 letras |

Familias: sustantivo 1.394, verbo 394, adjetivo 246, nombre propio 109, adverbio 34,
expresión 28, pronombre 3, preposición 2 y 6 sin categoría en el libro.

## Créditos y derechos

**Contenido léxico y fotografías:** *Diccionario Bilingüe Lengua de Señas
Chilena–Español* de Ximena Acuña Robertson, Dora Adamo Quintela e Irene Cabrera
Ramirez (UMCE, 2009), tomos A–H e I–Z. Se usa con fines educativos y de aprendizaje,
sin fines comerciales.

**Alfabeto dactilológico:** lámina *Alfabeto Manual Chileno* de **Nekotaub**, publicada
en Wikimedia Commons bajo licencia
[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Las celdas fueron
recortadas y limpiadas para esta app; las imágenes derivadas conservan la misma
licencia. Fuente:
<https://commons.wikimedia.org/wiki/File:Alfabeto_Manual_Chileno.png>.

**Textos de cultura sorda:** elaborados para esta app a partir de la Ley 20.422, la
Ley 21.303, documentos de SENADIS y la introducción del diccionario. Las fuentes se
citan al final de cada lectura.

El diccionario indica: «Prohibida la reproducción total o parcial de los textos, sin
expresa autorización de las autoras». Antes de publicar o distribuir esta app conviene
pedir autorización a las autoras o a la UMCE. La LSCh tiene variaciones regionales;
estos tomos recogen señas de la Región Metropolitana.

Señario es un proyecto educativo de **Francisco Videla Mardones**, sin fines
comerciales. Diseño y desarrollo independientes, sin dependencias externas.

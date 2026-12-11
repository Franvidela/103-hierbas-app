# Origami

App en español para aprender papiroflexia con un catálogo de **36 figuras**, guías paso a paso, fotos de referencia y **un reto nuevo cada día**. Funciona sin conexión, sin cuentas y sin dependencias: es HTML, CSS y JavaScript estáticos.

## Qué incluye

- **36 figuras en seis colecciones**: animales, flores, aviación y barcos, juguetes, cajas y sobres, y decoración.
- **Guías en español** con dificultad, tiempo estimado, tipo de papel, consejos, curiosidades y enlace al tutorial original.
- **Diagramas originales en las 36 figuras**: cada paso muestra la forma del papel, la línea de doblez y la flecha del movimiento. Cinco figuras usan un simulador de dobleces planos y las demás, esquemas de formas de papel.
- **Referencia del modelo terminado** dentro del visor: fotografía libre con crédito y enlace al tutorial.
- **36 fotos de portada** de Wikimedia Commons con licencia libre y atribución visible en cada ficha.
- **Reto del día**: un modelo distinto por fecha, racha, historial y opción de saltar a otro al azar.
- **Buscador y filtros** por texto, colección, nivel y favoritos, con orden por destacados, nombre, tiempo o dificultad.
- **Progreso local**: figuras favoritas, figuras terminadas, retos completados, racha y actividad reciente en `localStorage` (clave `origami.v1`).
- **Guía imprimible** de cada figura y botón para compartir el enlace.
- **PWA instalable** con manifest, service worker e iconos; funciona sin conexión tras la primera visita.

## Rutas

| Ruta | Pantalla |
| --- | --- |
| `#/inicio` | Portada, reto del día y figuras para empezar |
| `#/catalogo` | Catálogo con búsqueda y filtros; los filtros quedan en la URL |
| `#/modelo/<id>` | Ficha completa de una figura |
| `#/modelo/<id>/paso/<n>` | Visor de pasos con diagrama, referencia terminada y texto |
| `#/reto` | Reto diario, reglas, estadísticas e historial |
| `#/progreso` | Porcentaje, terminados, favoritos, racha y actividad |
| `#/acerca` | Proyecto, materiales, fuentes y créditos de fotos |

En el visor de pasos: `←` y `→` cambian de paso, `Esc` vuelve a la ficha y `P` abre la impresión.

## Cómo usarla

1. Abre `origami/index.html` en un navegador moderno.
2. Si el navegador bloquea `localStorage` o el service worker con `file://`, sirve la carpeta:

   ```powershell
   python -m http.server 8765
   ```

   Y entra en <http://localhost:8765/origami/>.

No hace falta internet para navegar el catálogo ni para ver las guías una vez cargada la app.

## Estructura

```
origami/
├─ index.html              Shell, navegación y carga de módulos
├─ styles.css              Tema de papel, diseño adaptable e impresión
├─ icon.svg                Icono vectorial
├─ data/
│  ├─ modelos.js           36 fichas, pasos, consejos y fuentes
│  ├─ diagramas.js         Secuencias originales de las 36 figuras
│  └─ fotos.js             Rutas, autoría y licencia de las fotos
├─ js/
│  ├─ diagrama.js          Simulador de dobleces planos y render SVG
│  ├─ core.js              Estado, utilidades, datos, reto diario y tarjetas
│  ├─ arte.js              Portadas procedurales, fotos y motivos a medida
│  ├─ views.js             Inicio, catálogo, ficha y guía imprimible
│  ├─ guide.js             Pasos, reto, progreso, acerca y 404
│  └─ app.js               Router por hash, eventos, filtros y atajos
├─ img/modelos/            Fotos WebP 640 × 480
├─ icons/                  Iconos PWA/iOS generados
└─ android/                Proyecto Android (WebView + assets/www)
```

No hay compilación ni paquetes para la versión web. Los módulos se cargan en orden desde `index.html`.

## Datos y fuentes

Las instrucciones son resúmenes propios en español; no se copian diagramas de terceros. Cada ficha enlaza al tutorial que se usó como referencia:

- [Origami Guide](https://origami.guide/) — catálogo de figuras tradicionales y modernas.
- [Fold'NFly](https://www.foldnfly.com/) — aviones de papel y planeadores.
- [Wikimedia Commons](https://commons.wikimedia.org/) — fotografías con licencias CC0, dominio público, CC BY o CC BY-SA.

Los diagramas se dibujan desde cero en `js/diagrama.js`, con dos familias que comparten el mismo render SVG:

- **Simulados** (`foldTo`, `fold`, `flip`, `manual`): un simulador recorta polígonos, refleja las solapas y calcula la flecha del doblez. Se usan en comecocos, flor de 8 pétalos, sobre, bomba de agua y zorro.
- **Esquemas** (`state`): una forma de papel predefinida más la línea de doblez y la flecha del movimiento. Cubren las 31 figuras restantes y permiten representar pliegues que un doblez plano no puede simular, como el petal fold o el reverse fold.

Cada paso del visor muestra la forma *anterior* con el pliegue por hacer; al avanzar aparece la forma resultante. El marco `frame: [0, 0, 1, 1]` mantiene la escala relativa del papel entre pasos. Las secuencias y las claves de doblez se validan con:

```powershell
node scripts/origami_check.js
```

El script comprueba polígonos, coordenadas, áreas y SVG, y genera hojas de contacto `_test-*.html` para revisar el dibujo de todas las figuras.

Las fotos y sus créditos están en `origami/data/fotos.js`; la ficha muestra autor, título y licencia. El pipeline reproducible es `scripts/fetch_origami_fotos.py`.

## Añadir una figura

1. Agrega el objeto en `origami/data/modelos.js` con un `id` único, categoría, nivel, tiempo, papel, resumen, consejos y `fuentes`.
2. Añade sus pasos en `pasos` o enlaza una secuencia de `data/diagramas.js` con `diagrama: 'id'`. Para un esquema nuevo, define la forma en `SHAPES` y encadena pasos con `st('forma', 'texto', { c, a, i })`.
3. Opcional: agrega una foto en `data/fotos.js` y el archivo WebP en `img/modelos/`.
4. Valida la secuencia con `node scripts/origami_check.js` y revisa la hoja de contacto de su categoría.

## PWA y publicación

Desde la raíz del repositorio:

```powershell
python scripts/build_pwa.py origami   # iconos, manifest, sw.js y etiquetas
node scripts/build_site.mjs           # copia las apps a site/
```

El service worker precarga la interfaz, los datos y las 36 fotos (~1,2 MB). La app también está incluida en `mobile/apps.json` con el identificador `cl.origami.pasoapaso` para empaquetarla como app nativa desde `mobile/`.

## App Android (APK)

La carpeta `origami/android/` contiene un envoltorio nativo mínimo: un `WebView` que sirve `assets/www` desde el propio APK, sin permisos de internet ni dependencias de Capacitor. Funciona sin conexión y conserva el progreso en `localStorage`.

Requisitos: JDK 17 o superior y Android SDK 34. Desde la raíz del repositorio:

```powershell
powershell -ExecutionPolicy Bypass -File origami\android\build-apk.ps1
```

El script copia la app web a `origami/android/app/src/main/assets/www`, compila la variante `release` y deja el resultado en:

```
dist/Origami-1.0.apk
```

La firma usa `origami/android/keystore/origami.jks` (datos en `origami/android/keystore.properties`). Es una clave local de uso personal: no se publica ni se comparte. El APK pide Android 8.0 (API 26) o superior.

## Accesibilidad y límites

- HTML semántico, navegación etiquetada, foco visible y avisos con `aria-live`.
- Botones grandes, objetivos táctiles cómodos y diseño adaptable a móvil.
- Respeta `prefers-reduced-motion`.
- Las imágenes decorativas llevan `alt=""`; las portadas, los diagramas y la referencia del modelo terminado tienen etiquetas descriptivas.
- El progreso se guarda solo en el navegador donde se usa la app; no hay cuentas ni sincronización.
- Las fotos son referencias de modelos ya doblados y los diagramas son esquemas simplificados: enseñan la dirección del pliegue, no cada detalle del modelo.
- Es material educativo: la dificultad y el tiempo son estimaciones para una persona que dobla por primera vez.

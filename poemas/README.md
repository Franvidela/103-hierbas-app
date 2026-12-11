# Poemario

Una antología portátil de poesía clásica, épica, histórica y moderna, con una
amplia selección de autores chilenos y latinoamericanos. Cada jornada la app
entrega un poema distinto de dominio público, lo archiva en el dispositivo y
permite guardar favoritos, escuchar los versos, copiarlos, compartirlos o
imprimirlos. Funciona sin conexión y sin cuentas.

## Contenido

- **200 poemas y fragmentos** de autores cuya obra pertenece al dominio público:
  epopeyas antiguas y medievales (Gilgamesh, Ilíada, Odisea, Eneida,
  Mahabharata, Ramayana, Beowulf, Enuma Elish, Cantar de las huestes de Ígor),
  poesía grecolatina, clásica china, persa y árabe-andalusí, Edad Media,
  Renacimiento, Siglo de Oro, Neoclasicismo, Romanticismo, Simbolismo,
  Modernismo, vanguardias, haiku, tradición oral y poesía prehispánica.
- **Selección chilena y latinoamericana**: Pedro de Oña, Carlos Pezoa Véliz,
  Pedro Prado, Manuel Magallanes Moure, Andrés Bello, Delmira Agustini,
  Abraham Valdelomar, José María Eguren, Rafael Pombo, José Asunción Silva,
  Rubén Darío, Amado Nervo, Sor Juana Inés de la Cruz, César Vallejo y una
  amplia representación de Argentina, Uruguay, Paraguay, Bolivia, Perú,
  Ecuador, Colombia, Venezuela, México, Centroamérica, el Caribe y Brasil.
  Nuevas corrientes: poesía chilena, poesía gauchesca, negrismo e indigenismo.
- Cada ficha incluye título, subtítulo, autor, país, época, corriente, temas,
  nota contextual y traducción cuando corresponde.
- Las traducciones acreditadas son de dominio público (Luis Segalá y Estalella,
  Bartolomé Mitre, Luis Gómez de Tapia); las demás se presentan como
  «Versión libre».
- Los fragmentos están marcados con `fragmento: true`.

## Funciones

- **Poema de hoy**: selección determinista a partir de la fecha local. Todos los
  poemas aparecen una vez por ciclo, en un orden mezclado distinto cada ciclo.
- **Mi colección**: archivo automático de cada jornada, racha de lectura y
  estadísticas.
- **Favoritos** con almacenamiento local.
- **Antología** con búsqueda por texto, filtros por corriente y tema, y orden
  por título, autor o favoritos.
- **Lectura en voz alta** con `speechSynthesis` (voz del sistema, español).
- **Compartir, copiar e imprimir** con hoja de estilos de impresión.
- **Modo día / noche** y diseño adaptable a móvil.
- **Exportar / importar** la colección en JSON.
- **PWA offline**: manifest, iconos y service worker generados.

## Estructura

```
poemas/
├── index.html
├── styles.css
├── icon.svg
├── data/poemas.js        # antología y metadatos
├── js/core.js            # estado, selección diaria, archivo, utilidades
├── js/views.js           # portada, antología, poema, colección, acerca
├── js/app.js             # router por hash, filtros y acciones
├── icons/                # generado por scripts/build_pwa.py
├── manifest.webmanifest  # generado
├── sw.js                 # generado
├── android/              # envoltorio WebView y build-apk.ps1
└── README.md
```

## Datos y almacenamiento

El estado se guarda en `localStorage` bajo la clave `poemario.v1`:

```js
{
  inicio: "2026-11-07",          // primer día de uso
  dias: { "2026-11-07": { id: "iliada", leido: false } },
  favoritos: { "odisea": 1760000000000 },
  leidos: { "iliada": 1760000000000 },
  ajustes: { tema: "auto" }     // auto | dia | noche
}
```

La selección diaria cuenta los días transcurridos desde el primer uso
(`inicio`), los divide en ciclos del tamaño de la antología y mezcla cada ciclo
con un generador determinista sembrado por esa fecha y el número de ciclo. El
mismo día produce siempre el mismo poema en el mismo dispositivo, y un poema no
se repite dentro de un ciclo.

## Desarrollo

No hay dependencias ni compilación. Para probar en local:

```bash
python -m http.server 8080
# abrir http://localhost:8080/poemas/
```

Para regenerar los archivos PWA y la portada del sitio:

```bash
python scripts/build_pwa.py poemas
node scripts/build_site.mjs
```

La app también se incluye en la compilación móvil de Capacitor a través de
`mobile/apps.json`. El APK de Android se compila con
`powershell -ExecutionPolicy Bypass -File poemas/android/build-apk.ps1`.

## Dominio público

Todos los textos incluidos son de dominio público. Las notas son redacción
propia. Si deseas reutilizar la antología, verifica la situación legal en tu
jurisdicción y conserva los créditos de las traducciones.

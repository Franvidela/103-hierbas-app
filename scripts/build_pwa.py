#!/usr/bin/env python3
"""Genera los archivos PWA de las apps (iconos, manifest, service worker).

Uso:
    python scripts/build_pwa.py            # genera todo
    python scripts/build_pwa.py hierbas    # solo una app

El script es idempotente: reescribe iconos, manifest.webmanifest, sw.js y el
bloque <!-- pwa:start --> ... <!-- pwa:end --> de cada index.html.

Con estos archivos la app se puede instalar en iPhone/iPad desde Safari
("Añadir a pantalla de inicio") y funciona sin conexión una vez visitada.
"""

from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent

# ---------------------------------------------------------------------------
# Configuración de cada app
# ---------------------------------------------------------------------------

APPS = {
    "hierbas": {
        "root": ROOT,
        "name": "103 Hierbas Medicinales",
        "short_name": "103 Hierbas",
        "description": (
            "Buscador offline y glosario de síntomas de las 103 hierbas "
            "medicinales de Chile: usos tradicionales (FUCOA 2022) y "
            "monografías de Medicina Herbal Tradicional (MINSAL 2010)."
        ),
        "theme": "#2e5c46",
        "background": "#f5f1e7",
        "icon": ("leaf", "#2e5c46", "#d8e6ce"),
        "categories": ["education", "health", "reference"],
        # Se precargan la interfaz y los datos; las 312 fotos se guardan a
        # medida que se abren las fichas (son ~28 MB).
        "precache": [
            "index.html",
            "styles.css",
            "app.js",
            "data/plantas.js",
            "data/sintomas.js",
        ],
    },
    "braille": {
        "root": ROOT / "braille",
        "name": "Braille paso a paso",
        "short_name": "Braille",
        "description": (
            "Aprende a leer y escribir braille en español con 42 lecciones "
            "progresivas, juegos y un cajetín interactivo. Funciona sin conexión."
        ),
        "theme": "#f6f1e6",
        "background": "#f6f1e6",
        "icon": ("braille", "#171512", "#f6f1e6"),
        "categories": ["education", "accessibility"],
        "precache": [
            "index.html",
            "styles.css",
            "app.js",
            "data/braille.js",
        ],
    },
    "lsch": {
        "root": ROOT / "lsch",
        "name": "SeñaRio · Lengua de Señas Chilena",
        "short_name": "SeñaRio",
        "description": (
            "Curso de Lengua de Señas Chilena en 30 lecciones, con 2.216 señas "
            "del diccionario UMCE, alfabeto dactilológico y cultura sorda. "
            "Funciona sin conexión."
        ),
        "theme": "#f4efe3",
        "background": "#f4efe3",
        "icon": ("hand", "#1e6c59", "#f7f1e6"),
        "categories": ["education", "reference"],
        # Las 3.193 fotos de señas (24 MB) se cachean al usarlas.
        "precache": [
            "index.html",
            "styles.css",
            "data/senas.js",
            "data/curso.js",
            "js/boot.js",
            "js/core.js",
            "js/culture.js",
            "js/dictionary.js",
            "js/lesson.js",
            "js/views.js",
        ],
    },
    "morse": {
        "root": ROOT / "morse",
        "name": "Morse paso a paso",
        "short_name": "Morse",
        "description": (
            "Aprende código morse de oído con lecciones progresivas, un "
            "entrenador adaptativo, manipulador y referencia completa. "
            "Funciona sin conexión."
        ),
        "theme": "#f4efe3",
        "background": "#f4efe3",
        "icon": ("morse", "#1b1915", "#f4efe3"),
        "categories": ["education"],
        "precache": [
            "index.html",
            "styles.css",
            "data/morse.js",
            "js/boot.js",
            "js/core.js",
            "js/keyer.js",
            "js/quiz.js",
            "js/reference.js",
            "js/translator.js",
            "js/views.js",
        ],
    },
    "piano": {
        "root": ROOT / "piano",
        "name": "Piano paso a paso",
        "short_name": "Piano",
        "description": (
            "Aprende piano desde cero con teoría, técnica, lectura, "
            "ejercicios y canciones. Incluye un teclado sintetizado que "
            "funciona sin conexión."
        ),
        "theme": "#1f1b17",
        "background": "#f4efe3",
        "icon": ("piano", "#1f1b17", "#f1d79b"),
        "categories": ["education", "music"],
        "precache": [
            "index.html",
            "styles.css",
            "data.js",
            "js/core.js",
            "js/piano.js",
            "js/views.js",
            "js/practice.js",
            "js/progress.js",
            "icon.svg",
        ],
    },
    "guitarra": {
        "root": ROOT / "guitarra",
        "name": "Guitarra paso a paso",
        "short_name": "Guitarra",
        "description": (
            "Aprende guitarra desde cero con afinador, acordes, escalas, "
            "ritmo y canciones. Incluye un mástil sintetizado que funciona "
            "sin conexión."
        ),
        "theme": "#1f1b17",
        "background": "#f4efe3",
        "icon": ("guitar", "#1f1b17", "#f1d79b"),
        "categories": ["education", "music"],
        "precache": [
            "index.html",
            "styles.css",
            "data.js",
            "js/core.js",
            "js/guitar.js",
            "js/views.js",
            "js/practice.js",
            "js/progress.js",
            "icon.svg",
        ],
    },
    "origami": {
        "root": ROOT / "origami",
        "name": "Origami",
        "short_name": "Origami",
        "description": (
            "36 figuras de papel con guías en español, diagramas originales, "
            "fotos, progreso y un reto nuevo cada día. Funciona sin conexión."
        ),
        "theme": "#f4efe3",
        "background": "#f4efe3",
        "icon": ("origami", "#241f1a", "#f4efe3"),
        "categories": ["education", "lifestyle"],
        # Las 36 fotos de portada pesan ~1,2 MB: conviene tenerlas siempre.
        "precache": [
            "index.html",
            "styles.css",
            "icon.svg",
            "data/modelos.js",
            "data/diagramas.js",
            "data/fotos.js",
            "js/diagrama.js",
            "js/core.js",
            "js/arte.js",
            "js/views.js",
            "js/guide.js",
            "js/app.js",
        ] + [
            f"img/modelos/{p.name}" for p in sorted((ROOT / "origami" / "img" / "modelos").glob("*.webp"))
        ],
    },
    "poemas": {
        "root": ROOT / "poemas",
        "name": "Poemario",
        "short_name": "Poemario",
        "description": (
            "Una antología de 200 poemas clásicos, épicos, históricos y "
            "modernos de dominio público, con una amplia selección chilena y "
            "latinoamericana. Un poema nuevo cada día, archivo personal, "
            "favoritos y lectura en voz alta, sin conexión."
        ),
        "theme": "#f6f0e4",
        "background": "#f6f0e4",
        "icon": ("poema", "#6b2737", "#f3e6d0"),
        "categories": ["education", "lifestyle"],
        "precache": [
            "index.html",
            "styles.css",
            "icon.svg",
            "data/poemas.js",
            "js/core.js",
            "js/views.js",
            "js/app.js",
        ],
    },
    "carta-astral": {
        "root": ROOT / "carta-astral",
        "name": "Carta Astral",
        "short_name": "Carta Astral",
        "description": (
            "Carta natal completa sin conexión: posiciones planetarias, casas, "
            "aspectos, interpretación detallada y una frase para cada día. "
            "Calculada con astronomía real, sin enviar datos a ninguna parte."
        ),
        "theme": "#0b1018",
        "background": "#0b1018",
        "icon": ("carta", "#0b1018", "#d9b26a"),
        "categories": ["lifestyle", "education"],
        "precache": [
            "index.html",
            "styles.css",
            "fonts/simbolos.ttf",
            "data/quiron.js",
            "data/ciudades.js",
            "js/astro.js",
            "js/textos.js",
            "js/rueda.js",
            "js/app.js",
        ],
    },
    "flauta": {
        "root": ROOT / "flauta",
        "name": "Flauta Traversa · Método",
        "short_name": "Flauta",
        "description": (
            "Método interactivo para aprender flauta traversa: teoría, "
            "digitación, afinador, metrónomo, rutinas y canciones. Funciona "
            "sin conexión."
        ),
        "theme": "#0F4C5C",
        "background": "#F6F2E8",
        "icon": ("flauta", "#0E4A58", "#E2C079"),
        "categories": ["education", "music"],
        "precache": [
            "index.html",
            "styles.css",
            "data.js",
            "js/core.js",
            "js/views.js",
            "js/practice.js",
            "js/progress.js",
            "icon.svg",
        ],
    },
}

ICON_FILES = [
    ("icon-192.png", 192, 0.22, 1.0),
    ("icon-512.png", 512, 0.22, 1.0),
    ("icon-maskable-512.png", 512, 0.0, 0.78),
    ("apple-touch-icon.png", 180, 0.0, 0.92),
    ("icon-1024.png", 1024, 0.0, 0.92),
]


# ---------------------------------------------------------------------------
# Dibujo de iconos
# ---------------------------------------------------------------------------

def _bezier(p0, p1, p2, p3, steps=48):
    """Muestrea una curva cúbica de Bézier."""
    points = []
    for i in range(steps + 1):
        t = i / steps
        u = 1 - t
        x = u**3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t**3 * p3[0]
        y = u**3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t**3 * p3[1]
        points.append((x, y))
    return points


# Hoja del logo de 103 Hierbas (mismas curvas que el favicon SVG, en 32x32).
LEAF_RIGHT = (
    [(16, 25)]
    + _bezier((16, 25), (16, 18), (18, 13), (23, 10))
    + _bezier((23, 10), (22, 18), (20, 22), (16, 25))
)
LEAF_LEFT = (
    [(16, 25)]
    + _bezier((16, 25), (16, 19), (14, 15), (10, 12))
    + _bezier((10, 12), (11, 19), (12, 22), (16, 25))
)


def _draw_glyph(
    draw: ImageDraw.ImageDraw, style: str, size: int, fg: str, scale: float,
    bg: str = "#000000",
) -> None:
    """Dibuja el símbolo de la app en un lienzo cuadrado, en unidades de 32."""
    unit = size / 32.0 * scale
    off = (size - 32 * unit) / 2.0

    def pt(x, y):
        return (off + x * unit, off + y * unit)

    def box(x0, y0, x1, y1):
        return (off + x0 * unit, off + y0 * unit, off + x1 * unit, off + y1 * unit)

    if style == "leaf":
        draw.polygon([pt(x, y) for x, y in LEAF_RIGHT], fill=fg)
        draw.polygon([pt(x, y) for x, y in LEAF_LEFT], fill=fg)

    elif style == "braille":
        r = 2.4
        for x in (11, 21):
            for y in (9, 16, 23):
                draw.ellipse(box(x - r, y - r, x + r, y + r), fill=fg)

    elif style == "morse":
        for cy in (11, 21):
            draw.ellipse(box(9 - 2, cy - 2, 9 + 2, cy + 2), fill=fg)
            draw.rounded_rectangle(
                box(14, cy - 2, 24, cy + 2), radius=2 * unit, fill=fg
            )

    elif style == "hand":
        # Palma y dedos de una mano abierta, en silueta.
        draw.rounded_rectangle(box(10.2, 15.2, 23.8, 29), radius=4.8 * unit, fill=fg)
        for x0, x1, top in (
            (11.2, 14.8, 8.4),
            (15.4, 19.0, 6.6),
            (19.6, 23.2, 8.6),
        ):
            draw.rounded_rectangle(
                box(x0, top, x1, 21), radius=1.9 * unit, fill=fg
            )
        # Pulgar.
        draw.rounded_rectangle(box(6.8, 17.0, 11.4, 25.6), radius=2.3 * unit, fill=fg)

    elif style == "piano":
        # Teclado: siete teclas blancas y cinco negras recortadas en el fondo.
        draw.rounded_rectangle(box(3, 7, 29, 25.5), radius=2.2 * unit, fill=fg)
        separators = [3 + 26 * i / 7 for i in range(1, 7)]
        for x in separators:
            draw.line(
                [pt(x, 7.6), pt(x, 25.2)],
                fill=bg,
                width=max(1, int(0.55 * unit)),
            )
        for i, x in enumerate(separators):
            if i == 2:  # entre Mi y Fa no hay tecla negra
                continue
            draw.rounded_rectangle(
                box(x - 0.95, 7.5, x + 0.95, 17.8),
                radius=0.7 * unit,
                fill=bg,
            )

    elif style == "guitar":
        # Guitarra vertical: pala, mástil, cuerpo de dos lóbulos y boca.
        draw.rounded_rectangle(box(14.2, 2.4, 17.8, 16.4), radius=0.9 * unit, fill=fg)
        draw.rounded_rectangle(box(12.7, 1.3, 19.3, 5.8), radius=1.3 * unit, fill=fg)
        for y in (2.7, 4.4):
            draw.ellipse(box(11.8, y - 0.55, 13.1, y + 0.55), fill=fg)
            draw.ellipse(box(18.9, y - 0.55, 20.2, y + 0.55), fill=fg)
        draw.ellipse(box(11.0, 11.6, 21.0, 22.4), fill=fg)
        draw.ellipse(box(7.8, 16.6, 24.2, 30.6), fill=fg)
        draw.ellipse(box(13.2, 19.0, 18.8, 24.6), fill=bg)
        draw.rounded_rectangle(box(11.4, 26.4, 20.6, 28.0), radius=0.7 * unit, fill=bg)

    elif style == "origami":
        # Grulla de papel en cuatro planos, como el símbolo de la app.
        polygons = (
            [(8.5, 18), (16, 13.5), (23.5, 17.5), (16, 22)],   # cuerpo
            [(16, 13.5), (11.5, 6), (21.5, 10)],               # ala izquierda
            [(23.5, 17.5), (29, 11), (27.5, 19)],              # ala derecha
            [(8.5, 18), (3, 20), (9, 21.5)],                   # cola
        )
        for shape in polygons:
            draw.polygon([pt(x, y) for x, y in shape], fill=fg)

    elif style == "poema":
        # Libro abierto: dos páginas y renglones de verso en el color del fondo.
        draw.polygon([pt(4.5, 9), pt(15.2, 7), pt(15.2, 24.5), pt(4.5, 26)], fill=fg)
        draw.polygon([pt(16.8, 7), pt(27.5, 9), pt(27.5, 26), pt(16.8, 24.5)], fill=fg)
        line_w = max(1, int(0.55 * unit))
        for y in (12.2, 15.6, 19.0):
            draw.line([pt(7.5, y + 0.35), pt(12.5, y - 0.35)], fill=bg, width=line_w)
            draw.line([pt(19.5, y - 0.35), pt(24.5, y + 0.35)], fill=bg, width=line_w)
        draw.line([pt(16, 7.8), pt(16, 24)], fill=bg, width=max(1, int(0.8 * unit)))

    elif style == "carta":
        # Rueda astral: anillo, ejes, centro y estrellas.
        w = max(1, int(1.0 * unit))
        draw.ellipse(box(5.2, 5.2, 26.8, 26.8), outline=fg, width=w)
        for x0, y0, x1, y1 in (
            (16, 4.4, 16, 8.0),
            (16, 24.0, 16, 27.6),
            (4.4, 16, 8.0, 16),
            (24.0, 16, 27.6, 16),
        ):
            draw.line([pt(x0, y0), pt(x1, y1)], fill=fg, width=w)
        draw.ellipse(box(14.3, 14.3, 17.7, 17.7), fill=fg)
        # Pequeñas estrellas en las esquinas del anillo.
        draw.ellipse(box(22.4, 7.4, 24.4, 9.4), fill=fg)
        draw.ellipse(box(7.6, 21.6, 9.2, 23.2), fill=fg)
        draw.ellipse(box(23.0, 23.0, 24.1, 24.1), fill=fg)

    elif style == "flauta":
        # Flauta traversa horizontal con embocadura y llaves.
        draw.rounded_rectangle(box(3.5, 13.6, 28.5, 18.4), radius=2.4 * unit, fill=fg)
        draw.ellipse(box(7.2, 14.9, 10.6, 17.1), fill=bg)
        for cx, r in ((14.5, 1.15), (18.2, 1.15), (21.9, 1.15), (25.2, 0.95)):
            draw.ellipse(box(cx - r, 16 - r, cx + r, 16 + r), fill=bg)

    else:  # pragma: no cover - error de configuración
        raise ValueError(f"estilo de icono desconocido: {style}")


def make_icon(style: str, bg: str, fg: str, size: int, radius_ratio: float, glyph_scale: float) -> Image.Image:
    supersample = 4 if size <= 512 else 2
    canvas = size * supersample
    img = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    if radius_ratio:
        draw.rounded_rectangle(
            (0, 0, canvas - 1, canvas - 1),
            radius=int(canvas * radius_ratio),
            fill=bg,
        )
    else:
        draw.rectangle((0, 0, canvas, canvas), fill=bg)

    _draw_glyph(draw, style, canvas, fg, glyph_scale, bg)
    return img.resize((size, size), Image.LANCZOS)


def write_icons(app: dict, out_dir: Path) -> list[str]:
    out_dir.mkdir(parents=True, exist_ok=True)
    style, bg, fg = app["icon"]
    written = []
    for filename, size, radius, scale in ICON_FILES:
        icon = make_icon(style, bg, fg, size, radius, scale)
        if radius == 0:
            # iOS y App Store rechazan iconos con canal alfa.
            icon = icon.convert("RGB")
        icon.save(out_dir / filename, optimize=True)
        written.append(f"icons/{filename}")
    return written


def write_splash(app_id: str, app: dict) -> None:
    """Pantalla de inicio del IPA: fondo del color de la app con su icono."""
    out = ROOT / "mobile" / "assets" / app_id
    out.mkdir(parents=True, exist_ok=True)
    style, bg, fg = app["icon"]
    canvas = Image.new("RGB", (2732, 2732), bg)
    icon = make_icon(style, bg, fg, 512, 0.22, 1.0).convert("RGBA")
    canvas.paste(icon, ((2732 - 512) // 2, (2732 - 512) // 2), icon)
    canvas.save(out / "splash-2732x2732.png", optimize=True)


# ---------------------------------------------------------------------------
# Manifest y service worker
# ---------------------------------------------------------------------------

def write_manifest(app: dict, out: Path) -> None:
    manifest = {
        "id": "./",
        "name": app["name"],
        "short_name": app["short_name"],
        "description": app["description"],
        "lang": "es-CL",
        "dir": "ltr",
        "start_url": "./",
        "scope": "./",
        "display": "standalone",
        "display_override": ["standalone", "minimal-ui"],
        "orientation": "any",
        "background_color": app["background"],
        "theme_color": app["theme"],
        "categories": app["categories"],
        "prefer_related_applications": False,
        "icons": [
            {"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
            {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
            {"src": "icons/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
            {"src": "icons/icon-1024.png", "sizes": "1024x1024", "type": "image/png", "purpose": "any"},
        ],
    }
    (out / "manifest.webmanifest").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )


SW_TEMPLATE = """/* Generado por scripts/build_pwa.py. No editar a mano. */
const VERSION = __VERSION__;
const SHELL = __SHELL__;
const IMG_CACHE = __IMG_CACHE__;
const PREFIX = __PREFIX__;
const IMAGE_RE = /\\.(?:png|jpe?g|webp|gif|svg|avif|ico|woff2?|ttf|otf|mp3|m4a|ogg|wav)$/i;

const scope = self.registration.scope;
const absolute = (path) => new URL(path, scope).href;
const SHELL_URLS = SHELL.map(absolute);
const INDEX_URL = absolute("index.html");

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(VERSION);
      // Se piden sin caché HTTP para no precargar una versión vieja si el
      // navegador aún conserva la respuesta anterior.
      await Promise.all(
        SHELL_URLS.map(async (url) => {
          const res = await fetch(url, { cache: "reload" });
          if (!res.ok) throw new Error(`No se pudo precargar ${url}`);
          await cache.put(url, res);
        })
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([VERSION, IMG_CACHE]);
      for (const key of await caches.keys()) {
        // Solo se limpian las cachés de esta app: otras apps pueden vivir en
        // el mismo origen (por ejemplo /braille/ y /morse/).
        if (key.startsWith(PREFIX) && !keep.has(key)) await caches.delete(key);
      }
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navegación: red primero para recibir actualizaciones; sin conexión, la
  // copia guardada de index.html (las rutas #/ficha siguen funcionando).
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(req);
          if (res && res.ok) {
            const cache = await caches.open(VERSION);
            cache.put(INDEX_URL, res.clone());
            return res;
          }
        } catch (err) {
          /* sin red: se usa la copia guardada */
        }
        const hit = await caches.match(INDEX_URL);
        return hit || Response.error();
      })()
    );
    return;
  }

  // Imágenes, tipografías y audio: caché primero y se guardan al usarlas.
  if (IMAGE_RE.test(url.pathname)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(IMG_CACHE);
        const hit = await cache.match(req);
        if (hit) return hit;
        try {
          const res = await fetch(req);
          if (res.ok || res.type === "opaque") cache.put(req, res.clone());
          return res;
        } catch (err) {
          return Response.error();
        }
      })()
    );
    return;
  }

  // Resto de archivos: caché primero, luego red (y se guarda).
  event.respondWith(
    (async () => {
      const hit = await caches.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) {
        const cache = await caches.open(VERSION);
        cache.put(req, res.clone());
      }
      return res;
    })()
  );
});
"""


def build_sw(app_id: str, app: dict, out: Path) -> None:
    shell = list(app["precache"]) + [
        "manifest.webmanifest",
        "icons/icon-192.png",
        "icons/icon-512.png",
        "icons/icon-maskable-512.png",
        "icons/apple-touch-icon.png",
        "icons/icon-1024.png",
    ]

    missing = [p for p in shell if not (out / p).is_file()]
    if missing:
        raise SystemExit(f"[{app_id}] faltan archivos para precargar: {missing}")

    digest = hashlib.sha1()
    for path in shell:
        digest.update(path.encode())
        with (out / path).open("rb") as fh:
            for chunk in iter(lambda: fh.read(1 << 16), b""):
                digest.update(chunk)
    version = f"{app_id}-shell-{digest.hexdigest()[:10]}"

    js = (
        SW_TEMPLATE.replace("__VERSION__", json.dumps(version))
        .replace("__SHELL__", json.dumps(shell, ensure_ascii=False, indent=2))
        .replace("__IMG_CACHE__", json.dumps(f"{app_id}-img-v1"))
        .replace("__PREFIX__", json.dumps(f"{app_id}-"))
    )
    (out / "sw.js").write_text(js, encoding="utf-8")


# ---------------------------------------------------------------------------
# index.html
# ---------------------------------------------------------------------------

PWA_BLOCK = r"""<!-- pwa:start (generado por scripts/build_pwa.py) -->
<link rel="manifest" href="manifest.webmanifest">
<meta name="application-name" content="__SHORT_NAME__">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="__SHORT_NAME__">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="apple-touch-icon" sizes="192x192" href="icons/icon-192.png">
<script>
  // Solo en la web (http/https). Se excluyen los orígenes *.local que usan los
  // envoltorios Android y el esquema capacitor: de la app iOS.
  var pwaHost = location.hostname;
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol) && !/(^|\.)local$/.test(pwaHost)) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
</script>
<!-- pwa:end -->"""


def patch_html(app: dict, out: Path) -> None:
    index = out / "index.html"
    html = index.read_text(encoding="utf-8")
    block = PWA_BLOCK.replace("__SHORT_NAME__", app["short_name"])

    pattern = re.compile(r"<!-- pwa:start.*?<!-- pwa:end -->", re.DOTALL)
    if pattern.search(html):
        html = pattern.sub(block, html, count=1)
    elif "</head>" in html:
        html = html.replace("</head>", block + "\n</head>", 1)
    else:
        raise SystemExit(f"{index}: no se encontró </head>")

    index.write_text(html, encoding="utf-8")


# ---------------------------------------------------------------------------

def build(app_id: str, app: dict) -> None:
    out = app["root"]
    icons = write_icons(app, out / "icons")
    write_manifest(app, out)
    build_sw(app_id, app, out)
    patch_html(app, out)
    write_splash(app_id, app)
    print(f"[{app_id}] {len(icons)} iconos, manifest.webmanifest, sw.js y etiquetas PWA")


def main(argv: list[str]) -> int:
    selected = argv[1:] or list(APPS)
    unknown = [name for name in selected if name not in APPS]
    if unknown:
        print(f"apps desconocidas: {', '.join(unknown)}", file=sys.stderr)
        print(f"disponibles: {', '.join(APPS)}", file=sys.stderr)
        return 1
    for app_id in selected:
        build(app_id, APPS[app_id])
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))


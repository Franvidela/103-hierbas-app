# -*- coding: utf-8 -*-
"""Genera los iconos PWA de Primeras Manos con Pillow."""
import os

from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "icons")
os.makedirs(OUT, exist_ok=True)

CORAL = (221, 85, 48, 255)
CREAM = (253, 248, 238, 255)
INK = (32, 37, 31, 255)
SUN = (238, 174, 47, 255)


def hand_layer(size, scale=1.0, offset=(0, 0)):
    """Dibuja una mano estilizada en una capa transparente."""
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    s = size / 512.0 * scale

    def r(x0, y0, x1, y1, r, fill=CREAM, w=18):
        d.rounded_rectangle(
            (x0 * s + offset[0], y0 * s + offset[1], x1 * s + offset[0], y1 * s + offset[1]),
            radius=r * s, fill=fill, outline=INK, width=max(2, int(w * s))
        )

    # dedos (de izquierda a derecha, largos distintos)
    r(158, 136, 208, 296, 25)
    r(222, 108, 272, 296, 25)
    r(286, 114, 336, 296, 25)
    r(350, 152, 400, 296, 25)

    # pulgar inclinado, unido a la palma
    thumb = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    td = ImageDraw.Draw(thumb)
    td.rounded_rectangle(
        (94 * s + offset[0], 264 * s + offset[1], 180 * s + offset[0], 388 * s + offset[1]),
        radius=34 * s, fill=CREAM, outline=INK, width=max(2, int(18 * s))
    )
    thumb = thumb.rotate(-40, resample=Image.BICUBIC, center=(137 * s + offset[0], 326 * s + offset[1]))
    layer.alpha_composite(thumb)

    # palma encima de la base de los dedos
    r(150, 238, 408, 424, 56)
    return layer


def make_icon(size, path, bg=CORAL, scale=1.0, sun=False):
    im = Image.new("RGBA", (size, size), bg)
    d = ImageDraw.Draw(im)
    if sun:
        d.ellipse((size * 0.74, size * 0.10, size * 0.90, size * 0.26), fill=SUN, outline=INK,
                  width=max(2, int(size * 0.011)))
    layer = hand_layer(size, scale=scale)
    im.alpha_composite(layer)
    im.convert("RGB").save(path, "PNG", optimize=True)
    print("ok", os.path.basename(path), size)


make_icon(512, os.path.join(OUT, "icon-512.png"))
make_icon(192, os.path.join(OUT, "icon-192.png"))
make_icon(180, os.path.join(OUT, "apple-touch-icon.png"))
# maskable: más aire alrededor para que no se corte con la máscara
make_icon(512, os.path.join(OUT, "icon-maskable-512.png"), scale=0.78)

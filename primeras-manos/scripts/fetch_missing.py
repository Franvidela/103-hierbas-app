# -*- coding: utf-8 -*-
"""Descarga las imágenes que faltan usando el host de miniaturas."""
import importlib.util
import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request
from io import BytesIO

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location("ba", os.path.join(ROOT, "scripts", "build_assets.py"))
ba = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ba)

UA = "PrimerasManos/1.0 (recurso educativo; contacto: proyecto local)"


def thumb_host(original, width=500):
    original = original.split("?")[0]
    parts = urllib.parse.urlsplit(original)
    p = parts.path.split("/")
    name = p[-1]
    h1, h2 = p[-3], p[-2]
    tname = f"{width}px-{name}" + (".png" if name.lower().endswith(".svg") else "")
    path = f"/wikipedia/commons/thumb/{h1}/{h2}/{name}/{tname}"
    return urllib.parse.urlunsplit(("https", "thumb.wikimedia.org", path, "", ""))


def save(data, dest, width=500):
    im = Image.open(BytesIO(data))
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        bg = Image.new("RGBA", im.size, (255, 255, 255, 255))
        bg.alpha_composite(im)
        im = bg.convert("RGB")
    else:
        im = im.convert("RGB")
    im.thumbnail((width, width * 2), Image.LANCZOS)
    im.save(dest, "WEBP", quality=86, method=6)


def fetch(url, dest, attempts=3):
    for n in range(attempts):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                data = r.read()
            save(data, dest)
            print("ok", os.path.basename(dest))
            time.sleep(1.4)
            return True
        except urllib.error.HTTPError as e:
            print("  ", e.code, os.path.basename(dest))
            time.sleep(6 * (n + 1))
        except Exception as e:
            print("  ", e, os.path.basename(dest))
            time.sleep(4)
    print("x fallo", os.path.basename(dest))
    return False


def main():
    alpha_meta = json.load(open(ba.ALPHABET_PATH, encoding="utf-8"))
    for letter in "ABCDEFGHIJKLMNOPQRSTUVWXYZ":
        dest = os.path.join(ROOT, "img", "alfabeto", f"{letter.lower()}.webp")
        if os.path.exists(dest) and os.path.getsize(dest) > 1000:
            continue
        meta = alpha_meta[f"File:Sign language {letter}.svg"]
        url = meta["thumburl"].split("?")[0]
        if not fetch(url, dest):
            fetch(thumb_host(meta["url"]), dest)

    # bailar, segundo paso
    groups = json.load(open(ba.GROUPS_PATH, encoding="utf-8"))
    frame = groups["DANCE"][1]
    dest = os.path.join(ROOT, "img", "senas", "dance-2.webp")
    if not (os.path.exists(dest) and os.path.getsize(dest) > 1000):
        if not fetch(thumb_host(frame["url"]), dest):
            url = "https://commons.wikimedia.org/wiki/Special:FilePath/" + urllib.parse.quote(frame["title"].replace("File:", "")) + "?width=500"
            fetch(url, dest)


if __name__ == "__main__":
    main()

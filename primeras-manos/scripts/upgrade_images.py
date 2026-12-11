# -*- coding: utf-8 -*-
"""Mejora la resolución de las fotos cuyos originales son grandes."""
import importlib.util
import json
import os
import time
import urllib.request
from io import BytesIO

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location("ba", os.path.join(ROOT, "scripts", "build_assets.py"))
ba = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ba)

groups = json.load(open(ba.GROUPS_PATH, encoding="utf-8"))
groups.setdefault("PLEASE", [{"title": "File:ASL OpenB@Chest-PalmBack RoundSplane.png", "w": 359}])

UA = "PrimerasManos/1.0 (recurso educativo; contacto: proyecto local)"


def thumb_host(original, width=500):
    original = original.split("?")[0]
    import urllib.parse
    parts = urllib.parse.urlsplit(original)
    p = parts.path.split("/")
    name = p[-1]
    tname = f"{width}px-{name}"
    path = f"/wikipedia/commons/thumb/{p[-3]}/{p[-2]}/{name}/{tname}"
    return urllib.parse.urlunsplit(("https", "thumb.wikimedia.org", path, "", ""))


def save(data, dest):
    im = Image.open(BytesIO(data)).convert("RGB")
    im.save(dest, "WEBP", quality=88, method=6)


def fetch(url, dest):
    for n in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                save(r.read(), dest)
            print("ok", os.path.basename(dest))
            time.sleep(1.3)
            return True
        except Exception as e:
            print("  ", e, os.path.basename(dest))
            time.sleep(5)
    return False


def main():
    for s in ba.SIGNS:
        for j, idx in enumerate(s["frames"], 1):
            f = groups[s["gloss"]][idx]
            dest = os.path.join(ROOT, "img", "senas", f"{s['id']}-{j}.webp")
            im = Image.open(dest)
            w = f.get("w") or 0
            if w >= 500 and im.width < 500:
                fetch(thumb_host(f["url"], 500), dest)
            elif im.width > w + 2:
                # no ampliar: volver al original
                req = urllib.request.Request(f["url"].split("?")[0], headers={"User-Agent": UA})
                with urllib.request.urlopen(req, timeout=60) as r:
                    save(r.read(), dest)
                print("original", os.path.basename(dest))
                time.sleep(1.2)


if __name__ == "__main__":
    main()

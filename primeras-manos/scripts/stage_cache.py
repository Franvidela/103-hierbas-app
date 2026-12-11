# -*- coding: utf-8 -*-
"""Copia las miniaturas ya descargadas a img/senas con los nombres finales."""
import importlib.util
import json
import os
import re
import shutil

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location("ba", os.path.join(ROOT, "scripts", "build_assets.py"))
ba = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ba)

groups = json.load(open(ba.GROUPS_PATH, encoding="utf-8"))
groups.setdefault("PLEASE", [{
    "title": "File:ASL OpenB@Chest-PalmBack RoundSplane.png",
}])

CACHE = [r"D:\Temp\Temp\opencode\sel_thumbs", r"D:\Temp\Temp\opencode\asl_thumbs"]


def fname(title):
    return re.sub(r"[^A-Za-z0-9._-]+", "_", title.replace("File:", ""))[:80].rsplit(".", 1)[0] + ".webp"


copied = 0
for s in ba.SIGNS:
    for j, idx in enumerate(s["frames"], 1):
        dest = os.path.join(ROOT, "img", "senas", f"{s['id']}-{j}.webp")
        if os.path.exists(dest) and os.path.getsize(dest) > 1000:
            continue
        title = groups[s["gloss"]][idx]["title"]
        name = fname(title)
        src = next((os.path.join(d, name) for d in CACHE if os.path.exists(os.path.join(d, name))), None)
        if not src:
            print("sin cache:", s["id"], j, title)
            continue
        im = Image.open(src).convert("RGB")
        if max(im.size) > 500:
            im.thumbnail((500, 1000), Image.LANCZOS)
        im.save(dest, "WEBP", quality=86, method=6)
        copied += 1
print("copiadas:", copied)

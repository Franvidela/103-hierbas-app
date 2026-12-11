#!/usr/bin/env python3
"""Descarga fotos de Wikimedia Commons para las portadas del catálogo.

- Busca una imagen libre (CC0, dominio público, CC BY o CC BY-SA) por modelo.
- Recorta a 4:3, convierte a WebP de 640 x 480 y guarda la atribución.
- Genera origami/data/fotos.js (se carga sin fetch, también desde file://).

Uso:
    python scripts/fetch_origami_fotos.py
    python scripts/fetch_origami_fotos.py grulla zorro
"""
from __future__ import annotations

import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
DEST = ROOT / "origami" / "img" / "modelos"
META = ROOT / "origami" / "data" / "fotos.js"
CACHE = Path("D:/Temp/Temp/origami_fotos")
UA = {"User-Agent": "OrigamiPasoAPaso/1.0 (educational; contact: local)"}

QUERIES = {
    "grulla": "origami crane",
    "rana": "origami frog",
    "zorro": "origami fox",
    "gato": "origami cat",
    "perro": "origami dog",
    "mariposa": "origami butterfly",
    "pez": "origami fish",
    "ballena": "origami whale",
    "tortuga": "origami turtle",
    "conejo": "origami rabbit",
    "cisne": "origami swan",
    "paloma": "origami dove",
    "tulipan": "origami tulip",
    "loto": "origami lotus",
    "lirio": "origami lily",
    "flor-8": "origami flower",
    "flor-simple": "origami flower",
    "avion-dardo": "paper airplane",
    "avion-planeador": "paper plane",
    "barco": "origami boat",
    "velero": "origami sailboat",
    "yate": "origami boat",
    "comecocos": "origami fortune teller",
    "sombrero": "origami hat",
    "samurai": "origami samurai helmet",
    "corona": "origami crown",
    "bomba": "origami water bomb",
    "molinete": "paper pinwheel",
    "sobre": "origami envelope",
    "caja-masu": "origami box",
    "caja-estrella": "origami star box",
    "estrella": "origami star",
    "corazon": "origami heart",
    "corazon-alas": "origami heart",
    "marcapaginas": "origami bookmark",
    "arbol": "origami christmas tree",
}

# Fotos elegidas a mano tras revisar los candidatos de Commons.
OVERRIDES = {
    "grulla": "File:Cranes made by Origami paper.jpg",
    "zorro": "File:Origami fox ht.jpg",
    "gato": "File:Origami - Cat in a box.jpg",
    "mariposa": "File:Motyl - origami.jpg",
    "pez": "File:Flying Fish Origami.jpg",
    "tortuga": "File:Origami Rainbow Sea Turtle.JPG",
    "conejo": "File:Origami-nyúl-1.JPG",
    "cisne": "File:Cisne en origami 3D.png",
    "tulipan": "File:Origami 237.jpg",
    "loto": "File:Lotus (Traditional Origami) (6387011701).jpg",
    "lirio": "File:Origami 086.jpg",
    "flor-8": "File:Flower origami model by Ligia Montoya.jpg",
    "flor-simple": "File:Bouquet of origami flower - Carambola.jpg",
    "avion-dardo": "File:Glybbs Paper Plane.jpg",
    "avion-planeador": "File:Paper plane (Unsplash).jpg",
    "barco": "File:Cwch Origami^ Llanbedrog Origami Boat^ - geograph.org.uk - 788998.jpg",
    "velero": "File:Origami Sailboat.jpg",
    "comecocos": "File:Cootie catcher.jpg",
    "molinete": "File:Paper windmill 2.jpg",
    "caja-masu": "File:White origami box.jpg",
    "estrella": "File:Origami-star-present-20151229-023746.jpg",
    "corazon": "File:Origami love hearts.jpg",
    "paloma": "File:Origami Bird.jpg",
    "sombrero": "File:Simple hat.jpg",
    "perro": "File:Perro.jpg",
    "rana": "File:Żaba - origami.jpg",
    "ballena": "File:くじら折り紙.jpg",
    "yate": "File:Origami Gold 999 Ship nach Fabris.jpg",
    "bomba": "File:Paperballoon.JPG",
    "arbol": "File:Origami Christmas Tree (316908922) (cropped - tree only).jpg",
    "sobre": "File:Newone - square fancy tracing paper envelope 01.jpg",
    "corona": "File:Paper crown from John Jumper at Nobel Prize Museum 2024.jpg",
    "caja-estrella": "File:OrigamiBoxes 5149.jpg",
    "marcapaginas": "File:A heart clip bookmark (32672785262).jpg",
    "corazon-alas": "File:Cuban Origami (Heart) (5976343974).jpg",
    "samurai": "File:Kabuto (12392896).jpg",
}

# Recortes manuales (izquierda, arriba, derecha, abajo) en fracciones 0-1.
CROPS = {
    "samurai": (0.28, 0.16, 0.72, 0.62),
    "ballena": (0.04, 0.28, 0.97, 0.92),
}

BAD_WORDS = (
    "diagram", "instruction", "tutorial", "crease pattern", "drawing", "svg",
    "inro", "museum", "stamp", "poster", "logo", "book cover", "cover",
    "video", "screenshot", "chart", "graph", "map", "plan", "template",
    "nude", "sexy", "adult",
)
GOOD_LICENSES = ("cc0", "public domain", "pd", "cc by", "cc-by")


def api(params: dict) -> dict:
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    for attempt in range(4):
        req = urllib.request.Request(url, headers=UA)
        try:
            return json.load(urllib.request.urlopen(req, timeout=40))
        except urllib.error.HTTPError as exc:
            if exc.code != 429 or attempt == 3:
                raise
            time.sleep(8 * (attempt + 1))
    return {}


def strip_html(value: str) -> str:
    value = re.sub(r"<[^>]+>", "", value or "")
    return re.sub(r"\s+", " ", value).strip()


def info_for_title(title: str) -> dict | None:
    data = api({
        "action": "query", "titles": title, "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata", "iiurlwidth": "900", "format": "json",
    })
    pages = data.get("query", {}).get("pages", {})
    for page in pages.values():
        info = (page.get("imageinfo") or [{}])[0]
        if info:
            return {"title": page.get("title", title), **info}
    return None


def search(query: str) -> list[dict]:
    data = api({
        "action": "query", "generator": "search",
        "gsrsearch": f"{query} filetype:bitmap", "gsrnamespace": "6", "gsrlimit": "12",
        "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata",
        "iiurlwidth": "900", "format": "json",
    })
    pages = data.get("query", {}).get("pages", {})
    out = []
    for page in pages.values():
        info = (page.get("imageinfo") or [{}])[0]
        if not info:
            continue
        meta = info.get("extmetadata", {})
        out.append({
            "title": page.get("title", ""),
            "info": info,
            "license": strip_html(meta.get("LicenseShortName", {}).get("value", "")),
            "artist": strip_html(meta.get("Artist", {}).get("value", "")),
            "credit": strip_html(meta.get("Credit", {}).get("value", "")),
            "desc": strip_html(meta.get("ImageDescription", {}).get("value", "")),
        })
    return out


def score(candidate: dict, subject: str) -> float:
    title = candidate["title"].lower()
    desc = candidate["desc"].lower()
    lic = candidate["license"].lower()
    info = candidate["info"]
    text = title + " " + desc
    if any(word in text for word in BAD_WORDS):
        return -100
    if not any(part in lic for part in GOOD_LICENSES):
        return -50
    points = 0.0
    if subject.lower() in title:
        points += 8
    if "origami" in title:
        points += 5
    if subject.lower() in desc:
        points += 2
    w, h = info.get("width", 0), info.get("height", 0)
    if w < 500 or h < 380:
        points -= 12
    ratio = (w / h) if h else 1
    if 1.1 <= ratio <= 2.1:
        points += 3
    elif ratio < 0.7:
        points -= 4
    if info.get("mime") == "image/jpeg":
        points += 1.5
    if "cc0" in lic or "public domain" in lic:
        points += 2
    return points


def pick(model_id: str) -> dict | None:
    subject = QUERIES[model_id].replace("origami", "").strip() or QUERIES[model_id]
    if model_id in OVERRIDES:
        info = info_for_title(OVERRIDES[model_id])
        if info:
            return {
                "title": info["title"], "info": info,
                "license": strip_html(info.get("extmetadata", {}).get("LicenseShortName", {}).get("value", "")),
                "artist": strip_html(info.get("extmetadata", {}).get("Artist", {}).get("value", "")),
                "credit": strip_html(info.get("extmetadata", {}).get("Credit", {}).get("value", "")),
                "desc": strip_html(info.get("extmetadata", {}).get("ImageDescription", {}).get("value", "")),
            }
    candidates = search(QUERIES[model_id])
    candidates = [c for c in candidates if score(c, subject) > -20]
    candidates.sort(key=lambda c: score(c, subject), reverse=True)
    return candidates[0] if candidates else None


def download(url: str, dest: Path) -> None:
    for attempt in range(4):
        req = urllib.request.Request(url, headers=UA)
        try:
            raw = urllib.request.urlopen(req, timeout=60).read()
            dest.write_bytes(raw)
            return
        except urllib.error.HTTPError as exc:
            if exc.code != 429 or attempt == 3:
                raise
            time.sleep(8 * (attempt + 1))


def cover(src: Path, dest: Path, crop: tuple[float, float, float, float] | None = None) -> None:
    img = Image.open(src).convert("RGB")
    w, h = img.size
    if crop:
        left, top, right, bottom = crop
        img = img.crop((int(w * left), int(h * top), int(w * right), int(h * bottom)))
        w, h = img.size
    target = 4 / 3
    if w / h > target:
        nw = int(h * target)
        img = img.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:
        nh = int(w / target)
        top = max(0, int((h - nh) * 0.42))
        img = img.crop((0, top, w, top + nh))
    img = img.resize((640, 480), Image.LANCZOS)
    img.save(dest, "WEBP", quality=84, method=6)


def main() -> None:
    wanted = sys.argv[1:] or list(QUERIES)
    DEST.mkdir(parents=True, exist_ok=True)
    CACHE.mkdir(parents=True, exist_ok=True)

    existing = {}
    if META.exists():
        text = META.read_text(encoding="utf-8")
        match = re.search(r"window\.FOTOS\s*=\s*(\{.*\});", text, re.S)
        if match:
            try:
                existing = json.loads(match.group(1))
            except json.JSONDecodeError:
                existing = {}

    for model_id in wanted:
        candidate = pick(model_id)
        if not candidate:
            print(f"[{model_id}] sin resultados")
            continue
        info = candidate["info"]
        url = info.get("thumburl") or info.get("url")
        raw_path = CACHE / f"{model_id}.img"
        try:
            download(url, raw_path)
            out = DEST / f"{model_id}.webp"
            cover(raw_path, out, CROPS.get(model_id))
        except Exception as exc:  # noqa: BLE001
            print(f"[{model_id}] error: {exc}")
            continue
        existing[model_id] = {
            "archivo": f"img/modelos/{model_id}.webp",
            "titulo": candidate["title"].replace("File:", ""),
            "autor": candidate["artist"] or "Wikimedia Commons",
            "licencia": candidate["license"] or "Libre",
            "pagina": "https://commons.wikimedia.org/wiki/" + urllib.parse.quote(candidate["title"].replace(" ", "_")),
        }
        print(f"[{model_id}] {candidate['title']} | {candidate['license']}")
        time.sleep(1.2)

    META.write_text(
        "/* Generado por scripts/fetch_origami_fotos.py. */\n"
        "window.FOTOS = " + json.dumps(existing, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    print(f"{len(existing)} fotos -> {META}")


if __name__ == "__main__":
    main()

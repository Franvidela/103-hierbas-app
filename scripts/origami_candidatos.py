"""Muestra candidatos de Wikimedia Commons para elegir las portadas.

Uso: python scripts/origami_candidatos.py
Genera origami/_cands.html y origami/_cands/*.jpg
"""
from __future__ import annotations

import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "origami" / "_cands"
UA = {"User-Agent": "OrigamiPasoAPaso/1.0 (educational)"}

QUERIES = {
    "grulla": "origami crane", "rana": "paper frog", "zorro": "origami fox",
    "gato": "origami cat", "perro": "origami puppy", "mariposa": "origami butterfly",
    "pez": "origami fish", "ballena": "origami whale blue", "tortuga": "origami turtle",
    "conejo": "origami rabbit", "cisne": "origami swan", "paloma": "origami bird white",
    "tulipan": "origami tulip", "loto": "origami lotus", "lirio": "origami lily",
    "flor-8": "origami flower", "flor-simple": "origami flower bouquet",
    "avion-dardo": "paper airplane", "avion-planeador": "paper glider",
    "barco": "origami boat", "velero": "origami sailboat", "yate": "origami ship",
    "comecocos": "origami fortune teller", "sombrero": "paper hat folded",
    "samurai": "origami helmet", "corona": "paper crown",
    "bomba": "origami water bomb", "molinete": "paper pinwheel",
    "sobre": "origami envelope letter", "caja-masu": "origami box",
    "caja-estrella": "origami box lid", "estrella": "origami star",
    "corazon": "origami heart", "corazon-alas": "origami heart wings",
    "marcapaginas": "origami bookmark corner", "arbol": "origami tree",
}


def strip_html(value: str) -> str:
    value = re.sub(r"<[^>]+>", "", value or "")
    return re.sub(r"\s+", " ", value).strip()


def api(url: str) -> dict:
    for attempt in range(4):
        req = urllib.request.Request(url, headers=UA)
        try:
            return json.load(urllib.request.urlopen(req, timeout=40))
        except urllib.error.HTTPError as exc:
            if exc.code != 429 or attempt == 3:
                raise
            time.sleep(6 * (attempt + 1))
    return {}


def fetch_candidates(model_id: str, query: str) -> list[dict]:
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({
        "action": "query", "generator": "search",
        "gsrsearch": f"{query} filetype:bitmap", "gsrnamespace": "6",
        "gsrlimit": "8", "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata", "iiurlwidth": "320", "format": "json",
    })
    data = api(url)
    pages = data.get("query", {}).get("pages", {})
    cands = []
    for page in pages.values():
        info = (page.get("imageinfo") or [{}])[0]
        if not info:
            continue
        meta = info.get("extmetadata", {})
        cands.append({
            "title": page.get("title", ""),
            "lic": strip_html(meta.get("LicenseShortName", {}).get("value", "")),
            "thumb": info.get("thumburl") or info.get("url"),
            "width": info.get("width", 0),
            "height": info.get("height", 0),
        })

    def rank(c):
        t = c["title"].lower()
        bad = any(w in t for w in ("diagram", "instruction", "tutorial", "svg", "drawing", "inro", "museum", "stamp"))
        lic = c["lic"].lower()
        free = any(k in lic for k in ("cc0", "public domain", "cc by"))
        return (bad, not free, "origami" not in t)

    cands.sort(key=rank)
    return cands[:6]


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    rows = []
    for model_id, query in QUERIES.items():
        cache = OUT / f"{model_id}.json"
        if cache.exists():
            cands = json.loads(cache.read_text(encoding="utf-8"))
        else:
            try:
                cands = fetch_candidates(model_id, query)
            except Exception as exc:  # noqa: BLE001
                print(model_id, "ERROR", exc)
                time.sleep(5)
                continue
            cache.write_text(json.dumps(cands, ensure_ascii=False, indent=2), encoding="utf-8")
            print(model_id, len(cands))
            time.sleep(2.5)
        rows.append((model_id, query, cands))

    html = ["<!doctype html><meta charset='utf-8'><style>",
            "body{font:13px system-ui;background:#f7f2e7;margin:18px;color:#241f1a}",
            "h2{font-size:14px;margin:20px 0 6px}",
            ".row{display:flex;gap:8px;align-items:flex-start}",
            ".c{width:236px}.c img{width:100%;height:150px;object-fit:cover;border-radius:8px;background:#ddd}",
            ".c small{display:block;font-size:10px;line-height:1.25;color:#5c5348;margin-top:3px}",
            "</style><body>"]
    for model_id, query, cands in rows:
        html.append(f"<h2>{model_id} <span style='font-weight:400;color:#8a7f70'>· {query}</span></h2><div class='row'>")
        for n, cand in enumerate(cands):
            path = OUT / f"{model_id}-{n}.jpg"
            if not path.exists():
                try:
                    req = urllib.request.Request(cand["thumb"], headers=UA)
                    path.write_bytes(urllib.request.urlopen(req, timeout=40).read())
                    time.sleep(0.3)
                except Exception as exc:  # noqa: BLE001
                    print("thumb error", cand["title"], exc)
                    continue
            if not path.exists():
                continue
            html.append(
                f"<div class='c'><img src='_cands/{model_id}-{n}.jpg'>"
                f"<small><b>#{n}</b> {cand['title'].replace('File:', '')}<br>{cand['lic']} · {cand['width']}×{cand['height']}</small></div>"
            )
        html.append("</div>")
    (ROOT / "origami" / "_cands.html").write_text("\n".join(html) + "</body>", encoding="utf-8")
    print(ROOT / "origami" / "_cands.html")


if __name__ == "__main__":
    main()


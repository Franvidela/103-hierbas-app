"""Extrae los pasos publicados en Origami Guide para revisar y resumir.

Uso: python scripts/origami_fuentes.py
Genera D:/Temp/Temp/origami_fuentes.json
"""
import html
import json
import re
import urllib.request
from pathlib import Path

PAGES = {
    "grulla": "https://origami.guide/origami-animals/origami-birds/traditional-origami-crane/",
    "rana": "https://origami.guide/origami-animals/origami-frogs/origami-jumping-frog/",
    "gato": "https://origami.guide/origami-animals/origami-cats/easy-origami-cat-face/",
    "perro": "https://origami.guide/origami-animals/origami-dogs/easy-origami-dog-face/",
    "mariposa": "https://origami.guide/origami-animals/origami-butterflies/origami-butterfly/",
    "pez": "https://origami.guide/origami-animals/origami-fish/easy-origami-fish/",
    "ballena": "https://origami.guide/origami-animals/origami-whales/origami-whale/",
    "tortuga": "https://origami.guide/origami-animals/origami-reptiles/origami-turtle/",
    "conejo": "https://origami.guide/origami-animals/origami-rabbits/simple-origami-bunny-rabbit/",
    "cisne": "https://origami.guide/origami-animals/origami-birds/origami-swan/",
    "paloma": "https://origami.guide/origami-animals/origami-birds/origami-dove/",
    "tulipan": "https://origami.guide/origami-flowers/origami-tulip-flower/",
    "loto": "https://origami.guide/origami-flowers/origami-lotus-flower/",
    "lirio": "https://origami.guide/origami-flowers/origami-lily/",
    "flor-simple": "https://origami.guide/origami-flowers/origami-simple-flower/",
    "barco": "https://origami.guide/origami-vehicles/origami-boats/traditional-origami-boat/",
    "velero": "https://origami.guide/origami-vehicles/origami-boats/origami-sail-boat/",
    "yate": "https://origami.guide/origami-vehicles/origami-boats/origami-yacht-toy/",
    "sombrero": "https://origami.guide/origami-clothes/easy-origami-hat/",
    "samurai": "https://origami.guide/origami-clothes/origami-samurai-hat/",
    "corona": "https://origami.guide/origami-clothes/origami-crown/",
    "caja-masu": "https://origami.guide/origami-boxes/origami-masu-box/",
    "caja-estrella": "https://origami.guide/origami-boxes/origami-star-box/",
    "estrella": "https://origami.guide/origami-stars/easy-origami-star/",
    "corazon": "https://origami.guide/origami-hearts/origami-heart/",
    "corazon-alas": "https://origami.guide/origami-hearts/winged-origami-heart/",
    "marcapaginas": "https://origami.guide/origami-hearts/origami-heart-corner-bookmark/",
    "arbol": "https://origami.guide/holiday-origami/christmas-origami/easy-origami-fir-christmas-tree/",
    "yakko": "https://origami.guide/origami-decorations/origami-yakko-san/",
    "taza": "https://origami.guide/traditional-origami/origami-drinking-cup/",
    "titere": "https://origami.guide/origami-toys/origami-animal-finger-puppets/",
    "molinete": "https://origami.guide/beginner-origami/origami-base-folds/origami-pinwheel-base/",
}

UA = {"User-Agent": "Mozilla/5.0 (compatible; OrigamiPasoAPaso/1.0; educational)"}
out = {}

for key, url in PAGES.items():
    try:
        req = urllib.request.Request(url, headers=UA)
        raw = urllib.request.urlopen(req, timeout=40).read().decode("utf-8", "ignore")
        raw = raw.replace("\\/", "/").replace("\\u00a0", " ").replace("\\n", " ")
        text = re.sub(r"<[^>]+>", " ", raw)
        text = html.unescape(re.sub(r"\s+", " ", text))
        steps = re.findall(r"Step\s+\d+\s*:\s*(.*?)(?=\s*Step\s+\d+\s*:|\s*Your Origami|\s*Related origami|\s*Share to)", text)
        steps = [re.sub(r"\[[^\]]*\]", "", s).strip() for s in steps]
        steps = [s for s in steps if 8 < len(s) < 280]
        out[key] = {"url": url, "pasos": steps}
        print(f"{key}: {len(steps)} pasos")
    except Exception as exc:  # noqa: BLE001
        print(f"{key}: ERROR {exc}")
        out[key] = {"url": url, "pasos": [], "error": str(exc)}

dest = Path("D:/Temp/Temp/origami_fuentes.json")
dest.parent.mkdir(parents=True, exist_ok=True)
dest.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
print(dest)

#!/usr/bin/env python3
"""
Construye el dataset y las imágenes de la app LSCh a partir del
"Diccionario Bilingüe Lengua de Señas Chilena - Español" (UMCE, 2009),
tomos A-H e I-Z.

Uso:
    python scripts/build_lsch.py                 # ambos tomos por defecto
    python scripts/build_lsch.py tom1.pdf tom2.pdf

Requiere: pymupdf, pillow.
Escribe data/senas.js, data/senas.json e img/firmas/*.webp
"""

import io
import json
import os
import re
import sys
import unicodedata
from collections import Counter

import pymupdf
from PIL import Image, ImageFilter, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

DEFAULT_BOOKS = [
    (r"C:\Users\franv\Downloads\Diccionario_LSCh_A-H.pdf", "A–H"),
    (r"C:\Users\franv\Downloads\Diccionario_LSCh_I-Z.pdf", "I–Z"),
]

IMG_DIR = os.path.join(ROOT, "img", "firmas")
DATA_DIR = os.path.join(ROOT, "data")

# Marco de referencia: el tomo A-H (566 x 793 pt). Todas las páginas se
# reescalan a este tamaño para poder usar umbrales de coordenadas comunes.
REF_W, REF_H = 566.409, 793.181

# Alto final de cada fotografía (px). Las originales miden entre 128 y 266 px.
PHOTO_H = 384

TYPE_RE = re.compile(r"^Verbo\b", re.I)
ABBR_RE = re.compile(r"^_*([a-záéíóúñ]{1,6}\.[a-záéíóúñ.\s]{0,14})$")
CAT_RE = re.compile(r"^[a-záéíóúñ]{1,10}\.$")

CAT_TOKENS = {
    "sust", "v", "adj", "adv", "pron", "prep", "int", "interj", "loc",
    "conj", "art", "num", "m", "f", "tr", "intr", "p", "impers", "o", "u", "y",
}

CAT_LABEL = {
    "sust. m.": "Sustantivo masculino",
    "sust. f.": "Sustantivo femenino",
    "sust. m. o f.": "Sustantivo masculino o femenino",
    "sust. f. o m.": "Sustantivo femenino o masculino",
    "sust. m. y f.": "Sustantivo masculino y femenino",
    "sust. f. y m.": "Sustantivo femenino y masculino",
    "sust. p.": "Nombre propio",
    "sust.": "Sustantivo",
    "v. tr.": "Verbo transitivo",
    "v. intr.": "Verbo intransitivo",
    "v. tr. o int.": "Verbo transitivo o intransitivo",
    "v.": "Verbo",
    "adj.": "Adjetivo",
    "adv.": "Adverbio",
    "adv. int.": "Adverbio interrogativo",
    "pron.": "Pronombre",
    "prep.": "Preposición",
    "int.": "Interrogativo",
    "interj.": "Interjección",
    "conj.": "Conjunción",
    "loc.": "Locución",
    "Loc.": "Locución",
    "loc. adv.": "Locución adverbial",
    "intr.": "Verbo intransitivo",
}

FAMILY = {
    "sust. m.": "Sustantivo", "sust. f.": "Sustantivo", "sust. m. o f.": "Sustantivo",
    "sust. f. o m.": "Sustantivo", "sust. m. y f.": "Sustantivo", "sust. f. y m.": "Sustantivo",
    "sust. p.": "Nombre propio", "sust.": "Sustantivo",
    "v. tr.": "Verbo", "v. intr.": "Verbo", "v. tr. o int.": "Verbo", "v.": "Verbo", "intr.": "Verbo",
    "adj.": "Adjetivo",
    "adv.": "Adverbio", "adv. int.": "Adverbio",
    "pron.": "Pronombre",
    "prep.": "Preposición",
    "conj.": "Expresión",
    "int.": "Expresión", "interj.": "Expresión", "loc.": "Expresión", "Loc.": "Expresión",
    "loc. adv.": "Expresión",
}

# Orden alfabético usado en la app (incluye dígrafos del español).
LETTER_ORDER = ["A", "B", "C", "Ch", "D", "E", "F", "G", "H", "I", "J", "K",
                "L", "Ll", "M", "N", "Ñ", "O", "P", "Q", "R", "S", "T", "U",
                "V", "W", "X", "Y", "Z"]


def norm(s):
    return re.sub(r"\s+", " ", s.replace("\u00a0", " ")).strip()


def fold(s):
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return s.lower()


def title_like(l):
    t = l["text"].strip()
    if not t or len(t) > 45:
        return False
    if not (185 <= l["bbox"][0] <= 460):
        return False
    core = re.sub(r"^\d+\.\s*", "", t)
    letters = [c for c in core if c.isalpha()]
    if len(letters) < 2:
        return False
    return all(c.isupper() for c in letters)


def join_para(raws):
    out = ""
    prev_hyphen = False
    prev_soft = False
    for i, raw in enumerate(raws):
        r = raw.rstrip()
        soft = r.endswith("\xad")
        r = r.replace("\xad", "").rstrip()
        if i == 0:
            out = norm(r)
        elif prev_soft:
            out += norm(r)
        elif prev_hyphen and out.endswith("-"):
            out = out[:-1] + norm(r)
        else:
            out += " " + norm(r)
        prev_hyphen = r.endswith("-")
        prev_soft = soft
    return norm(out)


def normalise_letter(t):
    t = t.strip()
    if len(t) == 1:
        return t.upper()
    return t[0].upper() + t[1:].lower()


def page_letter(page):
    """La letra de la sección aparece como encabezado de cada página de contenido."""
    try:
        blocks = page.get_text("dict")["blocks"]
    except Exception:
        return None
    for b in blocks:
        if b["type"] != 0:
            continue
        for l in b["lines"]:
            t = "".join(s["text"] for s in l["spans"]).strip()
            if not t or len(t) > 3 or l["bbox"][3] > 65:
                continue
            if not re.fullmatch(r"[A-Za-zÑñ]{1,3}", t):
                continue
            if l["spans"][0]["size"] < 11:
                continue
            return normalise_letter(t)
    return None


def parse_book(path, tomo, skipped=None):
    doc = pymupdf.open(path)
    entries = []
    letter = None

    for pno in range(doc.page_count):
        page = doc[pno]
        sx = REF_W / page.rect.width
        sy = REF_H / page.rect.height
        head = page_letter(page)
        if head is None:
            # portadillas, páginas en blanco y preliminares
            if skipped is not None:
                skipped.append((pno + 1, tomo))
            continue
        letter = head

        lines = []
        for b in page.get_text("dict")["blocks"]:
            if b["type"] != 0:
                continue
            for l in b["lines"]:
                if not any(s["text"].strip() for s in l["spans"]):
                    continue
                y0, y1 = l["bbox"][1] * sy, l["bbox"][3] * sy
                if y0 < 65 or y1 > 733:
                    continue
                raw = "".join(s["text"] for s in l["spans"])
                txt = norm(raw)
                if not txt or re.fullmatch(r"\d{1,4}", txt):
                    continue  # número de página
                lines.append({
                    "bbox": [round(l["bbox"][0] * sx, 1), round(y0, 1),
                             round(l["bbox"][2] * sx, 1), round(y1, 1)],
                    "raw": raw,
                    "text": txt,
                })

        rules = sorted({round(dr["rect"].y0 * sy, 1) for dr in page.get_drawings()
                        if dr["rect"].width * sx > 200 and dr["rect"].height < 2.5})
        imgs = [{
            "xref": im["xref"],
            "bbox": [round(im["bbox"][0] * sx, 1), round(im["bbox"][1] * sy, 1),
                     round(im["bbox"][2] * sx, 1), round(im["bbox"][3] * sy, 1)],
            "w": im["width"],
            "h": im["height"],
        } for im in page.get_image_info(xrefs=True)
            if im["bbox"][1] * sy >= 65 and im["bbox"][3] * sy <= 733 and im["width"] >= 60]

        bounds = [55] + rules + [740]
        bands = []
        for i in range(len(bounds) - 1):
            top, bot = bounds[i], bounds[i + 1]
            tl = sorted([l for l in lines if l["bbox"][0] >= 185 and top + 2 <= l["bbox"][1] < bot - 2],
                        key=lambda l: (l["bbox"][1], l["bbox"][0]))
            bi = [im for im in imgs if top - 2 <= im["bbox"][1] < bot - 2]
            if tl or bi:
                bands.append({"top": top, "bot": bot, "lines": tl, "imgs": bi})

        titles_all = [l for b in bands for l in b["lines"] if title_like(l)]
        if len(titles_all) == 1 and len(re.sub(r"[^A-Za-zÁÉÍÓÚÑÜ]", "", titles_all[0]["text"])) <= 1:
            continue  # portadilla de letra

        for band in bands:
            tl = band["lines"]
            titles = []
            consumed = set()
            for i, l in enumerate(tl):
                if i in consumed or not title_like(l):
                    continue
                glosa = l["text"].strip()
                j = i
                while (glosa.endswith("-") and j + 1 < len(tl) and title_like(tl[j + 1])
                       and tl[j + 1]["bbox"][1] - tl[j]["bbox"][1] < 16):
                    j += 1
                    glosa += tl[j]["text"].strip()
                    consumed.add(j)
                titles.append({"y": l["bbox"][1], "x": l["bbox"][0], "glosa": glosa, "idx": i})
                consumed.add(i)

            if not titles:
                if band["imgs"] and entries and entries[-1]["page"] == pno + 1:
                    entries[-1]["imgs"].extend(band["imgs"])
                continue

            title_idx = {t["idx"] for t in titles}
            body = [(i, l) for i, l in enumerate(tl) if i not in title_idx]

            pre = {}
            for i, l in body:
                txt = l["text"].strip()
                if ABBR_RE.match(txt) and len(txt) <= 14:
                    below = [t for t in titles if 0 < t["y"] - l["bbox"][1] < 20]
                    if below:
                        t = min(below, key=lambda t: t["y"] - l["bbox"][1])
                        pre[id(t)] = txt.lstrip("_")
                        consumed.add(i)

            groups = {id(t): {"lines": [], "imgs": []} for t in titles}
            for i, l in body:
                if i in consumed:
                    continue
                cand = [t for t in titles if t["y"] <= l["bbox"][1] + 3]
                if cand:
                    best = max(cand, key=lambda t: (t["y"], t["x"] if t["x"] <= l["bbox"][0] + 8 else -1))
                else:
                    best = min(titles, key=lambda t: t["y"] - l["bbox"][1])
                groups[id(best)]["lines"].append(l)

            if len(band["imgs"]) < len(titles):
                for g in groups.values():
                    g["imgs"] = list(band["imgs"])
            else:
                for im in band["imgs"]:
                    cand = [t for t in titles if t["y"] <= im["bbox"][1] + 16]
                    if cand:
                        best = max(cand, key=lambda t: (t["y"], t["x"] if t["x"] <= im["bbox"][0] + 8 else -1))
                    else:
                        best = min(titles, key=lambda t: t["y"] - im["bbox"][1])
                    groups[id(best)]["imgs"].append(im)

            for t in titles:
                g = groups[id(t)]
                glosa = norm(t["glosa"])
                numero = None
                m = re.match(r"^(\d+)\.\s*(.+)$", glosa)
                if m:
                    numero = int(m.group(1))
                    glosa = m.group(2).strip()
                entries.append({
                    "book": tomo,
                    "page": pno + 1,
                    "letter": letter,
                    "y": t["y"],
                    "x": t["x"],
                    "glosa": glosa,
                    "numero": numero,
                    "pre": pre.get(id(t), ""),
                    "lines": [l["raw"] for l in g["lines"]],
                    "imgs": g["imgs"],
                })

    # limpiar y ordenar fotos
    for e in entries:
        seen = set()
        out = []
        for im in e["imgs"]:
            key = (im["xref"], tuple(im["bbox"]))
            if im["xref"] and key in seen:
                continue
            seen.add(key)
            out.append(im)
        out.sort(key=lambda im: (round(im["bbox"][1] / 30), im["bbox"][0]))
        e["imgs"] = out

    # una seña que continúa en la página siguiente (misma glosa y definición)
    merged = []
    for e in entries:
        if (merged and e["glosa"] == merged[-1]["glosa"] and e["book"] == merged[-1]["book"]
                and not e["numero"] and not merged[-1]["numero"]
                and e["page"] == merged[-1]["page"] + 1 and e["y"] < 140 and merged[-1]["y"] > 500
                and fold(join_para([r for r in e["lines"]])) == fold(join_para(merged[-1]["lines"]))):
            merged[-1]["imgs"].extend(e["imgs"])
            continue
        merged.append(e)
    entries = merged

    # entradas que comparten la foto de la entrada anterior (p. ej. 2. ALMUERZO)
    for prev, e in zip(entries, entries[1:]):
        if not e["imgs"] and e["page"] == prev["page"] and e["book"] == prev["book"]:
            e["imgs"] = [dict(im) for im in prev["imgs"]]
            e["foto_heredada"] = True

    return entries


def parse_fields(e):
    ll = [{"raw": r} for r in e["lines"]]
    tipo = e["pre"]
    if ll:
        first = norm(ll[0]["raw"])
        if TYPE_RE.match(first) and len(first) < 45:
            tipo = tipo or first
            ll = ll[1:]
        elif ABBR_RE.match(first) and len(first) <= 14:
            tipo = tipo or first.lstrip("_")
            ll = ll[1:]

    esp_idx = next((i for i, l in enumerate(ll) if re.match(r"^Esp\s*[:.]", norm(l["raw"]))), None)
    def_raw = [l["raw"] for l in (ll[:esp_idx] if esp_idx is not None else ll)]
    esp_raw = [l["raw"] for l in (ll[esp_idx:] if esp_idx is not None else [])]

    definicion = join_para(def_raw)
    esp = re.sub(r"^Esp\s*[:.]\s*", "", join_para(esp_raw))
    esp = re.sub(r"^[:\s]+", "", esp)

    if esp.startswith("Loc."):
        cat, rest = "Loc.", esp[4:].strip()
    else:
        toks = esp.split(" ")
        i = 0
        while i < len(toks):
            t = toks[i]
            if t.lower() in ("o", "u", "y") and i + 1 < len(toks) and CAT_RE.match(toks[i + 1].lower()):
                i += 1
                continue
            if CAT_RE.match(t.lower()) and t.rstrip(".").lower() in CAT_TOKENS:
                i += 1
                continue
            break
        cat = " ".join(toks[:i]).strip()
        if cat and not cat.startswith("Loc"):
            cat = cat.lower()
        rest = " ".join(toks[i:]).strip()

    ant, sin = [], []
    m = re.split(r"\bAnt\.\s*", rest, maxsplit=1)
    main = m[0]
    if len(m) > 1:
        ant = [x.strip(" .;") for x in m[1].split(",") if x.strip(" .;")]
    m2 = re.split(r"\bSin\.\s*", main, maxsplit=1)
    main = m2[0]
    if len(m2) > 1:
        sin = [x.strip(" .;") for x in m2[1].split(",") if x.strip(" .;")]

    tipo = norm(tipo)
    if not TYPE_RE.match(tipo):
        tipo = ""

    return {
        "tipo": tipo.capitalize() if tipo else "",
        "definicion": definicion,
        "categoria": cat,
        "categoria_label": CAT_LABEL.get(cat, cat) if cat else "",
        "familia": FAMILY.get(cat, "Otra"),
        "equivalentes": [x.strip(" .;") for x in main.split(",") if x.strip(" .;")],
        "sinonimos": sin,
        "antonimos": ant,
        "esp": esp,
    }


def build(books):
    raw = []
    for path, tomo in books:
        print("Leyendo", path, f"({tomo})")
        raw += parse_book(path, tomo)
    raw.sort(key=lambda e: (e["book"] != books[0][1], e["page"], e["y"], e["x"]))

    os.makedirs(IMG_DIR, exist_ok=True)
    os.makedirs(DATA_DIR, exist_ok=True)
    for f in os.listdir(IMG_DIR):
        if f.endswith(".webp"):
            os.remove(os.path.join(IMG_DIR, f))

    docs = {tomo: pymupdf.open(path) for path, tomo in books}
    signs = []
    for idx, e in enumerate(raw, 1):
        fields = parse_fields(e)
        fotos = []
        for n, im in enumerate(e["imgs"], 1):
            name = f"{idx:04d}_{n}.webp"
            path = os.path.join(IMG_DIR, name)
            if im["xref"]:
                pix = pymupdf.Pixmap(docs[e["book"]], im["xref"])
                if pix.alpha:
                    pix = pymupdf.Pixmap(pix, 0)
                img = Image.open(io.BytesIO(pix.tobytes("png")))
            else:
                src = docs[e["book"]][e["page"] - 1]
                k = src.rect.height / REF_H
                x0, y0, x1, y1 = [v * k for v in im["bbox"]]
                pix = src.get_pixmap(clip=pymupdf.Rect(x0, y0, x1, y1), dpi=300)
                img = Image.open(io.BytesIO(pix.tobytes("png")))
            img = img.convert("L")
            if abs(img.height - PHOTO_H) > 8:
                w = max(1, round(img.width * PHOTO_H / img.height))
                img = img.resize((w, PHOTO_H), Image.LANCZOS)
            img = ImageOps.autocontrast(img, cutoff=1)
            img = img.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
            img.save(path, "WEBP", quality=82, method=6)
            fotos.append({"src": f"img/firmas/{name}", "w": img.width, "h": img.height})

        sign = {
            "id": idx,
            "glosa": e["glosa"],
            "numero": e["numero"],
            "letra": e["letter"],
            "tomo": e["book"],
            "tipo": fields["tipo"],
            "categoria": fields["categoria"],
            "categoria_label": fields["categoria_label"],
            "familia": fields["familia"],
            "definicion": fields["definicion"],
            "equivalentes": fields["equivalentes"],
            "sinonimos": fields["sinonimos"],
            "antonimos": fields["antonimos"],
            "pagina": e["page"],
            "fotos": fotos,
            "esp": fields["esp"],
        }
        sign["busqueda"] = fold(" ".join([
            sign["glosa"], str(sign["numero"] or ""), sign["tipo"], sign["categoria_label"],
            sign["definicion"], ", ".join(sign["equivalentes"]),
            ", ".join(sign["sinonimos"]), ", ".join(sign["antonimos"]),
        ]))
        signs.append(sign)

    # completar categoría de entradas sin "Esp." con su homónima
    by_glosa = {}
    for s in signs:
        if s["categoria"]:
            by_glosa.setdefault(s["glosa"], s)
    for s in signs:
        if not s["categoria"] and s["glosa"] in by_glosa:
            src = by_glosa[s["glosa"]]
            s["categoria"] = src["categoria"]
            s["categoria_label"] = src["categoria_label"]
            s["familia"] = src["familia"]

    present = {s["letra"] for s in signs}
    letras = [l for l in LETTER_ORDER if l in present]
    letras += sorted(present - set(letras))

    meta = {
        "titulo": "Diccionario Bilingüe Lengua de Señas Chilena - Español",
        "autoras": ["Ximena Acuña Robertson", "Dora Adamo Quintela", "Irene Cabrera Ramirez"],
        "institucion": "Universidad Metropolitana de Ciencias de la Educación (UMCE)",
        "anio": 2009,
        "tomos": [tomo for _, tomo in books],
        "tomo": " y ".join(tomo for _, tomo in books),
        "letras": letras,
        "paginas": sum(d.page_count for d in docs.values()),
        "libros": [{"tomo": tomo, "paginas": docs[tomo].page_count} for _, tomo in books],
    }

    payload = {"meta": meta, "senas": signs}
    with open(os.path.join(DATA_DIR, "senas.json"), "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=1)
    with open(os.path.join(DATA_DIR, "senas.js"), "w", encoding="utf-8") as f:
        f.write("window.LSCH_DATA = ")
        json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")

    print(f"Entradas: {len(signs)}")
    for tomo in meta["tomos"]:
        print(f"  tomo {tomo}:", sum(1 for s in signs if s["tomo"] == tomo))
    print("Por letra:", dict(Counter(s["letra"] for s in signs)))
    print("Fotos:", sum(len(s["fotos"]) for s in signs))
    print("Sin foto:", sum(1 for s in signs if not s["fotos"]))
    print("Categorías:", Counter(s["familia"] for s in signs).most_common())
    dup = Counter(s["glosa"] for s in signs)
    print("Glosas repetidas:", [(k, v) for k, v in dup.items() if v > 1])
    missing = [s for s in signs if not s["definicion"] or not s.get("esp")]
    print("Sin definición/Esp.:", [(s["tomo"], s["pagina"], s["glosa"]) for s in missing])


if __name__ == "__main__":
    if len(sys.argv) > 1:
        args = sys.argv[1:]
        books = [(p, "A–H" if i == 0 else "I–Z") for i, p in enumerate(args)]
    else:
        books = DEFAULT_BOOKS
    build(books)

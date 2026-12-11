"""Integra las monografías de «Medicina Herbal Tradicional» (MINSAL, 2010)
al dataset de las 103 hierbas.

Uso:
  python scripts/build_mht.py           # solo revisión (work_mht_review.txt)
  python scripts/build_mht.py --write   # además actualiza data/plantas.json/js
"""
import pymupdf, re, json, unicodedata, difflib, io, sys
from collections import Counter

PDF = r"C:\Users\franv\Desktop\Fitoxa y Cefime\Libro-MHT-2010.pdf"
doc = pymupdf.open(PDF)
WRITE = "--write" in sys.argv


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


# ------------------------------------------------------------------ índice
toc_txt = "\n".join(doc[i].get_text() for i in range(1, 5))
lines = [l.strip() for l in toc_txt.splitlines() if l.strip()]
toc, i = [], 0
while i < len(lines) - 1:
    m = re.match(r"^(.+?)\s*\((.*)\)\s*$", lines[i])
    if m and re.match(r"^\d{1,3}$", lines[i + 1]):
        toc.append({"nombre": m.group(1).strip(), "cientifico": m.group(2).strip(),
                    "pagina": int(lines[i + 1])})
        i += 2
    else:
        i += 1

data = json.load(open("data/plantas.json", encoding="utf-8"))
plants = data["plantas"]

# ---------------------------------------------------------------- matching
by_name = {}
for p in plants:
    for n in {p["nombre"], *p["alias"]}:
        by_name.setdefault(norm(n), set()).add(p["num"])

assigned = {}
for idx, t in enumerate(toc):
    cands = by_name.get(norm(t["nombre"]))
    if cands and len(cands) == 1:
        assigned[idx] = next(iter(cands))
        continue
    first = norm(t["nombre"].split("/")[0])
    cands = by_name.get(first)
    if cands and len(cands) == 1:
        assigned[idx] = next(iter(cands))
        continue

    def score(p):
        names = [p["nombre"]] + list(p["alias"])
        a = max(difflib.SequenceMatcher(None, norm(t["nombre"]), norm(n)).ratio() for n in names)
        b = difflib.SequenceMatcher(None, norm(t["cientifico"]), norm(p["cientifico"])).ratio()
        return a * 0.75 + b * 0.25

    assigned[idx] = max(plants, key=score)["num"]

nums = list(assigned.values())
if len(set(nums)) != 103:
    for i, t in enumerate(toc):
        n = assigned[i]
        if nums.count(n) > 1:
            print("DUPLICADO", i + 1, t["nombre"], "->", n, plants[n - 1]["nombre"])
    raise SystemExit(1)
assert len(nums) == 103

order = {assigned[i]: i for i in range(len(toc))}
for p in plants:
    p["_mht_toc"] = order[p["num"]]

# ------------------------------------------------------------ monografía
URL = re.compile(r"https?://\S+|www\.\S+", re.I)
CAPTION = re.compile(
    r"ilustraci|foto\b|dibujo|l[aá]mina|gentileza|"
    r"^\d{1,3}\.\s+[A-ZÁÉÍÓÚ]|\(original", re.I)
CAPTION_SHORT = re.compile(
    r"^(Ilustraciones?|Detalles?|Imagen|Flores?|Hojas?|Frutos?|Pseudofrutos?|"
    r"Semillas?|Raíces|Tallos?|Ramas?|Corteza|Inflorescencias?|Aspecto|"
    r"Ejemplar(es)?|Tamaño|Figura|Foto|Alcachofera|Talo)\b", re.I)
CAPTION_TAIL = re.compile(
    r"(?:^|\s+)(?:Detalles?|Imagen|Ilustración|Figura|Foto|Alcachofera|"
    r"Hábitos?\s+natural(?:es)?|Ejemplares?\s+secos?|Tamaño\s+relativo)\b.*\.?\s*$",
    re.I | re.S)

LABELS = [
    "Nombres vernáculos", "Nombre vernáculo", "Nombres comunes", "Nombre común",
    "Sinonimia", "Descripción", "Uso popular", "Usos populares", "Uso medicinal",
    "Usos medicinales", "Uso tradicional", "Usos tradicionales", "Uso culinario",
    "Usos comunes", "Farmacodinamia", "Farmacodinámica", "Farmacodinamía",
    "Farmacognosia", "Composición química", "Química", "Recomendaciones",
    "Presentación comercial", "Presentación del comercio", "Preparados comerciales",
    "Antecedentes agronómicos", "Aspectos agronómicos", "Interés agronómico",
    "Cultivo y hábitat", "Cultivo", "Hábitat natural", "Hábitat", "Observaciones",
    "Toxicidad", "Precauciones", "Contraindicaciones", "Contraindicación",
    "Acción farmacológica", "Acciones farmacológicas", "Indicaciones", "Dosis",
    "Parte utilizada", "Parte usada", "Partes utilizadas", "Partes usadas",
    "Efectos secundarios", "Modo de uso", "Preparación", "Advertencias",
    "Interacciones", "Principios activos", "Formas de uso", "Posología",
    "Distribución", "Recolección", "Origen", "Usos", "Uso",
]
LABELS.sort(key=len, reverse=True)
LABEL_ANY = re.compile(
    r"(?<![A-Za-zÁÉÍÓÚÑáéíóúñü])(" + "|".join(re.escape(l) for l in LABELS) + r")\s*:\s*")
PRETTY = {
    "nombre vernáculo": "Nombres populares",
    "nombres vernáculos": "Nombres populares",
    "nombre vernaculo": "Nombres populares",
    "nombres vernaculos": "Nombres populares",
    "nombre común": "Nombres populares",
    "nombres comunes": "Nombres populares",
    "antecedentes agronómicos": "Cultivo y hábitat",
    "aspectos agronómicos": "Cultivo y hábitat",
    "antecedentes agronomicos": "Cultivo y hábitat",
    "aspectos agronomicos": "Cultivo y hábitat",
    "interés agronómico": "Cultivo y hábitat",
    "interes agronomico": "Cultivo y hábitat",
    "química": "Composición química",
    "farmacodinámica": "Farmacodinamia",
    "farmacodinamía": "Farmacodinamia",
    "farmacodinamia": "Farmacodinamia",
    "contraindicación": "Contraindicaciones",
    "contraindicacion": "Contraindicaciones",
    "presentación del comercio": "Presentación comercial",
    "parte utilizada": "Parte usada",
    "partes utilizadas": "Partes usadas",
}
SUBHEAD = re.compile(r"^(?:I|II|III|IV)\.\s+(.{3,80})$")


def pages_of(idx):
    start = toc[idx]["pagina"]
    end = toc[idx + 1]["pagina"] if idx + 1 < len(toc) else 219
    return list(range(start, end))


def clean_label(s):
    s = re.sub(r"\s+", " ", s.strip())
    return PRETTY.get(s.lower(), s[0].upper() + s[1:])


def clean_text(t):
    t = re.sub(r"-\s*\n\s*", "", t)
    t = re.sub(r"\s*[\n\r]\s*", " ", t)
    t = re.sub(r"\s+", " ", t)
    return t.strip()


def clean_block(raw):
    lines = []
    for line in raw.splitlines():
        line = line.strip()
        if not line:
            continue
        line = URL.sub("", line).strip()
        if not line:
            continue
        lines.append(line)
    flat = clean_text(" ".join(lines))
    flat = CAPTION_TAIL.sub("", flat).strip()
    return flat


def extract(idx):
    name = toc[idx]["nombre"]
    sections, cur, sub = [], None, None
    for pi in pages_of(idx):
        page = doc[pi]
        blocks = page.get_text("blocks")
        prop_y = None
        for b in blocks:
            if "PROPIEDADES" in b[4]:
                prop_y = b[1]
                break
        left = [b for b in blocks
                if b[0] < 290 and b[1] < 730 and (prop_y is None or b[1] < prop_y - 2)]
        left.sort(key=lambda b: b[1])
        for b in left:
            flat = clean_block(b[4])
            if not flat or len(flat) < 4 or re.fullmatch(r"\d{1,3}", flat):
                continue
            # bloque basura / llamada al pie / referencias
            if len(re.findall(r"\(\d{4}\)", flat)) >= 2:
                continue
            if re.match(r"^\d+\s*\.?\s*[A-ZÁÉÍÓÚ]", flat) and re.search(r"\(\d{4}\)", flat):
                continue
            # título de la planta: si el bloque trae también el inicio de una
            # sección (p. ej. «Vira-Vira … Nombres vernáculos:»), se recorta.
            if len(flat) < 500 and norm(flat).startswith(norm(name.split("/")[0])):
                lm = LABEL_ANY.search(flat)
                if not lm:
                    continue
                flat = flat[lm.start():]
            # pies de foto y rótulos
            if len(flat) < 160 and re.search(r"\(\d{4}\)", flat):
                continue
            if len(flat) < 100 and re.fullmatch(
                    r"[A-ZÁÉÍÓÚÑ][a-záéíóúñü]+\s+[a-záéíóúñü]+\.?", flat):
                continue
            if len(flat) < 160 and CAPTION.search(flat):
                continue
            if len(flat) < 200 and re.match(r"^\d{1,3}\.\s+[A-ZÁÉÍÓÚ]", flat):
                continue
            if len(flat) < 150 and re.match(r"^\W*$", flat):
                continue
            if len(flat) < 200 and CAPTION_SHORT.match(flat) and len(flat.split()) <= 24:
                continue
            sm = SUBHEAD.match(flat)
            if sm and len(flat) < 90:
                sub = sm.group(1).strip()
                continue
            # separa etiquetas que quedaron dentro de un mismo bloque
            chunks = []
            last_label, last_pos = None, 0
            for m in LABEL_ANY.finditer(flat):
                body = flat[last_pos:m.start()]
                if body.strip() or last_label:
                    chunks.append((last_label, body))
                last_label = m.group(1)
                last_pos = m.end()
            chunks.append((last_label, flat[last_pos:]))

            for label, body in chunks:
                body = body.strip()
                if label is None:
                    if cur is not None and body:
                        cur["x"] += " " + body
                    continue
                title = clean_label(label)
                if sections and sections[-1]["t"] == title and sections[-1].get("sub") == sub:
                    sections[-1]["x"] += " " + body
                else:
                    sec = {"t": title, "x": body}
                    if sub:
                        sec["sub"] = sub
                    sections.append(sec)
                cur = sections[-1]
    out = []
    for s in sections:
        s["x"] = re.sub(r"\s+", " ", s["x"]).strip()
        if s["x"]:
            out.append(s)
    return out


missing, labels = [], Counter()
for p in plants:
    idx = p.pop("_mht_toc")
    secs = extract(idx)
    p["mht"] = {
        "paginas": pages_of(idx),
        "cientifico": toc[idx]["cientifico"],
        "secciones": secs,
    }
    labels.update(s["t"] for s in secs)
    if not secs:
        missing.append(p["num"])

print("plantas sin secciones:", missing)
print("total chars:", sum(len(s["x"]) for p in plants for s in p["mht"]["secciones"]))
print("bajo 3 secciones:", [(p["num"], p["nombre"], [s["t"] for s in p["mht"]["secciones"]])
                            for p in plants if len(p["mht"]["secciones"]) < 3])
print("titulos:", [(k, v) for k, v in labels.most_common()])

with io.open("work_mht_review.txt", "w", encoding="utf-8") as fh:
    for p in plants:
        fh.write(f"\n===== {p['num']}. {p['nombre']} | pág. {p['mht']['paginas']} | "
                 f"{p['mht']['cientifico']} =====\n")
        for s in p["mht"]["secciones"]:
            fh.write(f"\n## {s.get('sub', '')}{' · ' if s.get('sub') else ''}{s['t']}\n{s['x']}\n")

if WRITE:
    data["meta"]["fuentes"] = [
        {"titulo": "103 Hierbas Medicinales", "editor": "FUCOA / Ministerio de Agricultura",
         "anio": 2022},
        {"titulo": "Medicina Herbal Tradicional", "editor": "Ministerio de Salud de Chile",
         "anio": 2010},
    ]
    for p in plants:
        p["mht"]["texto"] = " ".join(s["x"] for s in p["mht"]["secciones"])

    with io.open("data/plantas.json", "w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False, indent=1)
    with io.open("data/plantas.js", "w", encoding="utf-8") as fh:
        fh.write("window.PLANTAS_DATA = ")
        json.dump(data, fh, ensure_ascii=False, separators=(",", ":"))
        fh.write(";\n")
    print("datos escritos")

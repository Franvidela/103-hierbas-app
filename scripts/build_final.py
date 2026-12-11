import pymupdf, re, io, json, os

PDF = r"C:\Users\franv\Desktop\Fitoxa y Cefime\103-HIERBAS-MEDICINALES-FUCOA-2022-1.pdf"
doc = pymupdf.open(PDF)
IMG_DIR = "img"
os.makedirs(IMG_DIR, exist_ok=True)

BAD = re.compile(r"^(USOS|EFECTOS|PRECAU|OTROS|\||U?SO)")
hdr = re.compile(r"^(?:.*?\|\s*)?(\d{1,3})\.\s+([A-ZÁÉÍÓÚÑ][^\n]{1,60})$")


def clean_block(raw):
    t = raw
    t = re.sub(r"\d{1,2}\s*\|\s*103 HIERBAS MEDICINALES", " ", t)
    t = re.sub(r"\|\s*\d{1,2}\s*\n?\s*103 HIERBAS MEDICINALES", " ", t)
    t = re.sub(r"103 HIERBAS MEDICINALES", " ", t)
    t = re.sub(r"^\s*\|\s*\d{1,2}\s*$", "", t, flags=re.M)
    t = re.sub(r"\n\s*\d{1,2}\s*$", "", t)
    return t.strip()


stream = []
header_pos = {}
for pi, page in enumerate(doc):
    blocks = [b for b in page.get_text("blocks") if b[4].strip()]
    blocks.sort(key=lambda b: (round(b[1] / 6), b[0]))
    for b in blocks:
        t = clean_block(b[4])
        if not t:
            continue
        first = t.split("\n")[0].strip()
        m = hdr.match(first)
        if m and not BAD.match(first) and int(m.group(1)) <= 103:
            num = int(m.group(1))
            header_pos[num] = (pi + 1, b[1])
            stream.append(("HDR", pi + 1, num, m.group(2), "\n".join(t.split("\n")[1:]).strip()))
        else:
            stream.append(("TXT", pi + 1, None, None, t))

entries, cur = [], None
for kind, page, num, name, txt in stream:
    if kind == "HDR":
        cur = {"num": num, "nombre": name, "paginas": [page], "raw": []}
        entries.append(cur)
        if txt:
            cur["raw"].append(txt)
    else:
        if cur is None:
            continue
        if page not in cur["paginas"]:
            cur["paginas"].append(page)
        cur["raw"].append(txt)
entries.sort(key=lambda e: e["num"])

MARK = re.compile(
    r"(?P<m>USOS?\s+TRADICIONAL(?:ES)?\s*:?|EFECTOS?\s*:?|PRECAUCI[OÓ]N(?:ES)?\s*:?"
    r"|OTROS\s+ANTECEDENTES\s*:?|Otros\s+antecedentes\s*:|\|\s*(?P<fn>\d{1,2})\s)"
)


def normalize(s):
    s = s.replace("\u00ad", "")
    s = re.sub(r"(\w)-\s*\n\s*(\w)", r"\1-\2", s)
    s = re.sub(r"\s*\n\s*", " ", s)
    s = re.sub(r"\s{2,}", " ", s)
    s = re.sub(r"^[\s\|]+", "", s)
    s = re.sub(r"\s+\d{1,2}$", "", s)
    s = re.sub(r"\s+([,.;:])", r"\1", s)
    return s.strip()


def split_sci(s):
    i = s.find("(")
    if i < 0:
        return s.strip(), ""
    depth = 0
    for j in range(i, len(s)):
        if s[j] == "(":
            depth += 1
        elif s[j] == ")":
            depth -= 1
            if depth == 0:
                sci = s[i + 1: j].strip()
                rest = s[j + 1:].strip().lstrip(",;: ").strip()
                return sci, rest
    return s[i + 1:].strip(), ""


out = []
for e in entries:
    text = "\n".join(e["raw"])
    text = re.sub(r"(?m)^(\d)\s([A-ZÁÉÍÓÚÑ][^\n]{8,})$", r"| \1 \2", text)
    hits = list(MARK.finditer(text))
    rec = {"num": e["num"], "nombre": e["nombre"], "paginas": e["paginas"], "pagina": e["paginas"][0]}
    sci = text[: hits[0].start()] if hits else text
    fields = {"usos": "", "efectos": "", "precauciones": "", "otros": ""}
    notas = {}
    for i, h in enumerate(hits):
        end = hits[i + 1].start() if i + 1 < len(hits) else len(text)
        body = text[h.end(): end]
        label = h.group("m").upper()
        fn = h.group("fn")
        if fn:
            if int(fn) <= 20:
                notas[fn] = normalize(body)
        elif label.startswith("USO"):
            fields["usos"] = normalize(body)
        elif label.startswith("EFECTO"):
            fields["efectos"] = normalize(body)
        elif label.startswith("PRECAU"):
            fields["precauciones"] = normalize(body)
        elif label.startswith("OTROS"):
            fields["otros"] = normalize(body)
    rec.update(fields)
    rec["notas"] = notas
    rec["_sci"] = normalize(sci)
    out.append(rec)

EXTRA_TITLE = {90: "Llantencillo", 94: "Toronjil pa'la pena"}
for rec in out:
    if rec["num"] in EXTRA_TITLE:
        rec["nombre"] = rec["nombre"].rstrip("/ ").strip() + " / " + EXTRA_TITLE[rec["num"]]

for rec in out:
    rec["nombre"] = re.sub(r"\s*/\s*", " / ", rec["nombre"]).strip(" /")
    sci, partes = split_sci(rec["_sci"])
    rec["cientifico"] = sci.strip()
    rec["partes"] = partes.strip().rstrip(".")
    rec["alias"] = [p.strip() for p in re.split(r"\s*/\s*", rec["nombre"]) if p.strip()]
    del rec["_sci"]

# ------------------------------------------------ effects as tagged list
def parse_efectos(txt, notas):
    items = []
    for raw in re.split(r",\s*", txt):
        raw = raw.strip().rstrip(".").strip()
        if not raw:
            continue
        n = None
        m = re.search(r"(?<=[a-záéíóúñA-ZÁÉÍÓÚÑ])(\d)(?=[\s,.;)]|$)", raw)
        if m and m.group(1) in notas:
            n = int(m.group(1))
            raw = (raw[: m.start()] + raw[m.end():]).strip()
        raw = re.sub(r"\s{2,}", " ", raw)
        items.append({"t": raw, "n": n})
    return items


for rec in out:
    rec["efectos_lista"] = parse_efectos(rec["efectos"], rec["notas"])
    if not rec["otros"] and rec["num"]:
        print("EMPTY OTROS", rec["num"])

# ------------------------------------------------------------- indicaciones
PREP = re.compile(
    r"\.\s+(?=La infusi[oó]n|La decocci[oó]n|El cocimiento|El macerado|Se prepara|Para preparar|Se usa|Usar la misma|La misma)",
    re.I,
)
for rec in out:
    u = rec["usos"]
    cut = PREP.search(u)
    rec["indicaciones"] = (u[: cut.start() + 1] if cut else u).strip()
    rec["preparacion"] = (u[cut.start() + 1:].strip() if cut else "")

# ---------------------------------------------------------------- images
info = {}
for pi, page in enumerate(doc):
    for im in page.get_images(full=True):
        xref = im[0]
        try:
            bbox = page.get_image_bbox(im)
            d = doc.extract_image(xref)
        except Exception:
            continue
        w, h = d["width"], d["height"]
        if 110 <= max(w, h) <= 240 and min(w, h) >= 100 and abs(w - h) <= 90:
            info[xref] = (pi + 1, bbox.y0, w, h)

assigned, used = {}, set()
for rec in out:
    page = rec["pagina"]
    cands = [(x, v) for x, v in info.items() if v[0] == page and x not in used]
    if not cands:
        continue
    hy = header_pos.get(rec["num"], (0, 0))[1]
    cands.sort(key=lambda kv: (abs(kv[1][1] - hy), kv[1][1]))
    xref = cands[0][0]
    used.add(xref)
    assigned[rec["num"]] = xref

missing_img = []
for rec in out:
    if rec["num"] not in assigned:
        missing_img.append(rec["num"])
        continue
    d = doc.extract_image(assigned[rec["num"]])
    fn = f"{rec['num']:03d}.{d['ext']}"
    with open(os.path.join(IMG_DIR, fn), "wb") as f:
        f.write(d["image"])
    rec["imagen"] = f"img/{fn}"

# ------------------------------------------------------------- categories
CATS = {
    "Digestivo": r"digest|est[oó]mag|dispeps|inapetencia|apetito|carminativ|estre[ñn]imiento|diarrea|laxante|h[eé]pat|bilia|bilis|colagogo|coler[eé]tico|gastritis|[uú]lcera|flatulencia|meteorismo|intestin|c[oó]lico|n[aá]usea|v[oó]mito|par[aá]sito|verm[ií]fugo|colitis|empacho|antiulceroso",
    "Respiratorio": r"\btos\b|\basma\b|bronquit|catarro|resfr[ií]o|gripe|expectorante|pulmonar|faringitis|amigdalitis|garganta|bals[aá]mic|gripal|bronquial|rinitis|sinusitis|ronquera",
    "Urinario": r"orina|urinari|cistitis|ri[ñn][oó]n|renal|c[aá]lculo|vejiga|uretra|diur[eé]tico|pr[oó]stata",
    "Nervioso": r"nervios|insomnio|ansiedad|sedante|estr[eé]s|depresi[oó]n|epilepsia|dolor de cabeza|jaqueca|migra[ñn]a|neuralgia|relajante|calmante|antidepresivo",
    "Piel": r"\bpiel\b|cut[aá]ne|herida|cicatrizante|acn[eé]|eccema|eczema|dermatitis|psoriasis|hongos|caspa|seborrea|verruga|quemadura|absceso|for[uú]nculo|sarna|imp[eé]tigo|leucorrea|vaginitis",
    "Dolor y reumatismo": r"reuma|artritis|gota|analg[eé]sico|anti-?inflamatori|dolor|muscul|contusi|moret[oó]n|esguince|lumbalgia|hematoma|traumatismo",
    "Circulatorio": r"presi[oó]n|hipertensi|circulaci|v[aá]rices|hemorroide|colesterol|arteria|coraz[oó]n|cardi|hemorragia|hemost[aá]tico|capilar",
    "Metabólico": r"diabetes|az[uú]car|glicemia|glucemia|colesterol|obesidad|sobrepeso|[aá]cido [uú]rico|hipoglicemiante|hipolipemiante|tiroid",
    "Ginecológico": r"menstrua|regla|menopausia|vaginal|[uú]tero|emenagogo|ovario|leucorrea",
    "Fiebre e infección": r"fiebre|febr[ií]fugo|infecci|antis[eé]ptico|antibacter|antiviral|antimicrobiano|bactericida|g[eé]rmen|antif[uú]ngic|antimic[oó]tico",
    "Boca y ojos": r"encías?\b|gingivitis|aftas?\b|bucal|conjuntivitis|\bojos?\b|ocular|estomatitis|gargarismo",
}

for rec in out:
    blob = (rec["usos"] + " " + rec["efectos"]).lower()
    rec["categorias"] = [c for c, pat in CATS.items() if re.search(pat, blob)]
    rec["busqueda"] = " ".join([rec["nombre"], rec["cientifico"], rec["partes"], rec["usos"], rec["efectos"]])

os.makedirs("data", exist_ok=True)
META = {
    "titulo": "103 Hierbas Medicinales",
    "subtitulo": "Guía de plantas medicinales de Chile",
    "fuente": "Ministerio de Agricultura · FUCOA, 2022",
    "total": len(out),
}
with io.open("data/plantas.json", "w", encoding="utf-8") as fh:
    json.dump({"meta": META, "plantas": out}, fh, ensure_ascii=False, indent=1)
with io.open("data/plantas.js", "w", encoding="utf-8") as fh:
    fh.write("window.PLANTAS_DATA = ")
    json.dump({"meta": META, "plantas": out}, fh, ensure_ascii=False, separators=(",", ":"))
    fh.write(";\n")

from collections import Counter
print("MISSING IMG:", missing_img)
print("cats", Counter(t for r in out for t in r["categorias"]))
print("no cat:", [r["num"] for r in out if not r["categorias"]])
print("empty otros:", [r["num"] for r in out if not r["otros"]])
print("empty prec:", len([r for r in out if not r["precauciones"]]))
print(json.dumps(out[21], ensure_ascii=False, indent=1)[:800])

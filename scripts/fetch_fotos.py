#!/usr/bin/env python3
"""Descarga y optimiza fotografías para las 103 fichas.

Fuentes:
  - iNaturalist (fotos de taxones y observaciones de grado "research")
  - Wikimedia Commons (respaldo)

Solo se aceptan licencias CC0, CC BY, CC BY-SA o dominio público. Cada foto
conserva autor, licencia, fuente y enlace para mostrarlos en la ficha.

Uso:
  python scripts/fetch_fotos.py                 # todas las plantas
  python scripts/fetch_fotos.py --only 11,42    # prueba unas pocas
  python scripts/fetch_fotos.py --only 42 --no-write

Los archivos se guardan como img/fotos/NNN_1.webp, NNN_2.webp, ...
El reporte queda en work_fotos.json.
"""

from __future__ import annotations

import argparse
import html
import io
import json
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import requests
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
DATA_JSON = ROOT / "data" / "plantas.json"
DATA_JS = ROOT / "data" / "plantas.js"
OUT_DIR = ROOT / "img" / "fotos"
CACHE_FILE = ROOT / "work_fotos_cache.json"
REPORT_FILE = ROOT / "work_fotos.json"
INAT_WORK = ROOT / "work_inat.json"

UA = "103Hierbas/1.0 (offline educational app; fotos con credito)"
INAT = "https://api.inaturalist.org/v1"
COMMONS = "https://commons.wikimedia.org/w/api.php"

OK_LICENSES = {"cc0", "cc-by", "cc-by-sa"}
LICENSE_RE = re.compile(r"^(public domain|pd|cc0|cc by(?!-nc|-nd)|cc-by(?!-nc|-nd))", re.I)
BAD_COMMONS = re.compile(
    r"illustration|drawing|engraving|lithograph|woodcut|botanical|herbarium|herbario|"
    r"specimen|plate|flora medica|amcyc|köhler|thomé|thome|print|painting|iconograph|seeds?|"
    r"\bmann\b|\bbyn\b|turpin|medizinal|blanco y negro",
    re.I,
)

# Consultas corregidas: nombre del dato original -> nombre aceptado en iNaturalist.
QUERIES = {
    1: ["Betula pendula"],
    5: ["Cynara scolymus"],
    7: ["Pimpinella anisum", "Illicium verum"],
    11: ["Haplopappus baylahuen"],
    18: ["Centaurium cachanlahuen"],
    25: ["Durvillaea antarctica"],
    27: ["Grimolobium glandulosum"],
    29: ["Juniperus communis"],
    30: ["Tropaeolum majus"],
    32: ["Frangula alnus"],
    42: ["Lampayo officinalis"],
    46: ["Azorella ruizii"],
    49: ["Matricaria chamomilla"],
    53: ["Mentha piperita"],
    59: ["Solanum crispum"],
    63: ["Dysphania chilensis"],
    66: ["Bauhinia forficata"],
    77: ["Tristerix corymbosus"],
    80: ["Aloysia deserticola"],
    82: ["Salvia rosmarinus"],
    83: ["Rosa moschata"],
    96: ["Petasites pyrenaicus"],
    100: ["Geum chiloense"],
    101: ["Synammia feuillei"],
    103: ["Ribes cucullatum", "Ribes punctatum"],
}

# Fichas que representan dos especies: se piden 2 fotos de cada una.
MULTI = {7, 81, 103}
EXTRA_SECOND_SPECIES = {81: ["Rumex crispus"]}

# Nombres usados por Commons cuando el nombre aceptado no aparece.
COMMONS_ALIASES = {
    "Lampayo officinalis": ["Lampayo medicinalis"],
}

# Fotos concretas para reemplazar imágenes irrelevantes o de baja calidad
# detectadas en la revisión visual (IDs de iNaturalist).
PREFERRED_PHOTOS = {
    6: [340224811, 179012203, 471053197],       # Aloe: hojas, flores, hojas
    28: [127729932, 349813880, 40586286],       # Diente de león: planta, flor, flores
    45: [85519437, 41759085, 312497026],        # Llantén: hojas, espiga, espiga
    67: [111415670, 57590544, 458944004],       # Maíz: planta, mazorca, mazorca negra
    91: [12491247, 214146952, 214148011],       # Tilo: frutos, árbol, hoja
    99: [507941305, 507941272, 345695926],      # Vira vira: planta, flores, flores
    101: [611271259, 467929776, 121059287],     # Calaguala: fronda, helecho, hábitat
}

# Orden de portada para las fichas cuya primera foto era un paisaje o una
# imagen menos representativa. Se ordena por enlace, así que es idempotente.
REORDER_LINKS = {
    43: [
        "https://www.inaturalist.org/photos/2697773",
        "https://www.inaturalist.org/photos/2697772",
        "https://www.inaturalist.org/photos/172041726",
    ],
    50: [
        "https://www.inaturalist.org/photos/175939013",
        "https://www.inaturalist.org/photos/376461392",
        "https://www.inaturalist.org/photos/261954004",
    ],
    54: [
        "https://www.inaturalist.org/photos/79499674",
        "https://www.inaturalist.org/photos/391805083",
        "https://www.inaturalist.org/photos/79491887",
    ],
    55: [
        "https://www.inaturalist.org/photos/30918669",
        "https://www.inaturalist.org/photos/616764204",
        "https://www.inaturalist.org/photos/265601050",
    ],
    74: [
        "https://www.inaturalist.org/photos/57931660",
        "https://www.inaturalist.org/photos/345574128",
        "https://www.inaturalist.org/photos/288383943",
    ],
    82: [
        "https://www.inaturalist.org/photos/179113899",
        "https://www.inaturalist.org/photos/658125214",
        "https://www.inaturalist.org/photos/467401926",
    ],
    83: [
        "https://commons.wikimedia.org/wiki/File:Rosa_moschata_Rjb.jpg",
        "https://commons.wikimedia.org/wiki/File:Rosa_moschata_kz01.jpg",
        "https://commons.wikimedia.org/wiki/File:Rosa_Mosqueta_pseudofruto.jpg",
    ],
    86: [
        "https://www.inaturalist.org/photos/118166855",
        "https://www.inaturalist.org/photos/170747",
        "https://www.inaturalist.org/photos/119184784",
    ],
    95: [
        "https://www.inaturalist.org/photos/331290347",
        "https://www.inaturalist.org/photos/330404413",
        "https://www.inaturalist.org/photos/331290349",
    ],
    98: [
        "https://www.inaturalist.org/photos/206528803",
        "https://www.inaturalist.org/photos/206528381",
        "https://www.inaturalist.org/photos/59537728",
    ],
    101: [
        "https://www.inaturalist.org/photos/611271259",
        "https://www.inaturalist.org/photos/467929776",
        "https://www.inaturalist.org/photos/121059287",
    ],
}

PHOTOS_PER_SPECIES = 3
PHOTOS_PER_MULTI_SPECIES = 2
MAX_EDGE = 900
WEBP_QUALITY = 80
MAX_PHOTOS = 6

session = requests.Session()
session.headers.update({"User-Agent": UA, "Accept": "application/json"})
_last_request = [0.0]


# --------------------------------------------------------------------- utils
def clean_sci(s: str) -> str:
    s = s.split("/")[0]
    s = re.split(r"\s+[yY]\s+|\s+-\s+", s)[0]
    m = re.search(r"\b([A-Z][a-z]{2,}\s+[a-z][a-z-]{2,})\b", s)
    return m.group(1) if m else s.strip()


def strip_html(s: str) -> str:
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()


def clean_author(a: str) -> str:
    a = strip_html(a or "").strip(" ,;.")
    a = re.sub(r"^photo by\s+", "", a, flags=re.I)
    if not a or a.lower() in {
        "no rights reserved",
        "some rights reserved",
        "all rights reserved",
        "copyright",
    }:
        return "Autor desconocido"
    return a


def parse_author(attribution: str, license_code: str = "") -> str:
    """Autor de una ficha de Commons (puede incluir varios nombres)."""
    a = strip_html(attribution or "")
    a = re.sub(r"^\(c\)\s*|^©\s*", "", a, flags=re.I)
    a = re.split(
        r",\s*(?:some rights reserved|no rights reserved|all rights reserved)",
        a,
        flags=re.I,
    )[0]
    a = re.sub(r"\s*\(CC[^)]*\)\s*$", "", a, flags=re.I)
    a = re.sub(r"\s*,\s*uploaded by\s+.*$", "", a, flags=re.I)
    return clean_author(a)


def parse_inat_author(attribution: str) -> str:
    """iNaturalist añade la licencia tras la primera coma, a veces traducida."""
    a = strip_html(attribution or "")
    a = re.sub(r"^\(c\)\s*|^©\s*", "", a, flags=re.I)
    a = a.split(",")[0]
    return clean_author(a)


def license_label(code: str, fallback: str = "") -> str:
    c = (code or "").lower()
    if c == "cc0":
        return "CC0"
    if c == "cc-by":
        return "CC BY"
    if c == "cc-by-sa":
        return "CC BY-SA"
    return strip_html(fallback) or (code or "Licencia libre")


def api_get(path: str, params: dict, retries: int = 6) -> dict:
    """GET a iNaturalist con límite de ~80 req/min y reintentos."""
    wait = 0.75 - (time.time() - _last_request[0])
    if wait > 0:
        time.sleep(wait)
    for attempt in range(retries):
        try:
            r = session.get(INAT + path, params=params, timeout=45)
        except requests.RequestException as exc:
            print(f"  ! red {path}: {exc}", file=sys.stderr)
            time.sleep(2 * (attempt + 1))
            continue
        _last_request[0] = time.time()
        if r.status_code == 200:
            return r.json()
        if r.status_code in (429, 503):
            retry = r.headers.get("Retry-After")
            delay = int(retry) if retry and retry.isdigit() else 8 * (attempt + 1)
            print(f"  ! iNaturalist {r.status_code}; esperando {delay}s", file=sys.stderr)
            time.sleep(delay)
            continue
        print(f"  ! iNaturalist {r.status_code} en {path}", file=sys.stderr)
        time.sleep(2 * (attempt + 1))
    return {}


def norm_taxon(s: str) -> str:
    return re.sub(r"[^a-z ]+", "", (s or "").lower().replace("×", "")).strip()


def pick_taxon(query: str) -> dict | None:
    data = api_get("/taxa", {"q": query, "per_page": 10})
    results = data.get("results", [])
    if not results:
        return None
    qn = norm_taxon(query)
    for t in results:
        if norm_taxon(t.get("name", "")) == qn:
            return t
    genus = qn.split()[0] if qn else ""
    for t in results:
        name = norm_taxon(t.get("name", ""))
        if name.startswith(genus + " ") and t.get("rank") in ("species", "hybrid", "subspecies"):
            return t
    return None


def load_cache() -> dict:
    if CACHE_FILE.exists():
        try:
            return json.loads(CACHE_FILE.read_text(encoding="utf-8"))
        except Exception:
            pass
    return {}


def save_cache(cache: dict) -> None:
    CACHE_FILE.write_text(
        json.dumps(cache, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )


def known_taxa() -> dict[int, list[dict]]:
    if not INAT_WORK.exists():
        return {}
    try:
        data = json.loads(INAT_WORK.read_text(encoding="utf-8"))
    except Exception:
        return {}
    return {x["num"]: x.get("taxa", []) for x in data}


# ------------------------------------------------------------------- iNaturalist
def inat_photo(photo: dict, obs_id: int | None = None, note: str = "") -> dict | None:
    code = (photo.get("license_code") or "").lower()
    if code not in OK_LICENSES:
        return None
    url = photo.get("url")
    if not url:
        return None
    pid = photo.get("id")
    if not pid:
        return None
    return {
        "id": f"inat:{pid}",
        "photo_id": pid,
        "url": url.replace("/square.", "/large."),
        "license": license_label(code),
        "attribution": photo.get("attribution") or "",
        "author": parse_inat_author(photo.get("attribution") or ""),
        "source": "iNaturalist",
        "link": f"https://www.inaturalist.org/photos/{pid}",
        "obs_id": obs_id,
        "note": note,
        "origin": "taxon" if obs_id is None else "obs",
    }


def candidates_for_taxon(taxon: dict, obs_data: dict, note: str = "") -> list[dict]:
    out: list[dict] = []
    seen: set[str] = set()

    for tp in taxon.get("taxon_photos", []) or []:
        cand = inat_photo(tp.get("photo") or {}, None, note)
        if cand and cand["id"] not in seen:
            seen.add(cand["id"])
            out.append(cand)

    default = taxon.get("default_photo")
    if default:
        cand = inat_photo(default, None, note)
        if cand and cand["id"] not in seen:
            seen.add(cand["id"])
            out.insert(0, cand)

    for obs in obs_data.get("results", []) or []:
        obs_id = obs.get("id")
        for photo in obs.get("photos", []) or []:
            cand = inat_photo(photo, obs_id, note)
            if cand and cand["id"] not in seen:
                cand["faves"] = obs.get("faves", 0) or 0
                cand["comments"] = obs.get("comments_count", 0) or 0
                cand["observed_on"] = obs.get("observed_on") or ""
                seen.add(cand["id"])
                out.append(cand)

    return out


def choose(candidates: list[dict], quota: int, multi: bool) -> tuple[list[dict], list[dict]]:
    """Elige fotos variadas: 2 curadas + 1 observación (o 1+1 si hay 2 especies)."""
    curated = [c for c in candidates if c["origin"] == "taxon"]
    obs = [c for c in candidates if c["origin"] == "obs"]
    primary: list[dict] = []
    used: set[str] = set()

    n_cur = min(2 if quota >= 3 else 1, len(curated))
    for c in curated[:n_cur]:
        if c["id"] not in used:
            primary.append(c)
            used.add(c["id"])

    seen_obs: set[int] = set()
    for c in obs:
        if len(primary) >= quota:
            break
        oid = c.get("obs_id")
        if oid in seen_obs:
            continue
        primary.append(c)
        used.add(c["id"])
        seen_obs.add(oid)

    if len(primary) < quota:
        for c in curated[n_cur:] + obs:
            if len(primary) >= quota:
                break
            if c["id"] not in used:
                primary.append(c)
                used.add(c["id"])

    extras = [c for c in candidates if c["id"] not in used]
    return primary, extras


# --------------------------------------------------------------------- Commons
def commons_get(params: dict, retries: int = 6) -> dict:
    params = {**params, "format": "json"}
    headers = {"Accept": "application/json"}
    for attempt in range(retries):
        try:
            r = session.get(COMMONS, params=params, headers=headers, timeout=45)
        except requests.RequestException as exc:
            print(f"  ! Commons red: {exc}", file=sys.stderr)
            time.sleep(2 * (attempt + 1))
            continue
        if r.status_code == 200:
            return r.json()
        retry = r.headers.get("Retry-After")
        delay = int(retry) if retry and retry.isdigit() else 4 * (attempt + 1)
        print(f"  ! Commons {r.status_code}; esperando {delay}s", file=sys.stderr)
        time.sleep(delay)
    return {}


def commons_candidates(sci: str, need: int) -> list[dict]:
    aliases = COMMONS_ALIASES.get(sci, [])
    queries = [sci] + aliases
    genus, species = sci.lower().split()[:2]
    out: list[dict] = []
    seen_titles: set[str] = set()

    for query in queries:
        pages = commons_get(
            {
                "action": "query",
                "generator": "search",
                "gsrsearch": f'"{query}"',
                "gsrnamespace": 6,
                "gsrlimit": 30,
                "prop": "imageinfo",
                "iiprop": "url|size|mime|extmetadata",
                "iiurlwidth": 1200,
            }
        ).get("query", {}).get("pages", {})

        for page in sorted(pages.values(), key=lambda p: p.get("index", 999)):
            title = page.get("title", "")
            if title in seen_titles:
                continue
            ii = (page.get("imageinfo") or [{}])[0]
            md = ii.get("extmetadata", {}) or {}
            lic = strip_html(md.get("LicenseShortName", {}).get("value"))
            desc = strip_html(md.get("ImageDescription", {}).get("value"))
            artist = strip_html(md.get("Artist", {}).get("value"))
            blob = f"{title} {desc}".lower()
            if not LICENSE_RE.match(lic):
                continue
            # En el respaldo preferimos fotografías con licencia CC; las
            # imágenes de dominio público suelen ser láminas botánicas antiguas.
            if "public domain" in lic.lower() or lic.strip().lower() == "pd":
                continue
            if ii.get("mime") not in ("image/jpeg", "image/png", "image/webp"):
                continue
            if max(ii.get("width", 0), ii.get("height", 0)) < 900:
                continue
            if BAD_COMMONS.search(title + " " + desc) or re.search(r"herbari", artist, re.I):
                continue
            # Evita resultados de otra especie (acepta alias, p. ej. Lampayo medicinalis).
            species_hits = [q.lower().split()[1][:6] for q in queries if len(q.split()) > 1]
            if genus not in blob or not any(sp in blob for sp in species_hits):
                continue
            url = ii.get("thumburl") or ii.get("url")
            if not url:
                continue
            seen_titles.add(title)
            out.append(
                {
                    "id": f"commons:{title}",
                    "url": url,
                    "license": lic,
                    "attribution": f"{artist}, {lic}" if artist else lic,
                    "author": parse_author(artist),
                    "source": "Wikimedia Commons",
                    "link": ii.get("descriptionurl") or "",
                    "obs_id": None,
                    "note": sci,
                    "origin": "commons",
                    "width": ii.get("width", 0),
                    "height": ii.get("height", 0),
                }
            )
            if len(out) >= max(need + 2, 4):
                break
        if len(out) >= need:
            break
        time.sleep(1.2)

    # Prioriza fotos grandes, pero intercala autores para no repetir la misma planta.
    out.sort(key=lambda c: (-min(c.get("width", 0), c.get("height", 0)), -max(c.get("width", 0), c.get("height", 0))))
    diverse: list[dict] = []
    seen_authors: set[str] = set()
    for c in out:
        if c["author"] not in seen_authors:
            diverse.append(c)
            seen_authors.add(c["author"])
    diverse.extend(c for c in out if c not in diverse)
    return diverse


# ---------------------------------------------------------------------- images
def download_image(cand: dict) -> tuple[bytes, int, int] | None:
    urls = [cand["url"]]
    if cand["source"] == "iNaturalist":
        base = cand["url"]
        for variant in ("large", "medium", "original"):
            u = re.sub(r"/(?:square|thumb|small|medium|large|original)\.", f"/{variant}.", base)
            if u not in urls:
                urls.append(u)

    content = None
    for url in urls:
        try:
            r = session.get(url, timeout=60)
        except requests.RequestException as exc:
            print(f"  ! descarga {url}: {exc}", file=sys.stderr)
            continue
        if r.status_code == 200 and r.content:
            content = r.content
            break
        if r.status_code not in (403, 404):
            print(f"  ! descarga {url}: HTTP {r.status_code}", file=sys.stderr)
    if not content:
        return None

    try:
        img = Image.open(io.BytesIO(content))
        img.load()
        img = ImageOps.exif_transpose(img)
    except Exception as exc:
        print(f"  ! imagen inválida {cand['id']}: {exc}", file=sys.stderr)
        return None

    w, h = img.size
    if max(w, h) < 700:
        return None
    ratio = w / h if h else 99
    if ratio > 2.8 or ratio < 0.36:
        return None

    if img.mode in ("RGBA", "LA", "P"):
        rgba = img.convert("RGBA")
        bg = Image.new("RGB", rgba.size, (255, 255, 255))
        bg.paste(rgba, mask=rgba.split()[-1])
        img = bg
    else:
        img = img.convert("RGB")

    scale = MAX_EDGE / max(w, h)
    if scale < 1:
        img = img.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.LANCZOS)

    buf = io.BytesIO()
    img.save(buf, "WEBP", quality=WEBP_QUALITY, method=6)
    return buf.getvalue(), img.width, img.height


def process_plant(
    p: dict,
    taxa_known: dict[int, list[dict]],
    cache: dict,
    workers: int,
) -> dict:
    num = p["num"]
    name = p["nombre"]
    if num in QUERIES:
        queries = QUERIES[num]
    elif taxa_known.get(num):
        queries = [t["name"] for t in taxa_known[num]]
    else:
        queries = [clean_sci(p["cientifico"])]

    # Añade la segunda especie de Romaza si corresponde.
    for q in EXTRA_SECOND_SPECIES.get(num, []):
        if q not in queries:
            queries.append(q)

    multi = num in MULTI or len(queries) > 1
    quota_per_taxon = PHOTOS_PER_MULTI_SPECIES if multi else PHOTOS_PER_SPECIES

    print(f"\n[{num:03d}] {name} · {', '.join(queries)}", flush=True)
    plan: list[dict] = []
    seen_photo_ids: set[str] = set()

    for query in queries:
        taxon = None
        known = next(
            (t for t in taxa_known.get(num, []) if norm_taxon(t.get("name", "")) == norm_taxon(query)),
            None,
        )
        if known and known.get("id"):
            key = f"taxon:{known['id']}"
            if key not in cache:
                cache[key] = api_get(f"/taxa/{known['id']}", {})
            taxon = cache.get(key) or None
            if taxon and "results" in taxon:
                taxon = taxon["results"][0] if taxon["results"] else None
        else:
            skey = f"search:{query}"
            if skey not in cache:
                cache[skey] = api_get("/taxa", {"q": query, "per_page": 10})
            data = cache.get(skey) or {}
            results = data.get("results", [])
            qn = norm_taxon(query)
            taxon = next((t for t in results if norm_taxon(t.get("name", "")) == qn), None)
            if taxon is None and results:
                genus = qn.split()[0]
                taxon = next(
                    (t for t in results if norm_taxon(t.get("name", "")).startswith(genus + " ")
                     and t.get("rank") in ("species", "hybrid", "subspecies")),
                    None,
                )

        if not taxon:
            print(f"  ! sin taxón para {query}", file=sys.stderr)
            plan.append(
                {
                    "query": query,
                    "taxon_name": query,
                    "quota": quota_per_taxon,
                    "primary": [],
                    "extras": [],
                    "all": [],
                }
            )
            continue

        tid = taxon["id"]
        tname = taxon.get("name", query)
        tkey = f"taxon:{tid}"
        if tkey not in cache:
            cache[tkey] = api_get(f"/taxa/{tid}", {})
        full = cache.get(tkey) or {}
        if "results" in full:
            full = full["results"][0] if full["results"] else {}
        if not full:
            full = taxon

        okey = f"obs:{tid}"
        if okey not in cache:
            cache[okey] = api_get(
                "/observations",
                {
                    "taxon_id": tid,
                    "quality_grade": "research",
                    "photos": "true",
                    "photo_license": "cc0,cc-by,cc-by-sa",
                    "per_page": 12,
                    "order_by": "votes",
                },
            )
        obs = cache.get(okey) or {}

        cands = candidates_for_taxon(full, obs, "" if not multi else tname)
        cands = [c for c in cands if c["id"] not in seen_photo_ids]
        preferred = PREFERRED_PHOTOS.get(num)
        if preferred:
            by_pid = {c.get("photo_id"): c for c in cands}
            picked = [by_pid[pid] for pid in preferred if pid in by_pid]
            used = {c["id"] for c in picked}
            primary = picked
            extras = [c for c in cands if c["id"] not in used]
        else:
            primary, extras = choose(cands, quota_per_taxon, multi)
        for c in primary + extras:
            seen_photo_ids.add(c["id"])
        plan.append(
            {
                "query": query,
                "taxon_id": tid,
                "taxon_name": tname,
                "quota": quota_per_taxon,
                "primary": primary,
                "extras": extras,
                "all": cands,
            }
        )
        print(
            f"  · {tname}: {len(cands)} candidatas, {len(primary)} elegidas",
            flush=True,
        )

    # Descarga: primero las elegidas, luego extras si alguna falla.
    outputs: list[dict] = []
    used_ids: set[str] = set()
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    for item in plan:
        got = 0
        pool = item["primary"] + item["extras"]
        for cand in pool:
            if got >= item["quota"] or len(outputs) >= MAX_PHOTOS:
                break
            if cand["id"] in used_ids:
                continue
            dest = OUT_DIR / f"{num:03d}_{len(outputs) + 1}.webp"
            result = download_image(cand)
            if not result:
                continue
            blob, w, h = result
            dest.write_bytes(blob)
            used_ids.add(cand["id"])
            outputs.append(
                {
                    "src": f"img/fotos/{dest.name}",
                    "autor": cand["author"],
                    "lic": cand["license"],
                    "fuente": cand["source"],
                    "enlace": cand["link"],
                    **({"nota": cand["note"]} if cand.get("note") and multi else {}),
                    "ancho": w,
                    "alto": h,
                }
            )
            got += 1
            print(
                f"    + {dest.name} · {cand['source']} · {cand['license']} · "
                f"{cand['author'][:38]} · {len(blob) // 1024} KB",
                flush=True,
            )

        if got < item["quota"]:
            # Respaldo en Commons si iNaturalist no alcanzó.
            missing = item["quota"] - got
            print(f"  · respaldo Commons para {item['query']} ({missing})", flush=True)
            for cand in commons_candidates(item["query"], missing):
                if got >= item["quota"] or len(outputs) >= MAX_PHOTOS:
                    break
                if cand["id"] in used_ids:
                    continue
                dest = OUT_DIR / f"{num:03d}_{len(outputs) + 1}.webp"
                result = download_image(cand)
                if not result:
                    continue
                blob, w, h = result
                dest.write_bytes(blob)
                used_ids.add(cand["id"])
                outputs.append(
                    {
                        "src": f"img/fotos/{dest.name}",
                        "autor": cand["author"],
                        "lic": cand["license"],
                        "fuente": cand["source"],
                        "enlace": cand["link"],
                        **({"nota": cand["note"]} if cand.get("note") and multi else {}),
                        "ancho": w,
                        "alto": h,
                    }
                )
                got += 1
                print(
                    f"    + {dest.name} · {cand['source']} · {cand['license']} · "
                    f"{cand['author'][:38]} · {len(blob) // 1024} KB",
                    flush=True,
                )

        if got == 0:
            print(f"  ! SIN FOTOS para {item['query']}", file=sys.stderr)

    if len(outputs) < (PHOTOS_PER_MULTI_SPECIES if multi else PHOTOS_PER_SPECIES):
        print(f"  ! solo {len(outputs)} fotos para {name}", file=sys.stderr)

    total = sum((OUT_DIR / Path(f["src"]).name).stat().st_size for f in outputs)
    return {
        "num": num,
        "nombre": name,
        "queries": queries,
        "fotos": outputs,
        "bytes": total,
    }


# ------------------------------------------------------------------------ main
def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--only", help="números separados por coma, p. ej. 11,42")
    ap.add_argument("--no-write", action="store_true", help="no modificar data/plantas.*")
    ap.add_argument("--refresh", action="store_true", help="ignorar la caché de API")
    ap.add_argument("--workers", type=int, default=6, help="descargas simultáneas (solo informativo)")
    args = ap.parse_args()

    data = json.loads(DATA_JSON.read_text(encoding="utf-8"))
    plants = data["plantas"]
    by_num = {p["num"]: p for p in plants}
    only = None
    if args.only:
        only = {int(x) for x in args.only.split(",") if x.strip()}

    if args.refresh and CACHE_FILE.exists():
        CACHE_FILE.unlink()
    cache = load_cache()
    taxa = known_taxa()

    if not args.no_write:
        OUT_DIR.mkdir(parents=True, exist_ok=True)

    reports = []
    for p in plants:
        if only and p["num"] not in only:
            continue
        report = process_plant(p, taxa, cache, args.workers)
        reports.append(report)
        save_cache(cache)
        if report["fotos"]:
            by_num[p["num"]]["fotos"] = report["fotos"]
            by_num[p["num"]]["imagen"] = report["fotos"][0]["src"]
        if not args.no_write:
            # Guarda tras cada planta para no perder el trabajo si se corta.
            write_data(data)

    if not args.no_write:
        write_data(data)

    REPORT_FILE.write_text(
        json.dumps(reports, ensure_ascii=False, indent=1), encoding="utf-8"
    )

    total_photos = sum(len(r["fotos"]) for r in reports)
    total_bytes = sum(r["bytes"] for r in reports)
    print("\n" + "=" * 70)
    print(f"Plantas procesadas: {len(reports)}")
    print(f"Fotos: {total_photos} · {total_bytes / 1024 / 1024:.1f} MB")
    missing = [r for r in reports if len(r["fotos"]) < 3]
    if missing:
        print("Fichas con menos de 3 fotos:")
        for r in missing:
            print(f"  {r['num']:03d} {r['nombre']}: {len(r['fotos'])}")
    return 0


def write_data(data: dict) -> None:
    data.setdefault("meta", {})
    data["meta"]["creditos_fotos"] = (
        "Fotografías: iNaturalist y Wikimedia Commons, con licencias CC0, CC BY o CC BY-SA. "
        "El autor y la licencia de cada imagen se muestran en su ficha."
    )
    # Reordena portadas de forma idempotente usando el enlace de cada foto.
    for p in data["plantas"]:
        order = REORDER_LINKS.get(p["num"])
        if order and p.get("fotos"):
            rank = {link: i for i, link in enumerate(order)}
            p["fotos"].sort(key=lambda f: rank.get(f.get("enlace", ""), len(rank)))
            p["imagen"] = p["fotos"][0]["src"]
    data["meta"]["total_fotos"] = sum(len(p.get("fotos", [])) for p in data["plantas"])
    DATA_JSON.write_text(
        json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
    )
    DATA_JS.write_text(
        "window.PLANTAS_DATA = "
        + json.dumps(data, ensure_ascii=False, separators=(",", ":"))
        + ";\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    raise SystemExit(main())

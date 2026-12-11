import json, re, time, html
import requests

H = {"User-Agent": "103Hierbas/1.0 (offline app)"}
BASE = "https://api.inaturalist.org/v1"
OK = {"cc0", "cc-by", "cc-by-sa"}

# Consultas corregidas / sinónimos aceptados por iNaturalist
FIX = {
    1: "Betula pendula", 5: "Cynara scolymus", 7: ["Pimpinella anisum", "Illicium verum"],
    11: "Haplopappus baylahuen", 18: "Centaurium cachanlahuen", 25: "Durvillaea antarctica",
    27: "Grimolobium glandulosum", 29: "Juniperus communis", 30: "Tropaeolum majus",
    32: "Frangula alnus", 46: "Azorella ruizii", 49: "Matricaria chamomilla",
    53: "Mentha piperita", 59: "Solanum crispum", 63: "Dysphania chilensis",
    66: "Bauhinia forficata", 80: "Aloysia deserticola", 82: "Salvia rosmarinus",
    96: "Petasites pyrenaicus", 100: "Geum chiloense",
}


def clean_sci(s):
    s = re.split(r"\s+/\s+|\s+-\s+|\s+\(\s*incluyendo", s, flags=re.I)[0]
    m = re.search(r"\b([A-Z][a-z]{2,}\s+[a-z][a-z-]{2,})\b", s)
    return m.group(1) if m else s.strip()


def strip_html(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()


def get(path, **params):
    for attempt in range(4):
        r = requests.get(BASE + path, params=params, headers=H, timeout=30)
        if r.status_code == 200:
            return r.json()
        time.sleep(3 * (attempt + 1))
    print("ERR", path, params, r.status_code, r.text[:100])
    return {}


def pick_taxon(q):
    d = get("/taxa", q=q, per_page=10)
    ts = d.get("results", [])
    if not ts:
        return None
    qn = q.lower().replace(" x ", " ").replace("×", "")
    for t in ts:
        n = t["name"].lower().replace(" × ", " ").replace("×", "").replace("  ", " ")
        if n == qn:
            return t
    genus = q.split()[0].lower()
    for t in ts:
        if t["name"].lower().startswith(genus + " ") and t.get("rank") in ("species", "hybrid", "subspecies"):
            return t
    return None


def photos_of(taxon, need=3):
    out = []
    for tp in taxon.get("taxon_photos", []):
        ph = tp.get("photo", {})
        lic = (ph.get("license_code") or "").lower()
        if lic in OK and ph.get("url"):
            out.append({"id": ph.get("id"), "license": lic, "attribution": ph.get("attribution"),
                        "url": ph["url"].replace("square", "large")})
    if len(out) < need:
        d = get("/observations", taxon_id=taxon["id"], quality_grade="research",
                photos="true", photo_license="cc0,cc-by,cc-by-sa",
                per_page=12, order_by="votes")
        for obs in d.get("results", []):
            for ph in obs.get("photos", []):
                lic = (ph.get("license_code") or "").lower()
                if lic in OK and ph.get("url"):
                    out.append({"id": ph.get("id"), "license": lic,
                                "attribution": ph.get("attribution"),
                                "url": ph["url"].replace("square", "large")})
    seen, uniq = set(), []
    for ph in out:
        if ph["id"] in seen:
            continue
        seen.add(ph["id"])
        uniq.append(ph)
    return uniq


plants = json.load(open("data/plantas.json", encoding="utf-8"))["plantas"]
report = []
for p in plants:
    qs = FIX.get(p["num"])
    if isinstance(qs, str):
        qs = [qs]
    elif not qs:
        qs = [clean_sci(p["cientifico"])]
    entry = {"num": p["num"], "nombre": p["nombre"], "queries": qs, "taxa": [], "photos": []}
    for q in qs:
        t = pick_taxon(q)
        if not t:
            print(p["num"], p["nombre"], "| SIN TAXON:", q)
            continue
        ph = photos_of(t)
        entry["taxa"].append({"q": q, "id": t["id"], "name": t["name"], "obs": t.get("observations_count")})
        entry["photos"].extend(ph)
        print(p["num"], p["nombre"], "|", q, "=>", t["name"], "|", len(ph))
        time.sleep(1.05)
    # de-duplicar entre subespecies
    seen, uniq = set(), []
    for ph in entry["photos"]:
        if ph["id"] not in seen:
            seen.add(ph["id"])
            uniq.append(ph)
    entry["photos"] = uniq
    report.append(entry)

json.dump(report, open("work_inat.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
low = [r for r in report if len(r["photos"]) < 2]
print("TOTAL con >=2:", len(report) - len(low), "de", len(report))
print("CON <2:", [(r["num"], r["nombre"], r["queries"], len(r["photos"])) for r in low])

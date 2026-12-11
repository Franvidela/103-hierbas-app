import json, re, time, html
import requests

H = {"User-Agent": "103Hierbas/1.0 (offline personal app; contact: local)"}
API = "https://commons.wikimedia.org/w/api.php"
OK_LIC = re.compile(r"^(public domain|pd|cc0|cc by(?!-nc|-nd)|cc-by(?!-nc|-nd))", re.I)


def clean_name(s):
    s = re.split(r"\s+/\s+|\s+-\s+|\s+\(\s*incluyendo", s, flags=re.I)[0]
    m = re.search(r"\b([A-Z][a-z]{2,}\s+[a-z][a-z-]{2,})\b", s)
    return m.group(1) if m else s.strip()


def strip_html(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()


plants = json.load(open("data/plantas.json", encoding="utf-8"))["plantas"]
report = []
for p in plants:
    sci = clean_name(p["cientifico"])
    params = {
        "action": "query", "generator": "search",
        "gsrsearch": f'"{sci}"', "gsrnamespace": 6, "gsrlimit": 20,
        "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata",
        "iiurlwidth": 900, "format": "json",
    }
    try:
        r = requests.get(API, params=params, headers=H, timeout=30)
        pages = r.json().get("query", {}).get("pages", {})
    except Exception as e:
        print("ERR", p["num"], sci, e)
        pages = {}
    files = []
    for page in pages.values():
        ii = page.get("imageinfo", [{}])[0]
        md = ii.get("extmetadata", {})
        lic = strip_html(md.get("LicenseShortName", {}).get("value"))
        title = page["title"]
        desc = strip_html(md.get("ImageDescription", {}).get("value"))
        blob = (title + " " + desc).lower()
        genus, species = sci.lower().split()
        if genus not in blob or species[:6] not in blob:
            continue
        if ii.get("mime") not in ("image/jpeg", "image/png", "image/webp"):
            continue
        if max(ii.get("width", 0), ii.get("height", 0)) < 900:
            continue
        if not OK_LIC.match(lic):
            continue
        files.append({
            "title": title, "w": ii.get("width"), "h": ii.get("height"),
            "license": lic, "artist": strip_html(md.get("Artist", {}).get("value")),
            "url": ii.get("thumburl") or ii.get("url"),
        })
    report.append({"num": p["num"], "nombre": p["nombre"], "sci": sci,
                   "usables": len(files), "files": files[:5]})
    print(p["num"], p["nombre"], "|", sci, "|", len(files))
    time.sleep(0.15)

json.dump(report, open("work_commons.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
low = [r for r in report if r["usables"] < 2]
print("TOTAL con >=2:", len(report) - len(low), "de", len(report))
print("CON <2:", [(r["num"], r["nombre"], r["sci"], r["usables"]) for r in low])

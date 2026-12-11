import json, re, time, html, requests, sys

H = {"User-Agent": "103Hierbas/1.0 (offline personal app; https://github.com/local/103-hierbas)"}
API = "https://commons.wikimedia.org/w/api.php"
OK_LIC = re.compile(r"^(public domain|pd|cc0|cc by(?!-nc|-nd)|cc-by(?!-nc|-nd))", re.I)

def strip_html(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()

def search(sci, limit=30):
    params = {
        "action": "query", "generator": "search", "gsrsearch": f'"{sci}"',
        "gsrnamespace": 6, "gsrlimit": limit, "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata", "iiurlwidth": 1000, "format": "json",
    }
    for attempt in range(6):
        try:
            r = requests.get(API, params=params, headers=H, timeout=40)
            if r.status_code == 200:
                return r.json().get("query", {}).get("pages", {})
            print("HTTP", r.status_code, r.headers.get("Retry-After"), r.text[:120])
        except Exception as e:
            print("ERR", e)
        time.sleep(3 * (attempt + 1))
    return {}

for sci in ["Pimpinella anisum", "Illicium verum", "Rosa moschata", "Lampayo officinalis", "Synammia feuillei"]:
    pages = search(sci)
    good = []
    for page in pages.values():
        ii = page.get("imageinfo", [{}])[0]
        md = ii.get("extmetadata", {})
        lic = strip_html(md.get("LicenseShortName", {}).get("value"))
        title = page["title"]
        desc = strip_html(md.get("ImageDescription", {}).get("value"))
        blob = (title + " " + desc).lower()
        genus, species = sci.lower().split()[:2]
        if genus not in blob or species[:6] not in blob:
            continue
        if ii.get("mime") not in ("image/jpeg", "image/png", "image/webp"):
            continue
        if max(ii.get("width", 0), ii.get("height", 0)) < 900:
            continue
        if not OK_LIC.match(lic):
            continue
        good.append((title, ii.get("width"), ii.get("height"), lic, strip_html(md.get("Artist", {}).get("value")), ii.get("thumburl") or ii.get("url")))
    print("\n==", sci, len(good), "de", len(pages))
    for g in good[:8]:
        print(" ", g[0], g[1:4], "|", g[4][:60])
    time.sleep(1.5)

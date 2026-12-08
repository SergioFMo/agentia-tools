#!/usr/bin/env python3
"""
Extrae los logos REALES (iconos pequenos) de las fichas de Futurepedia.
El HTML incluye:
  - https://cdn.futurepedia.io/<hash>-48x48.png   <- logo/icono real
  - https://cdn.futurepedia.io/<hash>-<W>x<H>.webp <- banner
Se prioriza siempre el de menor resolucion y formato PNG.
"""
import json
import re
import sys
import urllib.parse
import urllib.request

UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")
SOCIAL = ("twitter.com", "x.com", "facebook.com", "linkedin.com",
          "youtube.com", "instagram.com", "futurepedia.io", "google.com",
          "apple.com", "microsoft.com", "youtu.be", "tiktok.com")


def fetch(url, timeout=25):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.read(900000).decode("utf-8", "ignore")
    except Exception:
        return None


def extract(slug):
    html = fetch(f"https://www.futurepedia.io/tool/{urllib.parse.quote(slug)}")
    if not html:
        return None
    imgs = set(re.findall(r'https?://[^\"\'\\\s]{10,160}\.(?:png|jpg|jpeg|webp|svg)', html))
    cdn = [u for u in imgs if "futurepedia.io" in u and "futurepedia-dark" not in u]
    # priorizar los pequenos (iconos)
    def size(u):
        m = re.search(r'-(\d+)x(\d+)\.', u)
        if m:
            return int(m.group(1)) * int(m.group(2))
        return 10 ** 9
    cdn.sort(key=size)
    ext = []
    seen = set()
    for m in re.finditer(r'href="(https?://[^"]+)"', html):
        u = m.group(1)
        if any(s in u for s in SOCIAL):
            continue
        u = u.split("?")[0]
        if u not in seen:
            seen.add(u)
            ext.append(u)
    return {"logos": cdn, "externos": ext[:6]}


def main():
    res = json.load(open("/tmp/logos_resultados.json"))
    fail = [r for r in res if not r.get("ok")]
    slugs = sys.argv[1:] or [r["slug"] for r in fail]
    out = {}
    for i, slug in enumerate(slugs, 1):
        d = extract(slug)
        if d:
            out[slug] = d
            best = d["logos"][0] if d["logos"] else "-"
            print(f"[{i}/{len(slugs)}] {slug:24} {len(d['logos'])} imgs  best={best[-60:]}", flush=True)
        else:
            print(f"[{i}/{len(slugs)}] {slug:24} SIN PAGINA", flush=True)
        json.dump(out, open("/tmp/fp_finds.json", "w"), indent=1)


if __name__ == "__main__":
    main()

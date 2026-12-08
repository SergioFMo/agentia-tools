#!/usr/bin/env python3
"""
Reemplaza los logos 'futurepedia' (que eran banners 1200x630) por los iconos
reales de cdn.futurepedia.io, y los normaliza a 512x512.
"""
import importlib.util
import json
import os

spec = importlib.util.spec_from_file_location("lp", "/tmp/logos_pipeline.py")
lp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(lp)

# 1) extraer para los que.USAMOS kind=futurepedia
res = json.load(open("/tmp/logos_resultados.json"))
targets = [r["slug"] for r in res if r.get("kind") == "futurepedia"]
print("a corregir:", len(targets))

# 2) extraer iconos reales
import re
import urllib.parse
import urllib.request
UA = lp.UA


def fetch(url, timeout=25):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.read(900000).decode("utf-8", "ignore")
    except Exception:
        return None


icons = {}
for slug in targets:
    html = fetch(f"https://www.futurepedia.io/tool/{urllib.parse.quote(slug)}")
    if not html:
        print(f"  -- {slug}: sin html")
        continue
    imgs = set(re.findall(r'https?://[^\"\'\\\s]{10,160}\.(?:png|jpg|jpeg|webp|svg)', html))
    cdn = [u for u in imgs if "futurepedia.io" in u and "futurepedia-dark" not in u]

    def size(u):
        m = re.search(r'-(\d+)x(\d+)\.', u)
        return int(m.group(1)) * int(m.group(2)) if m else 10 ** 9
    cdn.sort(key=size)
    icons[slug] = cdn
    print(f"  {slug:24} mejor={cdn[0][-58:] if cdn else '-'}", flush=True)

# 3) descargar el que sea square o el mas pequeno, normalizar
print("\ndescargando iconos reales...")
okc = 0
for r in res:
    slug = r["slug"]
    if r.get("kind") != "futurepedia":
        continue
    cands = icons.get(slug, [])
    if not cands:
        continue
    got = None
    for u in cands[:3]:
        data, ct, _ = lp.fetch(u, referer="https://www.futurepedia.io/")
        if not data or len(data) < 300:
            continue
        p, info, md5 = lp.normalize(data, slug)
        if p:
            got = (p, info, md5, u)
            break
    if got:
        p, info, md5, u = got
        r.update(file=p, info=info, md5=md5, source=u, kind="futurepedia-icon")
        okc += 1
        print(f"  OK {slug:24} {info}", flush=True)
    else:
        r["kind"] = "futurepedia-banner"
        print(f"  -- {slug:24} sin icono, se queda el banner", flush=True)

json.dump(res, open("/tmp/logos_resultados.json", "w"), indent=1)
print(f"\ncorregidos con icono real: {okc}/{len(targets)}")

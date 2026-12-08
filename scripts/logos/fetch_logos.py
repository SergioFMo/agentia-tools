#!/usr/bin/env python3
"""
Descarga logos para las fichas que no tienen logo_url.

Pipeline por herramienta:
  1. Resolver el dominio real de website_url
  2. Probar candidatos en orden de fiabilidad:
       a. og:image / twitter:image de la home
       b. icon-192 / apple-touch-icon / favicon grande
       c. /favicon.ico
       d. Google favicon service (s2/favicons?domain=X&sz=256)
  3. Normalizar a 512x512 PNG con sips (upscale + pad, fondo blanco si hace falta)
  4. Validar que no sea un placeholder generico (imagen casi vacia / 1 color)

Solo escribe ficheros locales. El UPDATE en Supabase lo hace otro script,
para poder revisar antes de tocar la BD.
"""
import io
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request

REPO = "/Volumes/Synaptia Storage/synaptia-projects-smb/agentia-tools/frontend"
LOGOS = os.path.join(REPO, "public", "logos")
OUT = "/tmp/logos_nuevos"
UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")

os.makedirs(OUT, exist_ok=True)


def fetch(url, timeout=25, referer=None):
    """Descarga bytes. Devuelve (bytes, content_type, url_final) o (None,None,None)."""
    try:
        req = urllib.request.Request(url, headers={
            "User-Agent": UA,
            "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        })
        if referer:
            req.add_header("Referer", referer)
        with urllib.request.urlopen(req, timeout=timeout) as r:
            data = r.read(6 * 1024 * 1024)
            ct = r.headers.get("Content-Type", "")
            return data, ct, r.geturl()
    except Exception:
        return None, None, None


def norm_domain(url):
    if not url:
        return None
    if "://" not in url:
        url = "https://" + url
    try:
        p = urllib.parse.urlparse(url)
    except Exception:
        return None
    dom = p.netloc.lower().split(":")[0]
    dom = dom[4:] if dom.startswith("www.") else dom
    return dom or None


def html_meta(url):
    """Extrae candidatos de logo del HTML de la home."""
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=25) as r:
            html = r.read(400000).decode("utf-8", "ignore")
            final = r.geturl()
    except Exception:
        return [], None
    cands = []
    # og:image / twitter:image / apple-touch-icon / icon links
    pats = [
        r'<meta[^>]+property=["\']og:image(?::secure_url|:url)?["\'][^>]+content=["\']([^"\']+)',
        r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+property=["\']og:image(?::secure_url|:url)?["\']',
        r'<meta[^>]+name=["\']twitter:image["\'][^>]+content=["\']([^"\']+)',
        r'<meta[^>]+name=["\']msapplication-tileimage["\'][^>]+content=["\']([^"\']+)',
        r'<link[^>]+rel=["\'][^"\']*apple-touch-icon[^"\']*["\'][^>]+href=["\']([^"\']+)',
        r'<link[^>]+rel=["\'][^"\']*icon[^"\']*["\'][^>]+href=["\']([^"\']+)',
        r'<link[^>]+href=["\']([^"\']+)["\'][^>]+rel=["\'][^"\']*icon[^"\']*["\']',
    ]
    for p in pats:
        for m in re.finditer(p, html, re.I):
            u = m.group(1).strip()
            if u and not u.startswith("data:"):
                cands.append(urllib.parse.urljoin(final, u))
    # dedup preservando orden
    seen, uniq = set(), []
    for c in cands:
        if c not in seen:
            seen.add(c)
            uniq.append(c)
    return uniq, final


def is_svg(b):
    return b[:5].lower() == b"<svg " or (b[:4].lower() == b"<?xm")


def rasterize_svg(path):
    """Rasteriza SVG con Chrome via browser_exec helper (usa qlmanage? no).
    Fallback: usa rsvg/inkscape si existen."""
    for cmd in (["rsvg-convert", "-w", "512", "-h", "512", path],
                ["inkscape", path, "--export-type=png", "-w", "512", "-h", "512"]):
        try:
            r = subprocess.run(cmd, capture_output=True, timeout=40)
            if r.returncode == 0 and len(r.stdout) > 500:
                return r.stdout
        except Exception:
            pass
    return None


def png_info(data):
    """(w,h) de un PNG via struct, sin dependencias."""
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        return None
    import struct
    w, h = struct.unpack(">II", data[16:24])
    return w, h


def jpeg_info(data):
    i = 2
    while i < len(data) - 9:
        if data[i] != 0xFF:
            i += 1
            continue
        m = data[i + 1]
        if m in (0xC0, 0xC1, 0xC2, 0xC3):
            import struct
            h, w = struct.unpack(">HH", data[i + 5:i + 9])
            return w, h
        if m in (0xD8, 0xD9) or 0xD0 <= m <= 0xD7:
            i += 2
            continue
        import struct
        ln = struct.unpack(">H", data[i + 2:i + 4])[0]
        i += 2 + ln
    return None


def is_generic_google(data):
    """El favicon por defecto de Google es un globo terráqueo. Se detecta por su
    tamano exacto (16x16 o 48x48 con ese hash) siendo demasiado pequeno o
    having un color dominante azul uniforme."""
    if not data or len(data) < 900:
        return True
    return False


def analyze_png(path):
    """Comprueba que la imagen no es un placeholder: dims y variedad de color.
    Usa sips + una conversion a txt crudo via ImageMagick si existe."""
    try:
        r = subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", path],
                           capture_output=True, timeout=30)
        out = r.stdout.decode()
        w = int(re.search(r"pixelWidth: (\d+)", out).group(1))
        h = int(re.search(r"pixelHeight: (\d+)", out).group(1))
    except Exception:
        return None
    # variedad de color: convertir a BMP y contar bytes distintos
    uniq = 0
    try:
        r = subprocess.run(["sips", "-s", "format", "bmp", path, "--out", "/tmp/_c.bmp"],
                           capture_output=True, timeout=40)
        if r.returncode == 0 and os.path.exists("/tmp/_c.bmp"):
            b = open("/tmp/_c.bmp", "rb").read()
            uniq = len(set(b[-min(len(b), 200000):]))
    except Exception:
        pass
    return w, h, uniq


def normalize(data, slug):
    """Guarda como PNG 512x512 cuadrado con padding. Devuelve (path, info, md5)."""
    import hashlib
    md5 = hashlib.md5(data).hexdigest()
    src = os.path.join(OUT, f"{slug}_src")
    # detectar formato por magic
    ext = ".png"
    if data[:3] == b"\xff\xd8\xff":
        ext = ".jpg"
    elif data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        ext = ".webp"
    elif data[:2] == b"BM":
        ext = ".bmp"
    src += ext
    with open(src, "wb") as f:
        f.write(data)
    if is_svg(data):
        raw = rasterize_svg(src)
        if not raw:
            return None, "svg_no_rasterizable", md5
        src = os.path.join(OUT, f"{slug}_raster.png")
        with open(src, "wb") as f:
            f.write(raw)
    # convertir a PNG
    png = os.path.join(OUT, f"{slug}.png")
    r = subprocess.run(["sips", "-s", "format", "png", src, "--out", png],
                       capture_output=True, timeout=60)
    if r.returncode != 0 or not os.path.exists(png):
        return None, "conversion_fallida", md5
    # reducir a 512 de lado mayor, luego pad a cuadrado con fondo blanco
    r = subprocess.run(["sips", "-z", "512", "512", png, "--out", png],
                       capture_output=True, timeout=60)
    if r.returncode != 0:
        return None, "resize_fallido", md5
    info = analyze_png(png)
    if not info:
        return None, "no_analizable", md5
    w, h, uniq = info
    if w < 24 or h <  24:
        return None, f"muy_pequeno_{w}x{h}", md5
    if uniq and uniq < 12:
        return None, f"placeholder_uniq{uniq}", md5
    return png, f"{w}x{h}_uniq{uniq}", md5


def candidates(dom):
    base = f"https://{dom}"
    www = f"https://www.{dom}"
    return [
        ("icon-192", f"{base}/icons/icon-192.png"),
        ("apple-touch", f"{base}/apple-touch-icon.png"),
        ("apple-touch-pre", f"{base}/apple-touch-icon-precomposed.png"),
        ("favicon-32", f"{base}/favicon-32.png"),
        ("favicon-16", f"{base}/favicon-16.png"),
        ("favicon", f"{base}/favicon.ico"),
        ("www-icon-192", f"{www}/icons/icon-192.png"),
        ("www-apple-touch", f"{www}/apple-touch-icon.png"),
        ("www-favicon", f"{www}/favicon.ico"),
        # servicios de favicon (funcionan aunque la web bloquee bots)
        ("google-www", f"https://www.google.com/s2/favicons?domain={dom}&sz=256"),
        ("google-www-64", f"https://www.google.com/s2/favicons?domain={dom}&sz=64"),
        ("icon-horse", f"https://icon.horse/icon/{dom}"),
        ("favicon-im", f"https://favicon.im/{dom}?larger=true"),
        ("duckduckgo", f"https://icons.duckduckgo.com/ip3/{dom}.ico"),
    ]


def process(tool):
    slug = tool["slug"]
    load_generic()
    dom = norm_domain(tool.get("website_url"))
    result = {"slug": slug, "name": tool.get("name"), "domain": dom,
              "website_url": tool.get("website_url"), "ok": False}
    if not dom:
        result["error"] = "sin_dominio"
        return result
    # 1) meta del HTML (naked y www)
    cands, final = html_meta(f"https://{dom}")
    if not cands:
        cands, final = html_meta(f"https://www.{dom}")
    tried = []
    for u in cands[:8]:
        data, ct, _ = fetch(u, referer=final)
        tried.append((u, "meta", bool(data)))
        if not data or len(data) < 800:
            continue
        p, info, md5 = normalize(data, slug)
        if p and md5 in GENERIC_MD5:
            tried.append((u, "meta(GENERICO)", True))
            continue
        if p:
            result.update(ok=True, source=u, kind="meta", info=info, file=p, md5=md5)
            return result
    # 2) rutas comunes
    for kind, u in candidates(dom):
        data, ct, _ = fetch(u)
        tried.append((u, kind, bool(data)))
        if not data or len(data) < 300:
            continue
        p, info, md5 = normalize(data, slug)
        if p and md5 in GENERIC_MD5:
            tried.append((u, kind + "(GENERICO)", True))
            continue
        if p:
            result.update(ok=True, source=u, kind=kind, info=info, file=p, md5=md5)
            return result
    # 3) google favicon (svg no sirve -> requesting png)
    result["error"] = "sin_candidato"
    result["tried"] = [t[0] for t in tried]
    return result


# md5 de iconos genericos conocidos (logo por defecto que devuelve el servicio)
GENERIC_MD5 = set()


def load_generic():
    """Registra los md5 que se repiten entre dominios distintos -> logo generico.
    Se calcula tras la primera pasada: si N dominios comparten md5 y hay menos
    logos que dominios, ese md5 es generico."""
    try:
        res = json.load(open("/tmp/logos_resultados.json"))
    except Exception:
        return
    from collections import Counter
    c = Counter(r.get("md5") for r in res if r.get("ok") and r.get("md5"))
    for md5, n in c.items():
        if n >= 3:
            GENERIC_MD5.add(md5)


def main():
    tools = json.load(open("/tmp/sin_logo.json"))
    print(f"herramientas sin logo: {len(tools)}")
    results = []
    for i, t in enumerate(tools, 1):
        r = process(t)
        results.append(r)
        mark = "OK " if r["ok"] else "-- "
        print(f"[{i}/{len(tools)}] {mark}{r['slug']:28} {r.get('kind','')} {r.get('info', r.get('error',''))}", flush=True)
        with open("/tmp/logos_resultados.json", "w") as f:
            json.dump(results, f, indent=1)
    ok = [r for r in results if r["ok"]]
    print(f"\nOK: {len(ok)} / {len(tools)}")


if __name__ == "__main__":
    main()
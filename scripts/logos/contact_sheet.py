#!/usr/bin/env python3
"""Genera un contact sheet HTML de los logos para revision visual."""
import json
import os

OUT = "/tmp/logos_nuevos"
res = json.load(open("/tmp/logos_resultados.json"))
ok = [r for r in res if r.get("ok")]
html = ["<html><head><meta charset=utf-8>",
        "<style>body{background:#111;color:#eee;font-family:system-ui;padding:20px}"
        ".g{display:grid;grid-template-columns:repeat(8,1fr);gap:14px}"
        ".c{background:#1c1c1c;padding:8px;border-radius:8px;text-align:center}"
        "img{width:80px;height:80px;object-fit:contain;background:#fff;border-radius:6px}"
        ".n{font-size:10px;margin-top:6px;word-break:break-all}"
        ".k{font-size:9px;color:#7ad}</style></head><body>",
        f"<h2>{len(ok)} logos descargados</h2><div class='g'>"]
for r in ok:
    f = os.path.basename(r["file"])
    html.append(f"<div class='c'><img src='file://{r['file']}'>"
                f"<div class='n'>{r['slug']}</div>"
                f"<div class='k'>{r.get('kind','')}</div></div>")
html.append("</div></body></html>")
open("/tmp/contact_sheet.html", "w").write("\n".join(html))
print("contact sheet: /tmp/contact_sheet.html con", len(ok), "logos")

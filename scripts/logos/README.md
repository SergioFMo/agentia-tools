#!/usr/bin/env python3
"""
Auditoria y completado de logos de Agentia Tools.

Estado actual: 1936/1936 fichas con logo.

Este script:
  1. Audita el catalogo (con logo_url nulo, o con fichero local ausente)
  2. Descarga logos de la fuente oficial de cada herramienta
  3. Normaliza a 512x512 PNG
  4. Actualiza logo_url en Supabase

Uso:
  python3 scripts/logos/fetch_logos.py          # pipeline completo
  python3 scripts/logos/contact_sheet.py        # revision visual en HTML

Notas de cada etapa:
  - fetch_logos.py             : cascada de candidatos (meta og:image, icon-192,
                                 apple-touch-icon, favicon.ico, servicios de favicon)
  - extract_futurepedia.py     : extrae las URLs de imagen de la ficha de Futurepedia
  - fetch_futurepedia_icons.py : descarga el icono real de cdn.futurepedia.io
  - contact_sheet.py           : genera /tmp/contact_sheet.html para revision visual

Reglas aplicadas:
  - 512x512 PNG en public/logos/<slug>.png
  - logo_url en Supabase = "/logos/<slug>.png"
  - se descartan los iconos genericos (mismo md5 en 3+ dominios distintos)
  - nunca se reutiliza un logo de otra herramienta
"""

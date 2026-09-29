#!/bin/bash
# Agentia Tools — Informe diario de actualización
# Genera .sync-informe-diario.txt con: novedades aplicadas hoy,
# pendientes de traducción, retiradas detectadas y estado del catálogo.
set -uo pipefail
cd "/Volumes/Synaptia Storage/synaptia-projects-smb/agentia-tools/frontend"
OUT=".sync-informe-diario.txt"
{
  echo "═══════════════════════════════════════════════"
  echo " AGENTIA TOOLS — INFORME DIARIO: $(date '+%Y-%m-%d %H:%M')"
  echo "═══════════════════════════════════════════════"
  echo ""
  echo "── Herramientas actualizadas hoy ──"
  node scripts/sync-tools.cjs --informe --days 1 2>&1 | grep -v "^$" || echo "(sin novedades)"
  echo ""
  echo "── Estado del catálogo ──"
  node -e "
const fs = require('fs');
const env = {};
fs.readFileSync('.env.local','utf8').split('\n').forEach(l => { const m = l.match(/^([A-Z_]+)=(.*)\$/); if (m) env[m[1]] = m[2]; });
fetch(env.NEXT_PUBLIC_SUPABASE_URL + '/rest/v1/tools?select=slug&limit=1', {headers:{apikey:env.SUPABASE_SERVICE_ROLE_KEY, Authorization:'Bearer '+env.SUPABASE_SERVICE_ROLE_KEY, Prefer:'count=exact'}}).then(async r => {
  const cr = r.headers.get('content-range') || '?';
  console.log('Total en BD: ' + cr.split('/')[1]);
}).catch(e => console.log('BD NO ACCESSIBLE: ' + e.message));
" 2>/dev/null
  echo ""
  echo "── Pendientes de traducción ES ──"
  node -e "
const fs = require('fs');
const env = {};
fs.readFileSync('.env.local','utf8').split('\n').forEach(l => { const m = l.match(/^([A-Z_]+)=(.*)\$/); if (m) env[m[1]] = m[2]; });
(async () => {
  let pend = 0, offset = 0, sinTag = 0; const pendSlugs = [];
  while (true) {
    const r = await fetch(env.NEXT_PUBLIC_SUPABASE_URL + '/rest/v1/tools?select=slug,tagline,tagline_es,description,description_es&order=id&limit=1000&offset=' + offset, {headers:{apikey:env.SUPABASE_SERVICE_ROLE_KEY, Authorization:'Bearer '+env.SUPABASE_SERVICE_ROLE_KEY}});
    const rows = await r.json();
    if (!Array.isArray(rows) || !rows.length) break;
    // Pendiente = campo _es vacío o description_es copia exacta del EN (sin traducir).
    // No usar presencia de acentos: el español válido puede no llevar tildes (falsos positivos).
    for (const t of rows) {
      // Pendiente = hay contenido EN pero el _es falta o es copia del EN (traducible por el pipeline).
      const taglEN = (t.tagline || '').trim(), taglES = (t.tagline_es || '').trim();
      const descEN = (t.description || '').trim(), descES = (t.description_es || '').trim();
      const pendiente = (taglEN && !taglES) || (descEN && !descES) || (descEN && descES === descEN);
      if (pendiente && pendSlugs.length < 10) pendSlugs.push(t.slug);
      if (pendiente) pend++;
      if (!taglEN && !taglES) sinTag++; // dato de origen ausente, no es traducción pendiente
    }
    if (rows.length < 1000) break;
    offset += 1000;
  }
  console.log(pend === 0 ? '✓ Todo traducido' : pend + ' tools pendientes de traducción ES' + (pendSlugs.length ? ' — ejemplos: ' + pendSlugs.join(', ') : ''));
  if (sinTag > 0) console.log('ℹ ' + sinTag + ' tools sin tagline en origen (EN y ES vacíos; no requieren traducción)');
})();
" 2>/dev/null
} > "$OUT" 2>&1
cat "$OUT"

#!/usr/bin/env node
/**
 * AUDITORÍA COMPLETA de traducciones ES de todos los campos de todas las tools.
 * Detecta por campo:
 *   - PENDIENTE  : _es vacío/null cuando el EN tiene contenido
 *   - COPIA_EN   : _es idéntico al EN (no traducido, copiado)
 *   - PARECE_EN  : _es con texto que parece inglés (heurística de idioma)
 *   - PARCIAL    : array con algunos items en inglés y otros en español
 *   - STRINGIFY  : array guardado como string JSON (bug de formato)
 * Usage: node audit-traducciones.cjs
 */
require('dotenv').config({ path: './.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// ── Heurística de idioma ─────────────────────────────────────────────
const EN_MARKERS = /\b(with|and|for|the|your|you|to|of|from|that|this|allows|enables|create|using|easy|fast|best|free|tool|platform|powerful|advanced|content|video|image|text|data|time|more|than|its|it's|can|will|their|them|there|when|while|also|into|over|such|both|each|make|makes|made|use|used|users|user|helps|help|built|design|designed|generate|generates|generated)\b/gi;
const ES_MARKERS = /\b(con|para|que|del|las|los|una|uno|por|como|más|mas|sin|sobre|entre|cuando|también|tambien|porque|desde|hasta|según|segun|permita|permite|crear|crea|genera|generar|herramienta|plataforma|contenido|vídeo|video|imagen|imágenes|imagenes|texto|datos|tiempo|usuario|usuarios|ayuda|diseñado|diseñada|diseño|fácil|facil|rápido|rapido|mejor|gratis|avanzada|avanzado|potente|puede|pueden|sus|tus|tu|ello|está|esta|están|estan)\b/gi;

function countMatches(text, re) {
  const m = text.match(re);
  return m ? m.length : 0;
}

function looksEnglish(text) {
  if (!text) return false;
  const t = String(text);
  if (/[ñáéíóúü]/i.test(t)) return false; // tiene caracteres españoles
  const en = countMatches(t, EN_MARKERS);
  const es = countMatches(t, ES_MARKERS);
  if (en === 0 && es === 0) return false; // neutro
  return en > es && en >= 2; // mayoría clara de marcadores ingleses
}

// ── Normalizar arrays (pueden venir como string JSON por bugs) ──────
function normArr(v) {
  if (v === null || v === undefined) return null;
  if (Array.isArray(v)) return v;
  if (typeof v === 'string') {
    const s = v.trim();
    if (s === '') return [];
    try {
      const p = JSON.parse(s);
      return Array.isArray(p) ? p : null;
    } catch {
      return [s]; // un solo elemento como string
    }
  }
  return null; // otro tipo (objeto, número…)
}

const SCALAR_FIELDS = [
  ['tagline', 'tagline_es'],
  ['description', 'description_es'],
  ['long_description', 'long_description_es'],
  ['best_for', 'best_for_es'],
  ['target_audience', 'target_audience_es'],
];

const ARRAY_FIELDS = [
  ['features', 'features_es'],
  ['pros', 'pros_es'],
  ['cons', 'cons_es'],
  ['use_cases', 'use_cases_es'],
];

async function fetchAll() {
  const cols = 'slug,name,' +
    SCALAR_FIELDS.flatMap(([a, b]) => [a, b]).join(',') + ',' +
    ARRAY_FIELDS.flatMap(([a, b]) => [a, b]).join(',');
  const { data: b1 } = await supabase.from('tools').select(cols).order('slug').range(0, 999);
  const { data: b2 } = await supabase.from('tools').select(cols).order('slug').range(1000, 1999);
  return [...(b1 || []), ...(b2 || [])];
}

function auditScalar(tool, enVal, esVal) {
  const en = (enVal || '').toString().trim();
  const esRaw = esVal === null || esVal === undefined ? '' : esVal.toString().trim();
  if (!en) return null;            // nada que traducir
  if (!esRaw) return 'PENDIENTE';
  if (esRaw === en) return 'COPIA_EN';
  if (looksEnglish(esRaw)) return 'PARECE_EN';
  return null; // OK
}

function auditArray(tool, enArr, esRaw) {
  const en = normArr(enArr);
  if (!en || en.length === 0) return null; // nada que traducir
  const es = normArr(esRaw);
  if (es === null) return 'FORMATO_RARO';
  const wasStringified = typeof esRaw === 'string';
  if (es.length === 0) return 'PENDIENTE';
  const enJ = JSON.stringify(en.map(x => String(x).trim()));
  const esJ = JSON.stringify(es.map(x => String(x).trim()));
  if (esJ === enJ) return 'COPIA_EN';
  const enItems = es.filter(x => looksEnglish(String(x))).length;
  if (enItems === es.length) return 'PARECE_EN';
  if (enItems > 0) return `PARCIAL(${enItems}/${es.length})`;
  if (es.length < en.length) return `INCOMPLETO(${es.length}/${en.length})`;
  if (wasStringified) return 'FORMATO_STRINGIFY';
  return null; // OK
}

async function main() {
  console.log('Descargando todas las tools…');
  const tools = await fetchAll();
  console.log(`Tools: ${tools.length}\n`);

  // stats[field] = { PENDIENTE: n, COPIA_EN: n, ... }
  const stats = {};
  const issues = []; // { slug, name, field, status, detail }

  for (const t of tools) {
    for (const [enF, esF] of SCALAR_FIELDS) {
      const st = auditScalar(t, t[enF], t[esF]);
      if (st) {
        stats[esF] = stats[esF] || {};
        stats[esF][st] = (stats[esF][st] || 0) + 1;
        issues.push({ slug: t.slug, name: t.name, field: esF, status: st, detail: '' });
      }
    }
    for (const [enF, esF] of ARRAY_FIELDS) {
      const st = auditArray(t, t[enF], t[esF]);
      if (st) {
        stats[esF] = stats[esF] || {};
        const key = st.split('(')[0];
        stats[esF][key] = (stats[esF][key] || 0) + 1;
        issues.push({ slug: t.slug, name: t.name, field: esF, status: st, detail: '' });
      }
    }
  }

  // ── Reporte markdown ──
  const ORDER = ['PENDIENTE', 'COPIA_EN', 'PARECE_EN', 'PARCIAL', 'INCOMPLETO', 'FORMATO_STRINGIFY', 'FORMATO_RARO'];
  let md = `# Auditoría de traducciones ES — ${new Date().toISOString().slice(0, 10)}\n\n`;
  md += `Total tools analizadas: **${tools.length}**\n\n`;
  md += `Problemas totales: **${issues.length}** repartidos en **${new Set(issues.map(i => i.slug)).size}** tools.\n\n`;
  md += `## Resumen por campo\n\n`;
  md += `| Campo | OK | PENDIENTE | COPIA_EN | PARECE_EN | PARCIAL | INCOMPLETO | STRINGIFY |\n`;
  md += `|-------|----|-----------|----------|-----------|---------|------------|-----------|\n`;
  const allFields = [...SCALAR_FIELDS.map(f => f[1]), ...ARRAY_FIELDS.map(f => f[1])];
  for (const f of allFields) {
    const st = stats[f] || {};
    const withEn = tools.filter(t => {
      const enF = f.replace(/_es$/, '');
      if (ARRAY_FIELDS.some(([a]) => a === enF)) {
        const arr = normArr(t[enF]);
        return arr && arr.length > 0;
      }
      return (t[enF] || '').toString().trim() !== '';
    }).length;
    const bad = Object.entries(st).reduce((s, [, n]) => s + n, 0);
    md += `| ${f} | ${withEn - bad} | ${st.PENDIENTE || 0} | ${st.COPIA_EN || 0} | ${st.PARECE_EN || 0} | ${st.PARCIAL || 0} | ${st.INCOMPLETO || 0} | ${(st.FORMATO_STRINGIFY || 0) + (st.FORMATO_RARO || 0)} |\n`;
  }

  md += `\n## Listado completo de tools con problemas\n\n`;
  const byTool = {};
  for (const i of issues) (byTool[i.slug] = byTool[i.slug] || { name: i.name, fields: [] }).fields.push(`${i.field}: ${i.status}`);
  const slugs = Object.keys(byTool).sort();
  for (const slug of slugs) {
    md += `- **${byTool[slug].name}** (\`${slug}\`): ${byTool[slug].fields.join(' · ')}\n`;
  }

  const out = path.join(__dirname, '..', 'docs', 'AUDITORIA-TRADUCCIONES.md');
  fs.writeFileSync(out, md);
  console.log(`Reporte: ${out}`);

  // JSON detallado para el script de traducción
  fs.writeFileSync(path.join(__dirname, '..', 'docs', 'auditoria-traducciones.json'), JSON.stringify(issues, null, 2));
  console.log(`JSON: docs/auditoria-traducciones.json (${issues.length} issues)`);

  // Resumen en consola
  console.log('\n══ RESUMEN ══');
  for (const f of allFields) {
    const st = stats[f] || {};
    const parts = Object.entries(st).map(([k, v]) => `${k}=${v}`).join(', ');
    console.log(`${f.padEnd(22)} ${parts || 'todo OK ✓'}`);
  }
  console.log(`\nTools afectadas: ${new Set(issues.map(i => i.slug)).size} / ${tools.length}`);
}

main().catch(e => { console.error('FATAL:', e); process.exit(1); });

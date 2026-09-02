#!/usr/bin/env node
/**
 * fix-traducciones.cjs — Reparación masiva de traducciones ES (MiniMax)
 * Consume docs/auditoria-traducciones.json y repara según estado:
 *   PENDIENTE / COPIA_EN / PARECE_EN  → retraducir campo completo EN→ES
 *   PARCIAL                           → traducir solo los items que parecen EN
 *   INCOMPLETO                        → traducir los items ES restantes del EN (sin pisar los ya traducidos)
 *   FORMATO_STRINGIFY                 → re-parsear el string JSON a array
 *   best_for_es / target_audience_es PENDIENTE → traducir el escalar EN
 * Checkpoint en scripts/_fix-trad-checkpoint.json (por slug+campo).
 * Usage: node fix-traducciones.cjs [--limit N]
 */
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') });
const { createClient } = require('@supabase/supabase-js');

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const BASE_URL = 'https://api.minimax.io/anthropic/v1';
const MODEL = 'MiniMax-Text-01';

const ISSUES_PATH = path.join(__dirname, '..', 'docs', 'auditoria-traducciones.json');
const CKPT_PATH = path.join(__dirname, '_fix-trad-checkpoint.json');
const STATE_PATH = path.join(__dirname, '_fix-trad-state.json');

const ARRAY_FIELDS = ['features_es', 'pros_es', 'cons_es', 'use_cases_es'];
const SCALAR_ES_FIELDS = ['best_for_es', 'target_audience_es'];

// ── idioma (misma heurística que la auditoría) ──
const EN_MARKERS = /\b(with|and|for|the|your|you|to|of|from|that|this|allows|enables|create|using|easy|fast|best|free|tool|platform|powerful|advanced|content|video|image|text|data|time|more|than|its|it's|can|will|their|them|there|when|while|also|into|over|such|both|each|make|makes|made|use|used|users|user|helps|help|built|design|designed|generate|generates|generated)\b/gi;
const ES_MARKERS = /\b(con|para|que|del|las|los|una|uno|por|como|más|mas|sin|sobre|entre|cuando|también|tambien|porque|desde|hasta|según|segun|permita|permite|crear|crea|genera|generar|herramienta|plataforma|contenido|vídeo|video|imagen|imágenes|imagenes|texto|datos|tiempo|usuario|usuarios|ayuda|diseñado|diseñada|diseño|fácil|facil|rápido|rapido|mejor|gratis|avanzada|avanzado|potente|puede|pueden|sus|tus|tu|ello|está|esta|están|estan)\b/gi;
function looksEnglish(text) {
  if (!text) return false;
  const t = String(text);
  if (/[ñáéíóúü]/i.test(t)) {
    // Si tiene formato "Título ES: descripción EN", detectarlo mirando la parte tras el último ":"
    const idx = t.lastIndexOf(':');
    if (idx > 0 && idx < t.length - 20) {
      const after = t.slice(idx + 1);
      // ¿la descripción parece inglés puro? (sin caracteres ES y con marcadores EN)
      if (!/[ñáéíóúü]/i.test(after)) {
        const en = (after.match(EN_MARKERS) || []).length;
        const es = (after.match(ES_MARKERS) || []).length;
        if (en >= 2 && en > es) return true;
      }
    }
    return false;
  }
  const en = (t.match(EN_MARKERS) || []).length;
  const es = (t.match(ES_MARKERS) || []).length;
  if (en === 0 && es === 0) return false;
  return en > es && en >= 2;
}
function normArr(v) {
  if (v === null || v === undefined) return null;
  if (Array.isArray(v)) return v;
  if (typeof v === 'string') {
    const st = v.trim();
    if (st === '') return [];
    try { const p = JSON.parse(st); return Array.isArray(p) ? p : null; } catch { return [st]; }
  }
  return null;
}
function loadJSON(p, fallback) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return fallback; }
}
function saveJSON(p, obj) { fs.writeFileSync(p, JSON.stringify(obj, null, 1)); }

function getKey() {
  const envPath = path.join(require('os').homedir(), '.hermes', 'profiles', 'kaizen', '.env');
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split('\n')) {
    if (line.startsWith('MINIMAX_API_KEY=')) {
      const val = line.split('=')[1].trim().replace(/^"+|"+$/g, '');
      if (val && val !== '***') return val;
    }
  }
  return null;
}

let apiCalls = 0;
async function minimaxTranslate(items, fieldLabel) {
  const key = getKey();
  const prompt = `Traduce al español COMPLETO cada elemento, incluidos los títulos y las descripciones (si un elemento tiene formato "Título: descripción", traduce AMBAS partes). No dejes ninguna palabra en inglés salvo nombres propios de productos. No añadas ni quites elementos. Devuelve SOLO el array JSON de strings, sin markdown.
${fieldLabel}:
${items.map((v, i) => `${i + 1}. ${String(v)}`).join('\n')}`;
  const resp = await fetch(BASE_URL + '/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Api-Key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: MODEL, max_tokens: 4000, messages: [{ role: 'user', content: prompt }] })
  });
  apiCalls++;
  if (!resp.ok) throw new Error(`MiniMax HTTP ${resp.status}`);
  const json = await resp.json();
  const text = json.content?.[0]?.text || '';
  const m = text.match(/\[[\s\S]*\]/);
  if (!m) return null;
  try {
    let arr = JSON.parse(m[0]);
    if (!Array.isArray(arr)) return null;
    // Sanear objetos {title, description} → "title: description"
    arr = arr.map(x => {
      if (typeof x === 'string') return x.trim();
      if (x && typeof x === 'object') {
        const o = x;
        const parts = [];
        if (typeof o.title === 'string') parts.push(o.title.trim());
        if (typeof o.description === 'string' && o.description.trim() && o.description.trim() !== o.title?.trim()) parts.push(o.description.trim());
        if (parts.length) return parts.join(': ');
        return JSON.stringify(x);
      }
      return String(x).trim();
    });
    // Quitar numeración espuria ("1. ", "2) ") y encabezados sueltos sin ":"
    arr = arr.map(x => x.replace(/^\s*\d+[\.\)]\s+/, '').trim());
    // Si hay más items que el original, quitar encabezados (items cortos sin dos puntos que no matchean el patrón título: desc)
    return arr;
  } catch { return null; }
}

// ── Reparación por tipo ──
// Traduce con reintentos: si algún item resultante sigue pareciendo inglés, lo reintenta (max 2)
async function translateWithRetry(items, fieldLabel, maxRetries = 2) {
  let current = items.map(String);
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    let out = await minimaxTranslate(current, fieldLabel);
    if (out) {
      // Si hay un item extra tipo encabezado ("Desventajas:", "Pros:") al inicio, quitarlo
      if (out.length === current.length + 1 && /^\s*"?[A-Za-zÁÉÍÓÚáéíóúñü\s]{2,20}:?\s*"?\s*$/.test(out[0]) && !out[0].slice(0, -1).includes(':')) {
        out = out.slice(1);
      }
    }
    if (!out || out.length !== current.length) {
      if (attempt === maxRetries) return null;
      continue;
    }
    current = out;
    const badIdx = current.map((x, i) => (looksEnglish(x) ? i : -1)).filter(i => i >= 0);
    if (badIdx.length === 0) return current; // todo español ✓
    if (attempt === maxRetries) return current; // nos quedamos con lo mejor logrado
    // reintento solo de los items aún ingleses
    const retryItems = badIdx.map(i => current[i]);
    const retried = await minimaxTranslate(retryItems, fieldLabel);
    if (retried && retried.length === retryItems.length) {
      badIdx.forEach((idx, j) => { current[idx] = retried[j]; });
    }
  }
  return current;
}

async function fixArrayField(tool, esField, status) {
  const enField = esField.replace(/_es$/, '');
  const en = normArr(tool[enField]);
  const es = normArr(tool[esField]);
  if (!en || en.length === 0) return { skip: 'sin EN' };

  const base = status.split('(')[0];
  if (base === 'FORMATO_STRINGIFY' || base === 'FORMATO_RARO') {
    // re-parsear sin llamar a la API
    return { update: { [esField]: en.map ? normArr(tool[esField]) : es }, why: 're-parse' };
  }

  if (base === 'PENDIENTE' || base === 'COPIA_EN' || base === 'PARECE_EN') {
    const out = await translateWithRetry(en, enField);
    if (!out || out.length !== en.length) return { fail: 'traducción inválida' };
    return { update: { [esField]: out }, why: 'retraducir completo' };
  }

  if (base === 'PARCIAL') {
    // traducir solo los items que parecen inglés
    const fixed = [];
    let changed = 0;
    for (let i = 0; i < es.length; i++) {
      if (looksEnglish(es[i])) fixed.push('__TRANSLATE__');
      else fixed.push(es[i]);
    }
    const idxs = fixed.map((x, i) => x === '__TRANSLATE__' ? i : -1).filter(i => i >= 0);
    if (idxs.length === 0) return { skip: 'nada que traducir' };
    const translated = await translateWithRetry(idxs.map(i => es[i]), enField);
    if (!translated || translated.length !== idxs.length) return { fail: 'traducción parcial inválida' };
    idxs.forEach((idx, j) => { fixed[idx] = translated[j]; });
    return { update: { [esField]: fixed }, why: `items EN traducidos (${idxs.length})` };
  }

  if (base === 'INCOMPLETO') {
    // mantener los items ES ya traducidos, completar con traducciones de los EN restantes
    const kept = es.filter(x => !looksEnglish(x));
    const remaining = en.slice(kept.length);
    if (remaining.length === 0) return { skip: 'nada pendiente' };
    const translated = await translateWithRetry(remaining, enField);
    if (!translated || translated.length !== remaining.length) return { fail: 'traducción incompleta invál' };
    return { update: { [esField]: [...kept, ...translated] }, why: `completado (+${remaining.length})` };
  }
  return { skip: 'estado desconocido: ' + status };
}

async function fixScalarField(tool, esField) {
  const enField = esField.replace(/_es$/, '');
  const en = (tool[enField] || '').toString().trim();
  if (!en) return { skip: 'sin EN' };
  // Escalar: prompt directo de texto (sin array — MiniMax mete encabezados espurios en arrays de 1)
  const key = getKey();
  const resp = await fetch(BASE_URL + '/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Api-Key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: MODEL, max_tokens: 500,
      messages: [{ role: 'user', content: `Traduce al español este texto corto. Responde SOLO con la traducción, sin comillas ni etiquetas:\n${en}` }]
    })
  });
  apiCalls++;
  if (!resp.ok) return { fail: `HTTP ${resp.status}` };
  const json = await resp.json();
  let text = (json.content?.[0]?.text || '').trim();
  // limpiar comillas/envoltorios espurios
  text = text.replace(/^["'\s]+|["'\s]+$/g, '');
  if (!text || text.length > en.length * 3) return { fail: 'traducción inválida' };
  return { update: { [esField]: text }, why: 'escalar traducido' };
}

async function main() {
  const args = process.argv.slice(2);
  const limitIdx = args.indexOf('--limit');
  const limit = limitIdx >= 0 ? parseInt(args[limitIdx + 1], 10) : Infinity;

  const issues = loadJSON(ISSUES_PATH, []);
  const ckpt = loadJSON(CKPT_PATH, {}); // { "slug|field": true }
  console.log(`Issues totales: ${issues.length} | ya hechos (checkpoint): ${Object.keys(ckpt).length}`);

  // Agrupar por slug
  const bySlug = {};
  for (const i of issues) (bySlug[i.slug] = bySlug[i.slug] || []).push(i);

  // Descargar solo los campos de las tools afectadas (paginado)
  const slugs = Object.keys(bySlug);
  const COLS = 'id,slug,name,tagline,tagline_es,best_for,best_for_es,target_audience,target_audience_es,features,features_es,pros,pros_es,cons,cons_es,use_cases,use_cases_es';
  const toolsById = {};
  for (let off = 0; off < slugs.length; off += 200) {
    const chunk = slugs.slice(off, off + 200);
    const { data } = await s.from('tools').select(COLS).in('slug', chunk);
    for (const t of data || []) toolsById[t.slug] = t;
  }
  console.log(`Tools afectadas cargadas: ${Object.keys(toolsById).length} / ${slugs.length}\n`);

  let done = 0, skipped = 0, failed = 0, updated = 0;
  const state = loadJSON(STATE_PATH, { log: [] });

  outer:
  for (const slug of slugs) {
    const tool = toolsById[slug];
    if (!tool) { for (const i of bySlug[slug]) ckpt[`${slug}|${i.field}`] = 'missing'; continue; }
    for (const issue of bySlug[slug]) {
      if (done >= limit) break outer;
      const ck = `${slug}|${issue.field}`;
      if (ckpt[ck]) continue;
      const field = issue.field;
      let res;
      try {
        if (ARRAY_FIELDS.includes(field)) res = await fixArrayField(tool, field, issue.status);
        else if (SCALAR_ES_FIELDS.includes(field)) res = await fixScalarField(tool, field);
        else if (field === 'tagline_es' && issue.status === 'COPIA_EN') {
          const r = await fixScalarField(tool, 'tagline_es');
          res = r;
        } else res = { skip: 'campo no manejado' };
      } catch (e) {
        res = { fail: e.message.slice(0, 60) };
      }
      if (res.update) {
        const { error } = await s.from('tools').update(res.update).eq('id', tool.id);
        if (error) { failed++; console.log(`  ✗ ${slug}.${field}: DB ${error.message.slice(0, 50)}`); }
        else {
          updated++;
          console.log(`  ✓ ${slug}.${field} — ${res.why}`);
          // reflejar el cambio localmente para siguientes fixes del mismo slug
          Object.assign(tool, res.update);
        }
      } else if (res.fail) {
        failed++;
        console.log(`  ✗ ${slug}.${field}: ${res.fail}`);
      } else skipped++;
      ckpt[ck] = res.update ? 'done' : (res.fail ? 'fail' : 'skip');
      done++;
      saveJSON(CKPT_PATH, ckpt); // checkpoint por issue (barato)
      await new Promise(r => setTimeout(r, 400));
    }
  }

  console.log(`\n════════════════════════════════════`);
  console.log(`Issues procesadas: ${done} | actualizadas: ${updated} | fallos: ${failed} | skips: ${skipped}`);
  console.log(`Llamadas MiniMax: ${apiCalls}`);
  console.log(`Checkpoint: ${CKPT_PATH}`);
}

main().catch(e => { console.error('FATAL:', e); process.exit(1); });

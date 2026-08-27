#!/usr/bin/env node
/**
 * translate-pros-cons.cjs
 * Traduce pros[] y cons[] (EN) → pros_es[] y cons_es[] (ES)
 * para tools donde ya están traducidos (copia exacta).
 * Usa el endpoint local /api/translate (igual que translate-best-for.cjs).
 */
const fs = require('fs');
const path = require('path');

const OUTPUT     = path.join(__dirname, '_pros-cons-output.json');
const CHECKPOINT = path.join(__dirname, '_pros-cons-checkpoint.json');
const PAUSE_MS  = 800;
const SERVER    = 'http://127.0.0.1:3100';

async function translate(text) {
  const res = await fetch(`${SERVER}/api/translate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data.translation || null;
}

async function translateItems(items, label) {
  if (!items || items.length === 0) return [];
  const joined = items.map((item, i) => `${i + 1}. ${item}`).join('\n');
  const prompt = `Translate to Spanish. Keep the same numbered list format. Return ONLY the numbered list.\n\n${joined}`;
  const res = await fetch(`${SERVER}/api/translate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: prompt })
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  // Parsear líneas numeradas
  const lines = data.translation.split('\n').map(l => l.replace(/^\d+\.\s*/, '').trim()).filter(Boolean);
  return lines;
}

async function main() {
  console.log('[translate-pros-cons] Cargando tools...');

  require('dotenv').config({ path: path.join(__dirname, '..', '.env.local'), override: false });
  const { createClient } = require('@supabase/supabase-js');
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  const { data: tools, error } = await supabase
    .from('tools')
    .select('id, name, pros, pros_es, cons, cons_es');

  if (error) { console.error('Error:', error.message); process.exit(1); }

  // Filtrar solo las que tienen copia EN en pros o cons
  const toProcess = tools.filter(t =>
    JSON.stringify(t.pros) === JSON.stringify(t.pros_es) ||
    JSON.stringify(t.cons) === JSON.stringify(t.cons_es)
  );

  console.log(`[translate-pros-cons] ${toProcess.length} tools con pros/cons pendientes`);

  let done = {};
  if (fs.existsSync(CHECKPOINT)) {
    try { done = JSON.parse(fs.readFileSync(CHECKPOINT, 'utf8')); } catch (e) {}
    const remaining = toProcess.filter(t => !done[t.id]);
    console.log(`[checkpoint] ${toProcess.length - remaining.length} ya hechas`);
  }

  let processed = 0, errors = 0;

  for (let i = 0; i < toProcess.length; i++) {
    const tool = toProcess[i];
    if (done[tool.id]) continue;

    const needsPros = JSON.stringify(tool.pros) === JSON.stringify(tool.pros_es);
    const needsCons = JSON.stringify(tool.cons) === JSON.stringify(tool.cons_es);

    process.stdout.write(`[${i+1}/${toProcess.length}] ${tool.name.substring(0, 35)}`);

    const update = {};
    let ok = false;

    try {
      if (needsPros && tool.pros?.length > 0) {
        process.stdout.write(' pros');
        const esPros = await translateItems(tool.pros, 'pros');
        if (esPros.length > 0) { update.pros_es = esPros; ok = true; }
      }

      if (needsCons && tool.cons?.length > 0) {
        process.stdout.write(' cons');
        const esCons = await translateItems(tool.cons, 'cons');
        if (esCons.length > 0) { update.cons_es = esCons; ok = true; }
      }

      if (Object.keys(update).length > 0) {
        const { error: upErr } = await supabase.from('tools').update(update).eq('id', tool.id);
        if (upErr) throw upErr;
      }

      console.log(' ✓');
      if (ok) processed++;
    } catch (e) {
      console.log(` ERR: ${e.message}`);
      errors++;
    }

    done[tool.id] = true;
    fs.writeFileSync(CHECKPOINT, JSON.stringify(done));
    if ((i + 1) % 20 === 0) console.log(`[checkpoint] ${i+1}/${toProcess.length}`);

    await new Promise(r => setTimeout(r, PAUSE_MS));
  }

  console.log(`\n[translate-pros-cons] ✓ ${processed} | ✗ ${errors}`);
}

main().catch(e => { console.error(e); process.exit(1); });

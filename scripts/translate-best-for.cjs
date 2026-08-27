#!/usr/bin/env node
/**
 * translate-best-for.cjs
 * Traduce best_for_agentia → best_for_es usando el endpoint local /api/translate
 * que tiene la OpenRouter key real (via getOpenRouterKey desde ~/.hermes/.env).
 */
const fs = require('fs');
const path = require('path');

const OUTPUT     = path.join(__dirname, '_best-for-es-output.json');
const CHECKPOINT = path.join(__dirname, '_best-for-es-checkpoint.json');
const PAUSE_MS  = 600;   // entre llamadas al endpoint local
const SERVER    = 'http://127.0.0.1:3100';

async function translate(text) {
  if (!text?.trim()) return null;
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

async function main() {
  console.log('[translate-best-for] Cargando tools...');

  require('dotenv').config({ path: path.join(__dirname, '..', '.env.local'), override: false });
  const { createClient } = require('@supabase/supabase-js');
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  const { data: tools, error } = await supabase
    .from('tools')
    .select('id, name, best_for_agentia')
    .not('best_for_agentia', 'is', null)
    .not('best_for_agentia', 'eq', '');

  if (error) { console.error('Error:', error.message); process.exit(1); }
  console.log(`[translate-best-for] ${tools.length} tools a traducir`);

  let done = {};
  if (fs.existsSync(CHECKPOINT)) {
    try { done = JSON.parse(fs.readFileSync(CHECKPOINT, 'utf8')); } catch (e) {}
    const remaining = tools.filter(t => !done[t.id]);
    console.log(`[checkpoint] ${tools.length - remaining.length}/${tools.length} ya hechas`);
  }

  let processed = 0, errors = 0;

  for (let i = 0; i < tools.length; i++) {
    const tool = tools[i];
    if (done[tool.id]) continue;

    const enText = tool.best_for_agentia || '';
    if (!enText.trim()) { done[tool.id] = true; fs.writeFileSync(CHECKPOINT, JSON.stringify(done)); continue; }

    process.stdout.write(`[${i+1}/${tools.length}] ${tool.name.substring(0, 35)}: "${enText.substring(0, 30)}..." → `);

    let es = null;
    for (let retry = 0; retry < 3; retry++) {
      try {
        es = await translate(enText);
        break;
      } catch (e) {
        if (retry === 2) {
          console.log(`ERR: ${e.message}`);
          errors++;
        } else {
          process.stdout.write(` r${retry+1}...`);
          await new Promise(r => setTimeout(r, 2000));
        }
      }
    }

    if (es) {
      // Aplicar inmediatamente a la BD
      const { error: upErr } = await supabase
        .from('tools')
        .update({ best_for_es: es })
        .eq('id', tool.id);
      if (upErr) { console.log(' DB ERR:', upErr.message); errors++; }
      else { process.stdout.write(`"${es.substring(0, 40)}..."\n`); }
    }

    done[tool.id] = true;
    fs.writeFileSync(CHECKPOINT, JSON.stringify(done));
    if (es) processed++;

    await new Promise(r => setTimeout(r, PAUSE_MS));
  }

  console.log(`\n[translate-best-for] ✓ ${processed} | ✗ ${errors}`);
}

main().catch(e => { console.error(e); process.exit(1); });

#!/usr/bin/env node
/**
 * translate-best-for.cjs — v4 (MiniMax direct API)
 * Traduce best_for_agentia → best_for_es usando MiniMax Messages API.
 * La key se lee de ~/.hermes/profiles/kaizen/.env
 */
const fs = require('fs');
const path = require('path');
const os = require('os');

const BASE_URL = 'https://api.minimax.io/anthropic/v1';
const MODEL   = 'MiniMax-Text-01';
const BATCH   = 30;    // textos por request (límite seguro para MiniMax)
const PAUSE   = 500;   // ms entre requests
const MAX_RETRIES = 3;
const RETRY_DELAY  = 2000;

function getMiniMaxKey() {
  const envPath = path.join(os.homedir(), '.hermes', 'profiles', 'kaizen', '.env');
  try {
    const content = fs.readFileSync(envPath, 'utf8');
    for (const line of content.split('\n')) {
      if (line.startsWith('MINIMAX_API_KEY=')) {
        const val = line.split('=')[1].trim().replace(/^["']|["']$/g, '');
        if (val && val !== '***') return val;
      }
    }
  } catch (e) {}
  return null;
}

async function translateBatch(texts) {
  const key = getMiniMaxKey();
  if (!key) throw new Error('No MINIMAX_API_KEY found');

  const response = await fetch(`${BASE_URL}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Api-Key': key,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 256,
      messages: [{
        role: 'user',
        content: 'You are a professional translator. Translate ONLY the provided text(s) to Spanish. Return each translation on its own line, nothing else. Be concise and natural.\n\n' +
                 texts.map((t, i) => `${i + 1}. ${t}`).join('\n')
      }]
    })
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`HTTP ${response.status}: ${err}`);
  }

  const json = await response.json();
  const content = json.content?.[0]?.text || '';

  // Parse line-by-line: "1. Translation" or just "Translation" per line
  const lines = content.trim().split('\n').map(l => l.replace(/^\d+\.\s*/, '').trim()).filter(Boolean);
  return lines;
}

async function main() {
  require('dotenv').config({ path: path.join(__dirname, '..', '.env.local'), override: false });
  const { createClient } = require('@supabase/supabase-js');
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

  console.log('[translate-best-for v4] Cargando tools...');
  const { data: tools, error } = await supabase
    .from('tools')
    .select('id, name, best_for_agentia')
    .not('best_for_agentia', 'is', null)
    .not('best_for_agentia', 'eq', '');

  if (error) { console.error('DB Error:', error.message); process.exit(1); }
  console.log(`[translate-best-for] ${tools.length} tools a traducir\n`);

  // Check existing best_for_es
  const { data: existing } = await supabase
    .from('tools')
    .select('id, best_for_es')
    .not('best_for_es', 'is', null)
    .not('best_for_es', 'eq', '');
  const doneIds = new Set(existing.map(t => t.id));
  const remaining = tools.filter(t => !doneIds.has(t.id));
  console.log(`Ya traducidas: ${tools.length - remaining.length}/${tools.length}`);
  console.log(`Por traducir: ${remaining.length}\n`);

  if (remaining.length === 0) { console.log('Nada que traducir.'); return; }

  let processed = 0, errors = 0;

  for (let i = 0; i < remaining.length; i += BATCH) {
    const batch = remaining.slice(i, i + BATCH);
    const enTexts = batch.map(t => t.best_for_agentia);
    const ids = batch.map(t => t.id);
    const names = batch.map(t => t.name);

    process.stdout.write(`[${Math.min(i + BATCH, remaining.length)}/${remaining.length}] ${batch.length} tools → `);

    let translations;
    let ok = false;
    for (let retry = 0; retry < MAX_RETRIES; retry++) {
      try {
        translations = await translateBatch(enTexts);
        ok = true;
        break;
      } catch (e) {
        if (retry < MAX_RETRIES - 1) {
          process.stdout.write(`⚠ retry(${retry + 1})...`);
          await new Promise(r => setTimeout(r, RETRY_DELAY));
        } else {
          console.log(`✗ ${e.message.substring(0, 60)}`);
          translations = batch.map(() => null);
          errors += batch.length;
        }
      }
    }

    if (ok && translations && translations.length === batch.length) {
      // Batch upsert
      const updates = batch.map((t, j) => ({ id: t.id, best_for_es: translations[j] }));
      const { error: upErr } = await supabase.from('tools').upsert(updates, { onConflict: 'id' });
      if (upErr) {
        console.log(` DB err: ${upErr.message}`);
        errors += batch.length;
      } else {
        process.stdout.write(`✓ ${batch.length} traducidas\n`);
        processed += batch.length;
      }
    }

    await new Promise(r => setTimeout(r, PAUSE));
  }

  console.log(`\n[translate-best-for] ✓ ${processed} | ✗ ${errors}`);
}

main().catch(e => { console.error(e); process.exit(1); });

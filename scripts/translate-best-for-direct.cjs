#!/usr/bin/env node
/**
 * translate-best-for-direct.cjs — v5 (direct update, inline MiniMax)
 * Traduce best_for_agentia → best_for_es para tools donde best_for_es está vacío.
 */
const fs = require('fs');
const path = require('path');
const os = require('os');

const BASE_URL = 'https://api.minimax.io/anthropic/v1';
const MODEL   = 'MiniMax-Text-01';
const BATCH   = 30;
const PAUSE   = 500;
const MAX_RETRIES = 3;

function getKey() {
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
  const key = getKey();
  if (!key) throw new Error('No MINIMAX_API_KEY');

  const numbered = texts.map((t, i) => `${i + 1}. ${t}`);
  const prompt = 'Translate to Spanish. Return ONLY the translations, one per line, nothing else.\n\n' + numbered.join('\n');

  let lastErr;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(`${BASE_URL}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Api-Key': key,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: 512,
          messages: [{ role: 'user', content: prompt }]
        })
      });

      if (!response.ok) {
        const status = response.status;
        if (status === 429 || status === 503) {
          await new Promise(r => setTimeout(r, 1000 * (attempt + 1)));
          continue;
        }
        throw new Error(`HTTP ${status}`);
      }

      const json = await response.json();
      const content = json.content?.[0]?.text || '';
      const lines = content.trim().split('\n').map(l => l.replace(/^\d+\.\s*/, '').trim()).filter(Boolean);
      return lines;
    } catch (e) {
      lastErr = e;
      await new Promise(r => setTimeout(r, 500));
    }
  }
  throw lastErr || new Error('All retries failed');
}

async function main() {
  require('dotenv').config({ path: path.join(__dirname, '..', '.env.local'), override: false });
  const { createClient } = require('@supabase/supabase-js');
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

  console.log('[translate-best-for-direct] Cargando tools...');

  // Fetch ALL tools with best_for_agentia (no limit)
  const { data: allTools, error: err1 } = await supabase
    .from('tools')
    .select('id, name, best_for_agentia, best_for_es')
    .not('best_for_agentia', 'is', null);

  if (err1) { console.error('DB Error:', err1.message); process.exit(1); }

  // Get IDs of already-translated tools
  const { data: translated, error: err2 } = await supabase
    .from('tools')
    .select('id')
    .not('best_for_agentia', 'is', null)
    .not('best_for_es', 'is', null)
    .not('best_for_es', 'eq', '');

  if (err2) { console.error('DB Error (translated):', err2.message); process.exit(1); }

  const translatedIds = new Set(translated.map(t => t.id));
  const pending = allTools.filter(t => !translatedIds.has(t.id));

  console.log(`Total con best_for_agentia: ${allTools.length}`);
  console.log(`Ya traducidas: ${translatedIds.size}`);
  console.log(`Por traducir: ${pending.length}\n`);

  if (pending.length === 0) {
    console.log('Nada que traducir.');
    return;
  }

  let successes = 0, errors = 0;

  for (let i = 0; i < pending.length; i += BATCH) {
    const batch = pending.slice(i, i + BATCH);
    const texts = batch.map(t => t.best_for_agentia);

    process.stdout.write(`[${Math.min(i + BATCH, pending.length)}/${pending.length}] `);

    try {
      const translated = await translateBatch(texts);
      if (translated.length !== texts.length) {
        console.log(`⚠ count mismatch ${translated.length} vs ${texts.length}`);
        errors++;
        continue;
      }

      // Update each tool
      const updates = batch.map((t, j) =>
        supabase.from('tools').update({ best_for_es: translated[j] }).eq('id', t.id)
      );
      await Promise.all(updates);
      successes += batch.length;
      console.log(`✓ ${batch.length}`);
    } catch (e) {
      console.log(`✗ ${e.message.substring(0, 60)}`);
      errors++;
    }

    if (i + BATCH < pending.length) {
      await new Promise(r => setTimeout(r, PAUSE));
    }
  }

  console.log(`\n[translate-best-for-direct] ✓ ${successes} | ✗ ${errors}`);
}

main().catch(e => { console.error(e); process.exit(1); });

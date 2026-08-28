#!/usr/bin/env node
/**
 * translate-use-cases.cjs — v1 (MiniMax direct, batch 15)
 * Traduce use_cases EN → use_cases_es para tools donde use_cases_es == use_cases (copia EN).
 * MiniMax API directa (gratis, ~95% quota disponible).
 * ETA: ~30-40 min para ~600 tools copiadas.
 */
const fs = require('fs');
const path = require('path');
const os = require('os');

const BASE_URL = 'https://api.minimax.io/anthropic/v1';

function getMiniMaxKey() {
  const envPath = path.join(os.homedir(), '.hermes', 'profiles', 'kaizen', '.env');
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split('\n')) {
    if (line.startsWith('MINIMAX_API_KEY=')) {
      const val = line.split('=')[1].trim().replace(/^"+|"+$/g, '');
      if (val && val !== '***') return val;
    }
  }
  return null;
}

const KEY = getMiniMaxKey();
if (!KEY) { console.error('MiniMax key no encontrada'); process.exit(1); }

require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') });
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function translateBatch(items) {
  const prompt = `Translate to Spanish. Keep role labels (before the colon) short and in Spanish.\nReturn ONLY a JSON array, one item per line, nothing else.\n\nItems:\n${items.map((t, i) => `${i + 1}. ${t}`).join('\n')}`;

  const resp = await fetch(BASE_URL + '/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Api-Key': KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'MiniMax-Text-01',
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }]
    })
  });

  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const json = await resp.json();
  const text = json.content?.[0]?.text?.trim() || '';
  // Parse JSON array from response
  try {
    // Try to extract array from response
    const match = text.match(/\[[\s\S]*\]/);
    if (match) return JSON.parse(match[0]);
    // Fallback: split by newlines and parse each
    const lines = text.split('\n').filter(l => l.trim() && !l.match(/^\d+\.\s/));
    return lines.map(l => l.replace(/^["']|["']$/g, '').trim());
  } catch {
    throw new Error('Parse failed: ' + text.substring(0, 100));
  }
}

async function main() {
  // Get tools where use_cases_es == use_cases (copied EN, not translated)
  console.log('[translate-use-cases] Buscando tools con use_cases copiados EN...');
  const { data: allTools } = await supabase
    .from('tools')
    .select('id, name, use_cases, use_cases_es')
    .not('use_cases', 'is', null)
    .not('use_cases_es', 'is', null);

  // Find tools where use_cases_es === use_cases (copied, not translated)
  const toTranslate = (allTools || []).filter(t =>
    JSON.stringify(t.use_cases) === JSON.stringify(t.use_cases_es)
  );

  console.log(`Total tools con use_cases: ${allTools?.length || 0}`);
  console.log(`Por traducir (copia EN): ${toTranslate.length}`);

  if (toTranslate.length === 0) {
    console.log('Nada que traducir — todas las use_cases_es ya están traducidas.');
    return;
  }

  // Process in batches of 15
  const BATCH = 15;
  let done = 0;
  const checkpointFile = path.join(__dirname, '_use-cases-checkpoint.json');
  let checkpoint = {};
  if (fs.existsSync(checkpointFile)) {
    checkpoint = JSON.parse(fs.readFileSync(checkpointFile, 'utf8'));
    done = Object.keys(checkpoint).length;
    console.log(`Reanudando desde checkpoint: ${done}/${toTranslate.length}`);
  }

  for (let i = 0; i < toTranslate.length; i++) {
    const tool = toTranslate[i];
    if (checkpoint[tool.id]) { done++; continue; }

    const items = tool.use_cases;
    if (!items || items.length === 0) { checkpoint[tool.id] = true; done++; continue; }

    try {
      const translated = await translateBatch(items);
      await supabase
        .from('tools')
        .update({ use_cases_es: translated })
        .eq('id', tool.id);
      checkpoint[tool.id] = true;
      fs.writeFileSync(checkpointFile, JSON.stringify(checkpoint));
    } catch (e) {
      console.error(`\nError ${tool.name}: ${e.message}`);
    }

    done++;
    process.stdout.write(done % 30 === 0 ? ` ${done}/${toTranslate.length}\n` : '.');
    if (done % 30 === 0) process.stdout.write('');
    await new Promise(r => setTimeout(r, 1500)); // Rate limit
  }

  console.log(`\n[translate-use-cases] ✓ Listo! Traducidas: ${done - Object.keys(checkpoint).filter(k => !checkpoint[k]).length}`);
}

main().catch(e => { console.error(e.message); process.exit(1); });

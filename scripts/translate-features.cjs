#!/usr/bin/env node
/**
 * translate-features.cjs — v1 (MiniMax direct, batch 15)
 * Traduce features EN → features_es para tools donde features_es == features (copia EN).
 */
const fs = require('fs');
const path = require('path');
require('dotenv').config({path:path.join(__dirname,'..','.env.local')});
const {createClient} = require('@supabase/supabase-js');

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const BASE_URL = 'https://api.minimax.io/anthropic/v1';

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

async function translateBatch(items, key) {
  const prompt = 'Translate to Spanish. Keep the same array structure and item format. Only output the JSON array.\n\nItems:\n' + items.map((v,i) => `${i+1}. ${v}`).join('\n');
  const resp = await fetch(BASE_URL + '/messages', {
    method: 'POST',
    headers: {'Content-Type':'application/json','X-Api-Key':key,'anthropic-version':'2023-06-01'},
    body: JSON.stringify({model:'MiniMax-Text-01',max_tokens:800,messages:[{role:'user',content:prompt}]})
  });
  const json = await resp.json();
  const text = json.content?.[0]?.text || '';
  const match = text.match(/\[[\s\S]*\]/);
  if (!match) return null;
  try { return JSON.parse(match[0]); } catch { return null; }
}

async function main() {
  const key = getKey();
  if (!key) { console.error('Key no encontrada'); process.exit(1); }

  const {data: tools} = await s.from('tools')
    .select('id,name,features,features_es')
    .not('features','is',null)
    .not('features_es','is',null);

  // Filtrar solo los que son copia exacta de EN
  const toTranslate = tools.filter(t =>
    t.features && t.features_es &&
    JSON.stringify(t.features_es) === JSON.stringify(t.features)
  );

  console.log('[translate-features] Total con features:', tools.length);
  console.log('[translate-features] Por traducir (copia EN):', toTranslate.length);

  let done = 0;
  for (let i = 0; i < toTranslate.length; i++) {
    const t = toTranslate[i];
    const batch = t.features.slice(0, 15); // max 15 por llamada
    const translated = await translateBatch(batch, key);

    if (translated && translated.length === batch.length) {
      await s.from('tools').update({features_es: translated}).eq('id', t.id);
      done++;
    }

    process.stdout.write('.');
    if ((done + (translated ? 0 : 1)) % 30 === 0) process.stdout.write(' ' + (done + (translated?0:1)) + '\n');
    await new Promise(r => setTimeout(r, 1500));
  }
  console.log('\n[translate-features] ✓ Listo! Traducidas:', done);
}

main().catch(e => {console.error(e.message); process.exit(1);});

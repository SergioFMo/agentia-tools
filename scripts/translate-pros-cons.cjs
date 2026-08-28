#!/usr/bin/env node
/**
 * translate-pros-cons.cjs — v1 (MiniMax direct, batch 15)
 * Traduce pros EN → pros_es y cons EN → cons_es
 * Solo para tools donde pros_es/cons_es == pros/cons (copia exacta EN).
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

async function translateBatch(items, key, field) {
  const prompt = `Translate to Spanish. Keep the same array structure and item format. Only output the JSON array.\n\n${field}:\n` +
    items.map((v,i) => `${i+1}. ${v}`).join('\n');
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

  // Buscar tools con pros copiados EN
  const {data: prosTools} = await s.from('tools')
    .select('id,name,pros,pros_es')
    .not('pros','is',null)
    .not('pros_es','is',null);

  const toTranslatePros = prosTools.filter(t =>
    JSON.stringify(t.pros_es) === JSON.stringify(t.pros)
  );
  console.log('[pros] Por traducir:', toTranslatePros.length);

  let prosDone = 0;
  for (const t of toTranslatePros) {
    const batch = t.pros.slice(0, 15);
    const translated = await translateBatch(batch, key, 'pros');
    if (translated && translated.length === batch.length) {
      await s.from('tools').update({pros_es: translated}).eq('id', t.id);
      prosDone++;
      console.log(`  ✓ ${t.name}`);
    } else {
      console.log(`  ✗ ${t.name}`);
    }
    await new Promise(r => setTimeout(r, 1500));
  }
  console.log('[pros] Listo:', prosDone, '/', toTranslatePros.length);

  // Buscar tools con cons copiados EN
  const {data: consTools} = await s.from('tools')
    .select('id,name,cons,cons_es')
    .not('cons','is',null)
    .not('cons_es','is',null);

  const toTranslateCons = consTools.filter(t =>
    JSON.stringify(t.cons_es) === JSON.stringify(t.cons)
  );
  console.log('[cons] Por traducir:', toTranslateCons.length);

  let consDone = 0;
  for (const t of toTranslateCons) {
    const batch = t.cons.slice(0, 15);
    const translated = await translateBatch(batch, key, 'cons');
    if (translated && translated.length === batch.length) {
      await s.from('tools').update({cons_es: translated}).eq('id', t.id);
      consDone++;
      console.log(`  ✓ ${t.name}`);
    } else {
      console.log(`  ✗ ${t.name}`);
    }
    await new Promise(r => setTimeout(r, 1500));
  }
  console.log('[cons] Listo:', consDone, '/', toTranslateCons.length);
  console.log('\nTotal: pros', prosDone, '| cons', consDone);
}

main().catch(e => {console.error(e.message); process.exit(1);});

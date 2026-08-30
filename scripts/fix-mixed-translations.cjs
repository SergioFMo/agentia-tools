#!/usr/bin/env node
/**
 * fix-mixed-translations.cjs — MiniMax
 * Detecta items individuales en arrays pros_es/cons_es que siguen en inglés
 * y los re-traduce al español.
 */
const fs = require('fs');
const path = require('path');
const os = require('os');

const BASE_URL = 'https://api.minimax.io/anthropic/v1';
const MODEL   = 'MiniMax-Text-01';
const BATCH   = 25;
const PAUSE   = 600;
const MAX_RETRIES = 3;
const RETRY_DELAY  = 2000;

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

function looksEnglish(s) {
  if (!s || typeof s !== 'string') return false;
  const enWords = [' the ', ' is ', ' and ', ' to ', ' of ', ' for ', ' with ',
                    ' in ', ' you ', ' your ', ' can ', ' this ', ' that ',
                    ' by ', ' on ', ' or ', ' an ', ' as ', ' from ', ' will ',
                    ' be ', ' are ', ' it ', ' not ', ' have ', ' has ', ' but ',
                    ' they ', ' their ', ' all ', ' when ', ' which ', ' one '];
  const esWords = [' el ', ' la ', ' los ', ' las ', ' es ', ' está ', ' son ',
                    ' del ', ' al ', ' con ', ' por ', ' para ', ' que ', ' en ',
                    ' un ', ' una ', ' no ', ' lo ', ' como ', ' más ', ' pero '];
  const enCount = enWords.filter(w => s.toLowerCase().includes(w)).length;
  const esCount = esWords.filter(w => s.toLowerCase().includes(w)).length;
  return enCount > esCount;
}

async function translateItems(items) {
  const key = getKey();
  if (!key) throw new Error('No key');

  const numbered = items.map((t, i) => `${i + 1}. ${t}`);
  const prompt = 'You are a professional translator. Translate each item to Spanish. Keep any leading label (like "Benefit:", "Advantage:", "Drawback:", "Issue:") in English but translate the rest. Return ONLY the translations, one per line.\n\n' + numbered.join('\n');

  const response = await fetch(`${BASE_URL}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Api-Key': key,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({ model: MODEL, max_tokens: 512, messages: [{ role: 'user', content: prompt }] })
  });

  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const json = await response.json();
  const content = json.content?.[0]?.text || '';
  return content.trim().split('\n').map(l => l.replace(/^\d+\.\s*/, '').trim()).filter(Boolean);
}

async function main() {
  require('dotenv').config({ path: path.join(__dirname, '..', '.env.local'), override: false });
  const { createClient } = require('@supabase/supabase-js');
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

  console.log('[fix-mixed-translations] Cargando tools...');

  // Fetch all tools with pros/cons
  const { data: tools, error } = await supabase
    .from('tools')
    .select('id, name, pros, pros_es, cons, cons_es')
    .or('pros_es.neq.null,cons_es.neq.null');

  if (error) { console.error('DB Error:', error.message); process.exit(1); }
  console.log(`Tools con pros_es o cons_es: ${tools.length}\n`);

  let prosFixed = 0, consFixed = 0, errors = 0;
  let totalToolsPros = 0, totalToolsCons = 0;

  for (const tool of tools) {
    const pros = tool.pros || [];
    const prosEs = tool.pros_es || [];
    const cons = tool.cons || [];
    const consEs = tool.cons_es || [];

    let needsProsFix = false;
    const prosNeedsTranslate = [];

    // Check pros_es items that look English
    for (let i = 0; i < (prosEs.length > pros.length ? pros.length : prosEs.length); i++) {
      if (prosEs[i] && looksEnglish(prosEs[i])) {
        needsProsFix = true;
        // Translate the original (pros[i]) not the English prosEs[i]
        if (pros[i]) prosNeedsTranslate.push({ idx: i, original: pros[i] });
      }
    }

    if (needsProsFix && prosNeedsTranslate.length > 0) {
      totalToolsPros++;
      const texts = prosNeedsTranslate.map(p => p.original);
      process.stdout.write(`[pros] ${tool.name.substring(0, 28)}: ${texts.length} items → `);
      try {
        const translated = await translateItems(texts);
        if (translated.length === texts.length) {
          const newProsEs = [...prosEs];
          prosNeedsTranslate.forEach((p, j) => { newProsEs[p.idx] = translated[j]; });
          const { error: upErr } = await supabase.from('tools').update({ pros_es: newProsEs }).eq('id', tool.id);
          if (upErr) throw new Error(upErr.message);
          process.stdout.write(`✓ ${translated.length}\n`);
          prosFixed++;
        } else {
          console.log(`⚠ count mismatch`);
        }
      } catch (e) {
        console.log(`✗ ${e.message.substring(0, 50)}`);
        errors++;
      }
      await new Promise(r => setTimeout(r, PAUSE));
    }

    let needsConsFix = false;
    const consNeedsTranslate = [];

    for (let i = 0; i < (consEs.length > cons.length ? cons.length : consEs.length); i++) {
      if (consEs[i] && looksEnglish(consEs[i])) {
        needsConsFix = true;
        if (cons[i]) consNeedsTranslate.push({ idx: i, original: cons[i] });
      }
    }

    if (needsConsFix && consNeedsTranslate.length > 0) {
      totalToolsCons++;
      const texts = consNeedsTranslate.map(c => c.original);
      process.stdout.write(`[cons] ${tool.name.substring(0, 28)}: ${texts.length} items → `);
      try {
        const translated = await translateItems(texts);
        if (translated.length === texts.length) {
          const newConsEs = [...consEs];
          consNeedsTranslate.forEach((c, j) => { newConsEs[c.idx] = translated[j]; });
          const { error: upErr } = await supabase.from('tools').update({ cons_es: newConsEs }).eq('id', tool.id);
          if (upErr) throw new Error(upErr.message);
          process.stdout.write(`✓ ${translated.length}\n`);
          consFixed++;
        } else {
          console.log(`⚠ count mismatch`);
        }
      } catch (e) {
        console.log(`✗ ${e.message.substring(0, 50)}`);
        errors++;
      }
      await new Promise(r => setTimeout(r, PAUSE));
    }
  }

  console.log(`\n[fix-mixed-translations] pros fixed: ${prosFixed} tools | cons fixed: ${consFixed} tools | errors: ${errors}`);
}

main().catch(e => { console.error(e); process.exit(1); });

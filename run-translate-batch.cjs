#!/usr/bin/env node
/**
 * run-translate-batch.cjs
 * Combined translation workflow:
 * 1. Fetch next batch of untranslated tools from Supabase
 * 2. Translate using MiniMax-M2.7 API
 * 3. Update Supabase with translations
 * 4. Save LAST_ID
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '/Volumes/Synaptia Storage/synaptia-projects-smb/agentia-tools/frontend/.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const BATCH_SIZE = 20;
const LAST_ID_FILE = '/Volumes/Synaptia Storage/synaptia-projects-smb/agentia-tools/frontend/.last_translate_id';
const MINIMAX_KEY = require('child_process').execSync('grep MINIMAX_API_KEY ~/.hermes/.env 2>/dev/null | cut -d= -f2 | tr -d "\\r"').toString().trim();

let lastId = '';
try {
  if (require('fs').existsSync(LAST_ID_FILE)) {
    lastId = require('fs').readFileSync(LAST_ID_FILE, 'utf8').trim();
  }
} catch (e) {}

// Fetch next batch of untranslated tools
// FIX 2026-08-27 v2: paginar por id no sirve para tools NUEVAS (UUID aleatorio,
// quedan fuera de la primera página). Escaneo completo de slug+description_es
// (2 columnas, barato) y filtrado en JS; luego fetch completo solo del lote.
async function getNextBatch() {
  // 1. escanear todo el catálogo en busca de pendientes
  const pend = [];
  let offset = 0;
  while (true) {
    const { data } = await supabase
      .from('tools')
      .select('id,description_es')
      .order('id', { ascending: true })
      .range(offset, offset + 999);
    if (!data || !data.length) break;
    for (const t of data) {
      const d = t.description_es || '';
      if (!/[áéíóúüñ]/i.test(d)) pend.push(t.id); // NULL, vacío o sin acentos
    }
    if (data.length < 1000) break;
    offset += 1000;
  }
  if (!pend.length) return [];

  // 2. fetch completo del primer lote
  const lote = pend.slice(0, BATCH_SIZE);
  const { data: full } = await supabase
    .from('tools')
    .select('id,name,description,features')
    .in('id', lote);
  return full || [];
}

// Update a tool with Spanish translation
async function updateTool(id, description_es, features_es) {
  return supabase.from('tools').update({
    description_es,
    features_es,
    updated_at: new Date().toISOString()
  }).eq('id', id);
}

// Save last processed ID
function saveLastId(id) {
  require('fs').writeFileSync(LAST_ID_FILE, id);
}

// Build translation prompt
function buildPrompt(tools) {
  const list = tools.map((t, i) => {
    const features = Array.isArray(t.features) ? t.features.join('\n') : (t.features || '');
    return `${i+1}. ID: ${t.id}\nName: ${t.name}\nDescription: "${(t.description || '')}"\nFeatures:\n${features}`;
  }).join('\n\n');

  return `Translate these ${tools.length} tools to Spanish. Return ONLY a JSON array with objects: id, description_es (2-3 sentence Spanish description with proper accents áéíóúüñ), features_es (array of Spanish feature strings with same count as original). Use natural professional Spanish.\n\n${list}\n\nReturn ONLY the JSON array.`;
}

async function main() {
  console.log('Fetching untranslated tools...');
  const tools = await getNextBatch();

  if (tools.length === 0) {
    require('fs').writeFileSync(LAST_ID_FILE, '');
    console.log('All tools translated! Resetting.');
    return;
  }

  console.log(`Got ${tools.length} tools to translate`);
  console.log('Tools:', tools.map(t => t.name).join(', '));

  // Call MiniMax-M2.7 via API
  const response = await fetch('https://api.minimax.io/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${MINIMAX_KEY}`
    },
    body: JSON.stringify({
      model: 'MiniMax-M2.7-highspeed',
      messages: [
        { role: 'user', content: buildPrompt(tools) }
      ],
      temperature: 0.3,
      max_tokens: 8000
    })
  });

  if (!response.ok) {
    const err = await response.text();
    console.error('MiniMax API error:', response.status, err);
    return;
  }

  const data = await response.json();
  // FIX 2026-08-27: MiniMax-M2.7 envuelve la respuesta en <think>...</think>
  // y a veces deja el JSON tras </answer>. Limpiar ANTES de extraer el array.
  const content = (data.choices?.[0]?.message?.content || '')
    .replace(/<think>[\s\S]*?<\/think>/g, '')
    .replace(/<\/?answer>/g, '')
    .trim();

  // Parse JSON from response
  let translations;
  try {
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      translations = JSON.parse(jsonMatch[0]);
    } else {
      throw new Error('No JSON array found');
    }
  } catch (e) {
    console.error('Failed to parse translations:', e.message);
    console.error('Raw content:', content.substring(0, 500));
    return;
  }

  // Update database
  let success = 0, errors = 0;
  for (const t of translations) {
    const { error } = await updateTool(t.id, t.description_es, t.features_es);
    if (error) {
      console.log('ERROR:', t.id.substring(0, 8), error.message);
      errors++;
    } else {
      success++;
    }
  }

  // Save last ID
  saveLastId(tools[tools.length - 1].id);

  console.log(`\n✅ Success: ${success}, Errors: ${errors}`);
  console.log(`Last ID saved: ${tools[tools.length - 1].id}`);
}

main().catch(console.error);

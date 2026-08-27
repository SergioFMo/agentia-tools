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

const BATCH_SIZE = 3; // multi-campo ES: MiniMax piensa mucho; 3 tools ≈ seguro bajo 16k tokens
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
// quedan fuera de la primera página). Escaneo completo de id+campos ES
// y filtrado en JS; luego fetch completo solo del lote.
// v3: un tool está pendiente si description_es sin acentos O features_es vacía
// teniendo features EN (campos nuevos del sync completo).
async function getNextBatch() {
  // 1. escanear todo el catálogo en busca de pendientes
  const pend = [];
  let offset = 0;
  while (true) {
    const { data } = await supabase
      .from('tools')
      .select('id,description_es,features,features_es')
      .order('id', { ascending: true })
      .range(offset, offset + 999);
    if (!data || !data.length) break;
    for (const t of data) {
      const d = t.description_es || '';
      const descPend = !/[áéíóúüñ]/i.test(d);
      const featPend = Array.isArray(t.features) && t.features.length > 0 &&
                       (!Array.isArray(t.features_es) || t.features_es.length === 0);
      if (descPend || featPend) pend.push(t.id);
    }
    if (data.length < 1000) break;
    offset += 1000;
  }
  if (!pend.length) return [];

  // 2. fetch completo del primer lote
  const lote = pend.slice(0, BATCH_SIZE);
  const { data: full } = await supabase
    .from('tools')
    .select('id,name,description,features,pros,cons,use_cases,tagline')
    .in('id', lote);
  return full || [];
}

// Update a tool with Spanish translation (TODOS los campos ES)
async function updateTool(id, es) {
  const patch = { updated_at: new Date().toISOString() };
  if (es.description_es) patch.description_es = es.description_es;
  if (Array.isArray(es.features_es) && es.features_es.length) patch.features_es = es.features_es;
  if (Array.isArray(es.pros_es) && es.pros_es.length) patch.pros_es = es.pros_es;
  if (Array.isArray(es.cons_es) && es.cons_es.length) patch.cons_es = es.cons_es;
  if (Array.isArray(es.use_cases_es) && es.use_cases_es.length) patch.use_cases_es = es.use_cases_es;
  if (es.tagline_es) patch.tagline_es = String(es.tagline_es).slice(0, 490);
  if (es.long_description_es) patch.long_description_es = es.long_description_es;
  if (es.target_audience_es) patch.target_audience_es = String(es.target_audience_es).slice(490);
  return supabase.from('tools').update(patch).eq('id', id);
}

// Save last processed ID
function saveLastId(id) {
  require('fs').writeFileSync(LAST_ID_FILE, id);
}

// Build translation prompt — TODOS los campos
function buildPrompt(tools) {
  const list = tools.map((t, i) => {
    const arr = (a) => Array.isArray(a) ? a.join('\n') : (a || '');
    return `${i+1}. ID: ${t.id}
Name: ${t.name}
Tagline: "${t.tagline || ''}"
Description: "${(t.description || '')}"
Features:
${arr(t.features)}
Pros:
${arr(t.pros)}
Cons:
${arr(t.cons)}
Use Cases:
${arr(t.use_cases)}`;
  }).join('\n\n');

  return `Translate these ${tools.length} AI tools to Spanish (professional, natural, with accents áéíóúüñ). Return ONLY a JSON array, one object per tool with: id, tagline_es (short tagline), description_es (2-3 sentences), long_description_es (3-5 sentences expanding the description), target_audience_es (who it's for, one phrase), features_es (array, same count as English features; empty array if none), pros_es (array same count; empty if none), cons_es (array same count; empty if none), use_cases_es (array same count; empty if none). Omit nothing, translate every non-empty field.

${list}

Return ONLY the JSON array.`;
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
      max_tokens: 16000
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
  const rawContent = data.choices?.[0]?.message?.content || '';
  const finishReason = data.choices?.[0]?.finish_reason || 'unknown';
  console.log(`Modelo respondió: ${rawContent.length} chars, finish_reason=${finishReason}`);
  if (finishReason === 'length') {
    console.error('✗ Respuesta cortada por max_tokens — reducir BATCH_SIZE');
    return;
  }
  if (!rawContent.trim()) {
    console.error('✗ Respuesta vacía del modelo — reintentar en el próximo run');
    return;
  }
  const content = rawContent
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
    const { error } = await updateTool(t.id, t);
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

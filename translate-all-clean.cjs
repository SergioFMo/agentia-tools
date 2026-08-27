/**
 * translate-all-clean.cjs
 *
 * Traduce TODOS los campos description_es, features_es, pros_es, cons_es
 * desde los campos EN originales. Sin skip, sin detección heurística.
 * Solo re-traduce desde source EN → ES limpio.
 *
 * Uso: node translate-all-clean.cjs
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const https = require('https');

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const Z_AI_KEY = process.env.Z_AI_API_KEY;
const Z_AI_MODEL = 'glm-4.7-flash';

const BATCH_SIZE = 10;
const BATCH_DELAY_MS = 3500;

if (!Z_AI_KEY) { console.error('❌ Z_AI_API_KEY missing'); process.exit(1); }

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// ─── Z.ai translation ─────────────────────────────────────────────────────────
function zaiTranslate(text) {
  return new Promise((resolve) => {
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      resolve(text); return;
    }
    const truncated = text.length > 2800 ? text.substring(0, 2800) + '...' : text;
    const body = JSON.stringify({
      model: Z_AI_MODEL,
      messages: [
        { role: 'system', content: 'Traduce el siguiente texto al español de forma natural y profesional. Devuelve SOLO la traducción, sin explicaciones.' },
        { role: 'user', content: truncated }
      ],
      temperature: 0.3,
      max_tokens: 3500,
      reasoning_effort: 'off'
    });
    const options = {
      hostname: 'api.z.ai', port: 443,
      path: '/api/paas/v4/chat/completions', method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Z_AI_KEY}`,
        'Content-Length': Buffer.byteLength(body)
      }
    };
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          const choice = parsed.choices?.[0];
          const content = choice?.message?.content?.trim() || '';
          // glm-4.7-flash reasoning models: when finish_reason='length', content is empty
          // and the actual response is in reasoning_content
          const translated = content || choice?.message?.reasoning_content?.trim() || text;
          resolve(translated);
        } catch { resolve(text); }
      });
    });
    req.on('error', () => resolve(text));
    req.setTimeout(20000, () => { req.destroy(); resolve(text); });
    req.write(body);
    req.end();
  });
}

async function zaiTranslateArray(items) {
  if (!Array.isArray(items) || items.length === 0) return items;
  const joined = items.join('\n###\n');
  const translated = await zaiTranslate(joined);
  const parts = translated.split('\n###\n').map(s => s.trim()).filter(Boolean);
  return parts.length >= items.length ? parts : [...parts, ...items.slice(parts.length)];
}

// ─── Translate one tool ───────────────────────────────────────────────────────
async function translateTool(tool) {
  const [descT, featuresT, prosT, consT, bestForT] = await Promise.all([
    tool.description ? zaiTranslate(tool.description) : Promise.resolve(''),
    zaiTranslateArray(tool.features || []),
    zaiTranslateArray(tool.pros || []),
    zaiTranslateArray(tool.cons || []),
    tool.best_for ? zaiTranslate(tool.best_for) : Promise.resolve(''),
  ]);
  return {
    description_es: descT,
    features_es: featuresT,
    pros_es: prosT,
    cons_es: consT,
    best_for_es: bestForT,
  };
}

// ─── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  console.log('🚀 TRADUCCIÓN LIMPIA — todos los tools EN→ES\n');

  // Fetch all tools
  console.log('📡 Fetching all tools...');
  const { data: tools, error } = await supabase
    .from('tools')
    .select('id, name, description, features, pros, cons, best_for')
    .order('id');

  if (error) { console.error('❌ Fetch error:', error.message); process.exit(1); }
  console.log(`✅ Total tools: ${tools.length}\n`);

  let updated = 0, errors = 0;

  for (let i = 0; i < tools.length; i += BATCH_SIZE) {
    const batch = tools.slice(i, i + BATCH_SIZE);
    const batchNum = Math.floor(i / BATCH_SIZE) + 1;
    const totalBatches = Math.ceil(tools.length / BATCH_SIZE);

    console.log(`\n── Batch ${batchNum}/${totalBatches} (${batch.length} tools) ──`);

    const results = await Promise.all(batch.map(async (tool) => {
      process.stdout.write(`  🔄 ${tool.name}... `);
      try {
        const updates = await translateTool(tool);
        const { error: updErr } = await supabase
          .from('tools')
          .update(updates)
          .eq('id', tool.id);
        if (updErr) { console.log(`❌ DB: ${updErr.message}`); return { error: true }; }
        console.log(`✅ [description_es, features_es, pros_es, cons_es, best_for_es]`);
        return { updated: true };
      } catch (err) {
        console.log(`❌ ${err.message}`); return { error: true };
      }
    }));

    for (const r of results) { if (r.updated) updated++; if (r.error) errors++; }

    if (i + BATCH_SIZE < tools.length) {
      process.stdout.write(`  ⏳ Resting ${BATCH_DELAY_MS}ms...\n`);
      await new Promise(r => setTimeout(r, BATCH_DELAY_MS));
    }
  }

  console.log('\n═══════════════════════════════════════');
  console.log(`🏁 Done!`);
  console.log(`   Updated: ${updated}`);
  console.log(`   Errors:  ${errors}`);
  console.log('═══════════════════════════════════════\n');
}

main().catch(console.error);
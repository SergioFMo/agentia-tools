/**
 * translate-all-to-es.cjs
 *
 * Translates ALL 1335 tools from English → Real Spanish and saves to DB.
 * Uses Z.ai (glm-4.7-flash) for translation.
 * Processes in batches to respect rate limits.
 *
 * Usage: node translate-all-to-es.cjs
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const https = require('https');

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const Z_AI_KEY = process.env.Z_AI_API_KEY;
const Z_AI_MODEL = 'glm-4.7-flash';

const BATCH_SIZE = 10;        // tools per batch (rate-limit safe)
const BATCH_DELAY_MS = 3000;  // ms between batches

if (!Z_AI_KEY) { console.error('❌ Z_AI_API_KEY missing'); process.exit(1); }
if (!SUPABASE_KEY) { console.error('❌ SUPABASE_SERVICE_ROLE_KEY missing'); process.exit(1); }

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// ─── Z.ai translation ─────────────────────────────────────────────────────────
function zaiTranslate(text, fieldName = '') {
  return new Promise((resolve) => {
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      resolve(text); return;
    }
    const truncated = text.length > 2800 ? text.substring(0, 2800) + '...' : text;
    const body = JSON.stringify({
      model: Z_AI_MODEL,
      messages: [
        { role: 'system', content: 'Traduce el siguiente texto al español de forma natural y profesional. Devuelve SOLO la traducción, sin explicaciones ni comentarios adicionales.' },
        { role: 'user', content: truncated }
      ],
      temperature: 0.3,
      max_tokens: 2048
    });

    const options = {
      hostname: 'api.z.ai', port: 443,
      path: '/api/paas/v4/chat/completions',
      method: 'POST',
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
          resolve(parsed.choices?.[0]?.message?.content?.trim() || text);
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

// ─── Translate one tool's fields ─────────────────────────────────────────────
async function translateTool(tool) {
  const scalarFields = [
    { en: 'description', es: 'description_es' },
    { en: 'best_for',  es: 'best_for_es'    },
  ];
  const arrayFields = [
    { en: 'features', es: 'features_es' },
    { en: 'pros',     es: 'pros_es'     },
    { en: 'cons',     es: 'cons_es'     },
  ];

  const updates = {};
  const p = [];

  for (const { en, es } of scalarFields) {
    if (tool[en]) p.push(zaiTranslate(tool[en]).then(t => { updates[es] = t; }));
  }
  for (const { en, es } of arrayFields) {
    const arr = Array.isArray(tool[en]) ? tool[en] : [];
    if (arr.length > 0) p.push(zaiTranslateArray(arr).then(t => { updates[es] = t; }));
  }

  await Promise.all(p);
  return updates;
}

// ─── Check if DB has real Spanish (not garbled) ───────────────────────────────
function looksLikeRealSpanish(text) {
  if (!text || typeof text !== 'string') return false;
  // If text starts with an English pattern and contains Spanish accents → garbled, not real Spanish
  const startsWithEnglish = /^(ChatGPT is|Replit is|It is|This is|For |A |An |The |With |Using |Using |Using |Herra)/i.test(text);
  if (startsWithEnglish && /[áéíóúñ]/i.test(text)) return false; // garbled mixed text
  // Real Spanish: has 3+ distinct accent chars OR (2+ Spanish patterns + 2+ distinct accents)
  const accents = [...new Set(text.match(/[áéíóúñü]/gi) || [])].length;
  const patterns = (text.match(/\b(el|la|los|las|un|una|es|son|para|con|por|del|que|una|los|del|las)\b/gi) || []).length;
  return accents >= 3 || (patterns >= 2 && accents >= 2);
}

// ─── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  console.log('🚀 TRANSLATE ALL 1335 TOOLS → Spanish DB\n');

  // Fetch all tools (only existing columns)
  console.log('📡 Fetching all tools...');
  const { data: tools, error } = await supabase
    .from('tools')
    .select('id, name, description, description_es, features, features_es, pros, pros_es, cons, cons_es, best_for, best_for_es')
    .order('id');

  if (error) { console.error('❌ Fetch error:', error.message); process.exit(1); }
  console.log(`✅ Total tools: ${tools.length}\n`);

  // Count how many need translation
  let needsTranslation = 0;
  for (const t of tools) {
    if (!looksLikeRealSpanish(t.description_es) ||
        !Array.isArray(t.features_es) || t.features_es.length === 0 ||
        !Array.isArray(t.pros_es) || t.pros_es.length === 0 ||
        !Array.isArray(t.cons_es) || t.cons_es.length === 0) {
      needsTranslation++;
    }
  }
  console.log(`📊 Need translation: ${needsTranslation} tools\n`);

  let processed = 0, updated = 0, errors = 0, skipped = 0;

  for (let i = 0; i < tools.length; i += BATCH_SIZE) {
    const batch = tools.slice(i, i + BATCH_SIZE);
    const batchNum = Math.floor(i / BATCH_SIZE) + 1;
    const totalBatches = Math.ceil(tools.length / BATCH_SIZE);

    console.log(`\n── Batch ${batchNum}/${totalBatches} (${batch.length} tools) ──`);

    const results = await Promise.all(batch.map(async (tool) => {
      // Skip if already has real Spanish
      if (looksLikeRealSpanish(tool.description_es) &&
          Array.isArray(tool.features_es) && tool.features_es.length > 0 &&
          Array.isArray(tool.pros_es) && tool.pros_es.length > 0 &&
          Array.isArray(tool.cons_es) && tool.cons_es.length > 0) {
        process.stdout.write(`  ⏭️  ${tool.name} (already has real ES)\n`);
        skipped++;
        return { tool, updates: null };
      }

      process.stdout.write(`  🔄 ${tool.name}... `);
      try {
        const updates = await translateTool(tool);
        if (Object.keys(updates).length === 0) {
          console.log('⏭️ nothing to translate');
          skipped++;
          return { tool };
        }
        const { error: updErr } = await supabase
          .from('tools')
          .update(updates)
          .eq('id', tool.id);
        if (updErr) { console.log(`❌ DB: ${updErr.message}`); return { tool, error: true }; }
        console.log(`✅ [${Object.keys(updates).join(', ')}]`);
        return { tool, updates };
      } catch (err) {
        console.log(`❌ ${err.message}`);
        return { tool, error: true };
      }
    }));

    for (const r of results) {
      processed++;
      if (r.updates) updated++;
      if (r.error) errors++;
    }

    if (i + BATCH_SIZE < tools.length) {
      process.stdout.write(`  ⏳ Resting ${BATCH_DELAY_MS}ms...\n`);
      await new Promise(r => setTimeout(r, BATCH_DELAY_MS));
    }
  }

  console.log('\n═══════════════════════════════════════');
  console.log(`🏁 Done!`);
  console.log(`   Total:     ${processed}`);
  console.log(`   Updated:   ${updated}`);
  console.log(`   Skipped:   ${skipped}`);
  console.log(`   Errors:    ${errors}`);
  console.log('═══════════════════════════════════════\n');
}

main().catch(console.error);
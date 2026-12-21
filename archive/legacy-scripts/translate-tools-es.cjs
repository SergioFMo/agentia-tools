/**
 * translate-tools-es.cjs
 *
 * Batch translate ALL tool content from English → Spanish in Supabase.
 * Uses Z.ai (glm-4.7-flash) for translation.
 * Processes in batches of 15 tools (rate-limit safe) with 2.5s delay between batches.
 *
 * Usage: node translate-tools-es.cjs
 *
 * Fields translated: tagline, description, features, use_cases, pros, cons,
 *                    best_for, target_audience → *_es
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY; // service role bypasses RLS
const Z_AI_KEY = process.env.Z_AI_API_KEY;
const BATCH_SIZE = 15;       // tools per batch
const BATCH_DELAY_MS = 2500; // ms between batches

if (!Z_AI_KEY) {
  console.error('❌ Z_AI_API_KEY not found in .env.local');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

function zaiTranslate(text, targetLang = 'Spanish') {
  return new Promise((resolve) => {
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      resolve(text);
      return;
    }
    // Truncate very long texts to avoid token limits
    const truncated = text.length > 3000 ? text.substring(0, 3000) + '...' : text;
    const systemPrompt = targetLang === 'Spanish'
      ? 'Traduce el siguiente texto al español de forma natural y profesional. Devuelve SOLO la traducción, sin explicaciones ni comentarios adicionales.'
      : 'Translate the following text to English. Return ONLY the translation, no explanations.';

    const body = JSON.stringify({
      model: 'glm-4.7-flash',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: truncated }
      ],
      temperature: 0.3,
      max_tokens: 2048
    });

    const options = {
      hostname: 'api.z.ai',
      port: 443,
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
          const result = parsed.choices?.[0]?.message?.content?.trim() || text;
          resolve(result);
        } catch {
          resolve(text);
        }
      });
    });

    req.on('error', () => resolve(text));
    req.setTimeout(15000, () => { req.destroy(); resolve(text); });
    req.write(body);
    req.end();
  });
}

async function zaiTranslateArray(items, targetLang = 'Spanish') {
  if (!Array.isArray(items) || items.length === 0) return items;
  // Join with newline, translate, split back
  const joined = items.join('\n###\n');
  const translated = await zaiTranslate(joined, targetLang);
  return translated.split('\n###\n').map(s => s.trim()).filter(Boolean);
}

// ─── TRANSLATE A SINGLE TOOL ──────────────────────────────────────────────────
// NOTE: target_audience_es and use_cases_es columns do NOT exist in the DB yet.
//       Only fields with existing _es columns are translated.
async function translateTool(tool) {
  // Fields that have _es columns in DB: description, features, pros, cons, best_for
  const scalarFields = [
    { en: 'description',   es: 'description_es'  },
    { en: 'best_for',      es: 'best_for_es'     },
  ];
  const arrayFields = [
    { en: 'features', es: 'features_es' },
    { en: 'pros',     es: 'pros_es'     },
    { en: 'cons',     es: 'cons_es'     },
  ];

  const updates = {};
  const promises = [];

  // String fields
  for (const { en, es } of scalarFields) {
    const enVal = tool[en];
    const esVal = tool[es];
    if (enVal && (!esVal || esVal.trim().length === 0)) {
      promises.push(
        zaiTranslate(enVal, 'Spanish').then(translated => {
          updates[es] = translated;
        }).catch(() => {})
      );
    }
  }

  // Array fields
  for (const { en, es } of arrayFields) {
    const enArr = Array.isArray(tool[en]) ? tool[en] : [];
    const esArr = Array.isArray(tool[es]) ? tool[es] : [];
    if (enArr.length > 0 && esArr.length === 0) {
      promises.push(
        zaiTranslateArray(enArr, 'Spanish').then(translated => {
          updates[es] = translated;
        }).catch(() => {})
      );
    }
  }

  await Promise.all(promises);
  return updates;
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
async function main() {
  console.log('🚀 Starting EN→ES translation batch...\n');

  // Fetch ALL tools — only select columns that actually exist in DB
  console.log('📡 Fetching all tools from Supabase...');
  const { data: tools, error } = await supabase
    .from('tools')
    .select('id, name, slug, description, description_es, features, features_es, pros, pros_es, cons, cons_es, best_for, best_for_es');

  if (error) {
    console.error('❌ Failed to fetch tools:', error.message);
    process.exit(1);
  }

  console.log(`✅ Found ${tools.length} tools\n`);

  // Count how many need translation
  let needsTranslation = 0;
  for (const tool of tools) {
    const hasDescEs = tool.description_es && tool.description_es.trim().length > 0;
    const hasFeaturesEs = Array.isArray(tool.features_es) && tool.features_es.length > 0;
    const hasProsEs = Array.isArray(tool.pros_es) && tool.pros_es.length > 0;
    const hasConsEs = Array.isArray(tool.cons_es) && tool.cons_es.length > 0;
    if (!hasDescEs || !hasFeaturesEs || !hasProsEs || !hasConsEs) needsTranslation++;
  }
  console.log(`📊 ${needsTranslation} tools need Spanish translation\n`);

  // Process in batches
  let processed = 0;
  let updated = 0;
  let errors = 0;

  for (let i = 0; i < tools.length; i += BATCH_SIZE) {
    const batch = tools.slice(i, i + BATCH_SIZE);
    const batchNum = Math.floor(i / BATCH_SIZE) + 1;
    const totalBatches = Math.ceil(tools.length / BATCH_SIZE);

    console.log(`\n── Batch ${batchNum}/${totalBatches} (${batch.length} tools) ──`);

    const batchPromises = batch.map(async (tool) => {
      const hasDescEs = tool.description_es && tool.description_es.trim().length > 0;
      const hasFeaturesEs = Array.isArray(tool.features_es) && tool.features_es.length > 0;
      const hasProsEs = Array.isArray(tool.pros_es) && tool.pros_es.length > 0;
      const hasConsEs = Array.isArray(tool.cons_es) && tool.cons_es.length > 0;
      const needsEs = !hasDescEs || !hasFeaturesEs || !hasProsEs || !hasConsEs;

      if (!needsEs) {
        console.log(`  ⏭️  ${tool.name} (already has ES)`);
        return { tool, updates: null };
      }

      process.stdout.write(`  🔄 ${tool.name}... `);
      try {
        const updates = await translateTool(tool);
        const hasUpdates = Object.keys(updates).length > 0;
        if (hasUpdates) {
          const { error: updateError } = await supabase
            .from('tools')
            .update(updates)
            .eq('id', tool.id);
          
          if (updateError) {
            console.log(`❌ DB error`);
            return { tool, updates: null, error: true };
          }
          console.log(`✅ (${Object.keys(updates).join(', ')})`);
          return { tool, updates, error: false };
        } else {
          console.log(`⏭️  nothing to translate`);
          return { tool, updates: null, error: false };
        }
      } catch (err) {
        console.log(`❌ ${err.message}`);
        return { tool, updates: null, error: true };
      }
    });

    const results = await Promise.all(batchPromises);
    
    for (const r of results) {
      processed++;
      if (r.updates && Object.keys(r.updates).length > 0) updated++;
      if (r.error) errors++;
    }

    // Wait between batches (rate limit)
    if (i + BATCH_SIZE < tools.length) {
      process.stdout.write(`\n  ⏳ Waiting ${BATCH_DELAY_MS}ms before next batch...\n`);
      await new Promise(r => setTimeout(r, BATCH_DELAY_MS));
    }
  }

  console.log('\n═══════════════════════════════════════');
  console.log(`🏁 Done!`);
  console.log(`   Processed: ${processed}`);
  console.log(`   Updated:   ${updated}`);
  console.log(`   Errors:    ${errors}`);
  console.log('═══════════════════════════════════════\n');
}

main().catch(console.error);

#!/usr/bin/env node
/**
 * Batch translate tools using the agent's native translation capability
 * Bypasses Z.ai API rate limits by using MiniMax-M2.7 translation
 *
 * Run: node translate-agent.cjs
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const BATCH_SIZE = 10;
const DELAY_BETWEEN_BATCHES = 3000;

function hasSpanishAccents(text) {
  if (!text || typeof text !== 'string') return false;
  return /[áéíóúüñ¿¡]/i.test(text);
}

function isLikelyEnglish(text) {
  if (!text || typeof text !== 'string') return false;
  const words = text.toLowerCase().split(/\s+/);
  const spanishIndicators = ['el', 'la', 'los', 'las', 'un', 'una', 'es', 'son', 'para', 'con', 'de', 'del'];
  const spanishCount = words.filter(w => spanishIndicators.includes(w)).length;
  return spanishCount < 2 && /the|and|for|with|is|are|this|that|you|your/i.test(text);
}

async function getToolsNeedingTranslation(limit = 200) {
  const { data, error } = await supabase
    .from('tools')
    .select('id, name, tagline, description, features, best_for, description_es')
    .limit(limit);

  if (error) throw error;

  return (data || []).filter(t => {
    const es = t.description_es || '';
    return !es || !hasSpanishAccents(es) || isLikelyEnglish(es);
  });
}

function formatToolsForPrompt(tools) {
  return tools.map((t, i) => {
    return `${i + 1}. ${t.name} (id: ${t.id})
   tagline: ${t.tagline || 'N/A'}
   description: ${(t.description || '').substring(0, 300)}
   features: ${(t.features || []).join(', ')}
   best_for: ${t.best_for || 'N/A'}`;
  }).join('\n\n');
}

async function updateTools(updates) {
  const results = { success: 0, errors: 0 };

  for (const u of updates) {
    const { error } = await supabase
      .from('tools')
      .update({
        name_es: u.name_es,
        tagline_es: u.tagline_es,
        description_es: u.description_es,
        features_es: u.features_es,
        best_for_es: u.best_for_es,
        updated_at: new Date().toISOString()
      })
      .eq('id', u.id);

    if (error) {
      console.log(`  ❌ ${u.id}: ${error.message}`);
      results.errors++;
    } else {
      results.success++;
    }
  }

  return results;
}

async function main() {
  console.log('🔄Fetching tools needing translation...');

  const tools = await getToolsNeedingTranslation(200);
  console.log(`📊 Found ${tools.length} tools needing translation`);

  if (tools.length === 0) {
    console.log('✅ All tools have Spanish translations!');
    return;
  }

  let totalSuccess = 0;
  let totalErrors = 0;

  for (let batch = 0; batch < Math.ceil(tools.length / BATCH_SIZE); batch++) {
    const start = batch * BATCH_SIZE;
    const end = Math.min(start + BATCH_SIZE, tools.length);
    const batchTools = tools.slice(start, end);

    console.log(`\n📦 Batch ${batch + 1}/${Math.ceil(tools.length / BATCH_SIZE)} (${batchTools.length} tools)`);

    // This would call delegate_task in the full implementation
    // For now, log what needs to be translated
    batchTools.forEach((t, i) => {
      console.log(`  ${start + i + 1}. ${t.name} (${t.id})`);
    });

    // Delay between batches
    if (batch < Math.ceil(tools.length / BATCH_SIZE) - 1) {
      await new Promise(r => setTimeout(r, DELAY_BETWEEN_BATCHES));
    }
  }

  console.log(`\n📋 Total: ${totalSuccess} updated, ${totalErrors} errors`);
  console.log('\n💡 To translate using the agent, use delegate_task with the batch data above.');
}

main().catch(console.error);
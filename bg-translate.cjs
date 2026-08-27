#!/usr/bin/env node
/**
 * Background translation job using MiniMax-M2.7
 * Translates tool description and features from English to Spanish
 * Writes results to a JSON file for review
 */
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const fs = require('fs');

function hasSpanish(text) { return text && /[áéíóúüñ¿¡]/i.test(text); }

async function getUntranslated(batchSize = 20) {
  const { data } = await supabase
    .from('tools')
    .select('id, name, description, features')
    .order('created_at', { ascending: true });
  
  const untranslated = (data || []).filter(t => !hasSpanish((t.description_es || '')));
  return untranslated.slice(0, batchSize);
}

async function saveProgress(translated) {
  fs.writeFileSync('translation-progress.json', JSON.stringify({ 
    lastRun: new Date().toISOString(), 
    translated 
  }, null, 2));
}

async function main() {
  console.log('=== Background Translation Job ===');
  console.log('Fetching untranslated tools...');
  
  const tools = await getUntranslated(20);
  console.log('Got', tools.length, 'tools to translate');
  
  // Print them in a compact format for the agent
  const output = tools.map(t => ({
    id: t.id,
    name: t.name,
    description: t.description || '',
    features: Array.isArray(t.features) ? t.features.slice(0, 5) : []
  }));
  
  console.log('\n=== TOOLS TO TRANSLATE ===');
  console.log(JSON.stringify(output));
  console.log('\n=== END ===');
  
  // Save for reference
  fs.writeFileSync('pending-translations.json', JSON.stringify(output, null, 2));
  console.log('Saved to pending-translations.json');
}

main().catch(console.error);
#!/usr/bin/env node
/**
 * do_translate.cjs
 * Translates tools using OpenRouter API and updates Supabase
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const FRONTEND_DIR = __dirname;
const LAST_ID_FILE = path.join(FRONTEND_DIR, '.last_translate_id');

const BATCH_SIZE = 20;

async function getNextBatch() {
  let lastId = '';
  try {
    if (fs.existsSync(LAST_ID_FILE)) {
      lastId = fs.readFileSync(LAST_ID_FILE, 'utf8').trim();
    }
  } catch (e) {}

  let query = supabase
    .from('tools')
    .select('id,name,description,features')
    .is('description_es', null)
    .order('id', { ascending: true })
    .limit(BATCH_SIZE);

  if (lastId) {
    query = query.gt('id', lastId);
  }

  const { data } = await query;
  return data || [];
}

async function translateWithOpenRouter(tools) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY not found');
  }

  const prompt = `Translate the following ${tools.length} AI tools to Spanish. For each tool create:
- description_es: 2-3 sentence Spanish description with proper accents (áéíóúüñ)
- features_es: array of Spanish feature strings (same count as original)

Return ONLY a JSON array with objects containing id, description_es, and features_es.
Tools: ${JSON.stringify(tools, null, 2)}`;

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'google/gemini-2.0-flash-thinking-exp-01-21',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 8000,
      temperature: 0.7
    })
  });

  if (!response.ok) {
    throw new Error(`OpenRouter error: ${response.status}`);
  }

  const result = await response.json();
  const text = result.choices[0].message.content;
  
  // Extract JSON from response
  let jsonStr = text;
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (jsonMatch) {
    jsonStr = jsonMatch[0];
  }
  
  return JSON.parse(jsonStr);
}

async function updateTool(id, description_es, features_es) {
  const { error } = await supabase
    .from('tools')
    .update({
      description_es,
      features_es,
      updated_at: new Date().toISOString()
    })
    .eq('id', id);

  if (error) {
    console.error(`Failed to update ${id}:`, error);
    return false;
  }
  return true;
}

async function main() {
  const tools = await getNextBatch();

  if (tools.length === 0) {
    // Reset and restart
    fs.writeFileSync(LAST_ID_FILE, '');
    console.log('All done!');
    return;
  }

  console.error(`Translating ${tools.length} tools...`);

  try {
    const translations = await translateWithOpenRouter(tools);

    let updated = 0;
    for (let i = 0; i < translations.length; i++) {
      const t = translations[i];
      const tool = tools.find(o => o.id === t.id);
      if (tool) {
        const success = await updateTool(
          t.id,
          t.description_es,
          t.features_es
        );
        if (success) updated++;
      }
    }

    // Save last ID
    fs.writeFileSync(LAST_ID_FILE, tools[tools.length - 1].id);

    console.log(`Translated ${updated} tools. Last ID: ${tools[tools.length - 1].id}`);
  } catch (e) {
    console.error('Translation failed:', e.message);
    process.exit(1);
  }
}

main().catch(console.error);

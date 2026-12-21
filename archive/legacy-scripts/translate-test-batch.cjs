#!/usr/bin/env node
'use strict';

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const MINIMAX_API_KEY = process.env.MINIMAX_API_KEY;
const GROUP_ID = process.env.MINIMAX_GROUP_ID;

async function translate(text, context = '') {
  if (!text || text.length === 0) return text;
  
  const prompt = context 
    ? `Translate to Spanish: ${text}`
    : `Translate this item to Spanish (keep it concise, max 15 words if it's a phrase): ${text}`;
  
  try {
    const response = await fetch('https://api.minimax.chat/v1/text/chatcompletion_pro?GroupId=' + GROUP_ID, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + MINIMAX_API_KEY
      },
      body: JSON.stringify({
        model: 'MiniMax-Text-01',
        messages: [{ role: 'user', content: prompt }],
        token_to_generate: 300,
        temperature: 0.3
      })
    });
    
    const data = await response.json();
    let result = data?.choices?.[0]?.messages?.[0]?.text || data?.choices?.[0]?.text || text;
    
    // Clean up the result
    result = result.replace(/^["'„"]|["'„"]$/g, '').trim();
    
    return result;
  } catch (err) {
    console.error('Translation error:', err.message);
    return text;
  }
}

async function translateArray(items) {
  if (!Array.isArray(items) || items.length === 0) return items;
  
  const results = [];
  for (const item of items) {
    const translated = await translate(item);
    results.push(translated);
    await new Promise(r => setTimeout(r, 500)); // 500ms delay between items
  }
  return results;
}

async function main() {
  console.log('=== Translation Test Batch ===\n');
  
  // Get 3 tools that need translation
  const { data: tools } = await supabase
    .from('tools')
    .select('id,name,pros,cons,pros_es,cons_es')
    .limit(3);
  
  console.log('Fetching 3 tools...');
  
  for (const tool of tools) {
    console.log(`\n--- ${tool.name} ---`);
    console.log('pros (EN):', JSON.stringify(tool.pros)?.substring(0, 80));
    console.log('cons (EN):', JSON.stringify(tool.cons)?.substring(0, 80));
    
    // Check if already translated (compare actual content, not same reference)
    const isSameContent = JSON.stringify(tool.pros) === JSON.stringify(tool.pros_es);
    const needsTranslation = !tool.pros_es || tool.pros_es.length === 0 || isSameContent;
    console.log('  pros_es length:', tool.pros_es?.length);
    console.log('  Same content?', isSameContent);
    console.log('  Needs translation:', needsTranslation);
    
    if (needsTranslation) {
      console.log('Translating pros...');
      const prosEs = await translateArray(tool.pros);
      
      console.log('Translating cons...');
      const consEs = await translateArray(tool.cons);
      
      console.log('Updating DB...');
      await supabase.from('tools').update({
        pros_es: prosEs,
        cons_es: consEs
      }).eq('id', tool.id);
      
      console.log('Updated!');
      console.log('pros_es:', JSON.stringify(prosEs)?.substring(0, 80));
      console.log('cons_es:', JSON.stringify(consEs)?.substring(0, 80));
    } else {
      console.log('Already translated, skipping');
    }
  }
  
  console.log('\n=== Done ===');
}

main().catch(console.error);

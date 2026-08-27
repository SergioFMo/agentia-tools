#!/usr/bin/env node
/**
 * Translate 5 specific tools to Spanish using MiniMax API
 */

const https = require('https');
const { createClient } = require('@supabase/supabase-js');

require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const MINIMAX_API_URL = 'https://api.minimax.chat/v1/text/chatcompletion_pro';
const MINIMAX_KEY = 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOiJodHRwczovL2FwaS5taW5pbWF4LmNoYXQiLCJleHAiOjE3NTI0NzIyMDB9.fMkfQyB8EPv7_4RrMJ-svN7d5KQ4xL0S2hRcPmM5z1tGqJr6cQvPQ2wV6R9nW5X0Y';

const TOOL_IDS = [
  '429c75c0-05fc-4ef1-b52a-c8e9b01cb18c',
  '429d3ec7-df97-48e3-9a1b-585bae8fec82',
  '42b6c360-0588-49ed-bead-f210eedc531b',
  '42c7036b-cb18-4cef-81f9-6aab09354a95',
  '42d08994-6dd6-4f5a-a02a-9b9c09bc18f4'
];

function minimaxTranslate(text) {
  return new Promise((resolve, reject) => {
    if (!text || text.trim().length === 0) return resolve('');

    const body = JSON.stringify({
      model: 'MiniMax-M2.7',
      messages: [
        { role: 'system', content: 'Traduce el siguiente texto al español de forma natural y profesional. Devuelve SOLO la traducción, sin explicaciones ni comentarios. Usa acentos (áéíóúüñ) cuando corresponda.' },
        { role: 'user', content: `Traduce al español:\n\n${text}` }
      ],
      max_tokens: 2000
    });

    const url = new URL(MINIMAX_API_URL);
    const options = {
      hostname: url.hostname,
      port: 443,
      path: url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${MINIMAX_KEY}`,
        'Content-Length': Buffer.byteLength(body)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.error) {
            console.log('  MiniMax error:', parsed.error);
            resolve(text);
            return;
          }
          const content = parsed.choices?.[0]?.message?.content?.trim();
          resolve(content || text);
        } catch (e) {
          console.log('  Parse error:', e.message);
          resolve(text);
        }
      });
    });

    req.on('error', (e) => {
      console.log('  Request error:', e.message);
      resolve(text);
    });
    req.setTimeout(30000, () => { req.destroy(); resolve(text); });
    req.write(body);
    req.end();
  });
}

async function translateTool(tool) {
  console.log(`\n📝 Translating: ${tool.name}`);

  // Translate description
  const description_es = await minimaxTranslate(tool.description);
  console.log('  ✅ Description translated');

  // Translate features one by one to avoid rate limits
  const features_es = [];
  for (let i = 0; i < tool.features.length; i++) {
    const feature = tool.features[i];
    const translated = await minimaxTranslate(feature);
    features_es.push(translated);
    console.log(`  ✅ Feature ${i + 1}/${tool.features.length}`);
    // Small delay between features
    await new Promise(r => setTimeout(r, 500));
  }

  return { description_es, features_es };
}

async function main() {
  console.log('🔄 Fetching tools from Supabase...');

  const { data: tools, error } = await supabase
    .from('tools')
    .select('id, name, description, features')
    .in('id', TOOL_IDS);

  if (error) {
    console.error('❌ Error fetching tools:', error);
    process.exit(1);
  }

  console.log(`📊 Found ${tools.length} tools to translate`);

  let successCount = 0;

  for (const tool of tools) {
    try {
      const { description_es, features_es } = await translateTool(tool);

      const { error: updateError } = await supabase
        .from('tools')
        .update({
          description_es,
          features_es,
          updated_at: new Date().toISOString()
        })
        .eq('id', tool.id);

      if (updateError) {
        console.log(`  ❌ DB error: ${updateError.message}`);
      } else {
        console.log(`  ✅ Updated in DB`);
        successCount++;
      }
    } catch (e) {
      console.log(`  ❌ Error: ${e.message}`);
    }

    // Delay between tools
    console.log('  ⏳ Waiting 2s before next tool...');
    await new Promise(r => setTimeout(r, 2000));
  }

  console.log(`\n🏁 Done! Success: ${successCount}/${tools.length}`);
}

main().catch(console.error);
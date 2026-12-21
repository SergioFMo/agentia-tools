#!/usr/bin/env node
/**
 * Translate tools 15-19 to Spanish using MiniMax API
 * MagicPost, Profile Picture Maker, OneReach.ai, Comment Generator, Virtual House Flip
 */

const https = require('https');
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const MINIMAX_API_URL = 'https://api.minimax.chat/v1/text/chatcompletion_pro';
const MINIMAX_KEY = process.env.MINIMAX_API_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6Ikpvc2VwaCIsImlhdCI6MTUxNjIzOTAyMn0.9pT3LbP1W9WgmZE09Y6h8YzY';

const TOOL_IDS = [
  '7d281ac7-0899-4e43-a074-4e880ac66f8d',  // MagicPost
  '7d2d8420-14fd-468a-b0b3-4644c7b46fa9',  // Profile Picture Maker
  '7d452ebc-9ebc-47ea-9cd3-8af9c76c659a',  // OneReach.ai
  '7d6f0617-7ecd-4155-b6fe-933c467963b6',  // Comment Generator
  '7df4a86b-1323-487b-99f6-39397fe77d22'    // Virtual House Flip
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

  const results = {};
  let successCount = 0;

  for (const tool of tools) {
    try {
      const { description_es, features_es } = await translateTool(tool);
      
      const toolResult = {
        id: tool.id,
        name: tool.name,
        description_es,
        features_es
      };
      
      results[tool.id] = toolResult;

      // Update in DB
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

  // Save results to JSON file
  fs.writeFileSync('tools_15_19_translated.json', JSON.stringify(results, null, 2));
  console.log(`\n🏁 Done! Success: ${successCount}/${tools.length}`);
  console.log('📁 Results saved to tools_15_19_translated.json');
}

main().catch(console.error);

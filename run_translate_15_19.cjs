const https = require('https');
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const MINIMAX_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6Ikpvc2VwaCIsImlhdCI6MTUxNjIzOTAyMn0.9pT3LbP1W9WgmZE09Y6h8YzY';

const TOOL_IDS = [
  '7d281ac7-0899-4e43-a074-4e880ac66f8d',  // MagicPost
  '7d2d8420-14fd-468a-b0b3-4644c7b46fa9',  // Profile Picture Maker
  '7d452ebc-9ebc-47ea-9cd3-8af9c76c659a',  // OneReach.ai
  '7d6f0617-7ecd-4155-b6fe-933c467963b6',  // Comment Generator
  '7df4a86b-1323-487b-99f6-39397fe77d22'   // Virtual House Flip
];

function minimaxTranslate(text) {
  return new Promise((resolve) => {
    if (!text || text.trim().length === 0) return resolve('');

    const body = JSON.stringify({
      model: 'MiniMax-M2.7',
      messages: [
        { role: 'system', content: 'Traduce el siguiente texto al español de forma natural y profesional. Devuelve SOLO la traducción, sin explicaciones ni comentarios. Usa acentos (áéíóúüñ) cuando corresponda.' },
        { role: 'user', content: `Traduce al español:\n\n${text}` }
      ],
      max_tokens: 2000
    });

    const options = {
      hostname: 'api.minimax.chat',
      port: 443,
      path: '/v1/text/chatcompletion_pro',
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
          if (parsed.error) { resolve(text); return; }
          const content = parsed.choices?.[0]?.message?.content?.trim();
          resolve(content || text);
        } catch { resolve(text); }
      });
    });

    req.on('error', () => resolve(text));
    req.setTimeout(30000, () => { req.destroy(); resolve(text); });
    req.write(body);
    req.end();
  });
}

async function translateTool(tool) {
  console.log(`\n📝 ${tool.name}`);
  const description_es = await minimaxTranslate(tool.description);
  console.log('  ✅ Description');
  
  const features_es = [];
  for (let i = 0; i < tool.features.length; i++) {
    features_es.push(await minimaxTranslate(tool.features[i]));
    console.log(`  ✅ Feature ${i + 1}/${tool.features.length}`);
    await new Promise(r => setTimeout(r, 500));
  }
  
  return { description_es, features_es };
}

async function main() {
  const { data: tools } = await supabase
    .from('tools')
    .select('id, name, description, features')
    .in('id', TOOL_IDS);

  console.log(`📊 Found ${tools.length} tools`);
  
  const results = {};
  
  for (const tool of tools) {
    const { description_es, features_es } = await translateTool(tool);
    results[tool.id] = { name: tool.name, description_es, features_es };
    
    await supabase.from('tools').update({
      description_es,
      features_es,
      updated_at: new Date().toISOString()
    }).eq('id', tool.id);
    
    console.log(`  ✅ Saved to DB`);
    await new Promise(r => setTimeout(r, 2000));
  }
  
  fs.writeFileSync('tools_15_19_translated.json', JSON.stringify(results, null, 2));
  console.log('\n🏁 Done! Results in tools_15_19_translated.json');
}

main().catch(console.error);

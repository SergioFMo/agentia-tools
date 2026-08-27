/**
 * generate-tool-content-v2.cjs
 * 
 * Generates tagline, long_description, and target_audience for tools
 * in both English and Spanish using Z_AI (glm-4.7-flash).
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const https = require('https');

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const Z_AI_KEY = process.env.Z_AI_API_KEY;

if (!Z_AI_KEY) {
  console.error('❌ Z_AI_API_KEY not found in .env.local');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
const TOOLS_FILE = './.generate_batch_temp.json';

function generateWithAI(prompt, systemPrompt) {
  return new Promise((resolve) => {
    const body = JSON.stringify({
      model: 'glm-4.7-flash',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 1500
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
          const result = parsed.choices?.[0]?.message?.content?.trim();
          resolve(result);
        } catch {
          resolve(null);
        }
      });
    });

    req.on('error', () => resolve(null));
    req.setTimeout(30000, () => { req.destroy(); resolve(null); });
    req.write(body);
    req.end();
  });
}

function extractJSON(text) {
  if (!text) return null;
  // Try to find JSON object
  const match = text.match(/\{[\s\S]*\}/);
  if (match) {
    try {
      return JSON.parse(match[0]);
    } catch {
      // Try with single quotes replaced
      try {
        return JSON.parse(match[0].replace(/'/g, '"'));
      } catch {
        return null;
      }
    }
  }
  return null;
}

async function generateToolContent(tool) {
  const name = tool.name;
  const description = tool.description || '';
  const features = Array.isArray(tool.features) ? tool.features.join('\n') : '';

  console.log('📝 Generating content for: ' + name);

  // Generate English
  const enSystemPrompt = `You are a professional content writer for AI tools. Generate three fields for a tool based on its description and features. Return ONLY valid JSON with this exact structure (no markdown, no explanation):
{"tagline": "short catchy tagline (max 100 chars)", "long_description": "3-5 sentence extended description", "target_audience": "comma-separated use cases (2-4 phrases)"}`;

  const enPrompt = 'Tool Name: ' + name + '\nDescription: ' + description + '\nFeatures:\n' + features + '\n\nGenerate the JSON.';

  // Generate Spanish
  const esSystemPrompt = `Eres un escritor de contenido profesional para herramientas de IA. Genera tres campos para una herramienta basándote en su descripción y características. Devuelve SOLO JSON válido con esta estructura exacta (sin markdown, sin explicaciones):
{"tagline": "eslogan corto y atractivo (máx 100 caracteres)", "long_description": "descripción extendida de 3-5 oraciones", "target_audience": "casos de uso separados por comas (2-4 frases)"}`;

  const esPrompt = 'Nombre de la Herramienta: ' + name + '\nDescripción: ' + description + '\nCaracterísticas:\n' + features + '\n\nGenera el JSON.';

  const [enResult, esResult] = await Promise.all([
    generateWithAI(enPrompt, enSystemPrompt),
    generateWithAI(esPrompt, esSystemPrompt)
  ]);

  console.log('   EN raw: ' + (enResult ? enResult.substring(0, 100) : 'null'));
  console.log('   ES raw: ' + (esResult ? esResult.substring(0, 100) : 'null'));

  let tagline = '', longDescription = '', targetAudience = '';
  let taglineEs = '', longDescriptionEs = '', targetAudienceEs = '';

  // Parse English
  if (enResult) {
    const parsed = extractJSON(enResult);
    if (parsed) {
      tagline = (parsed.tagline || '').substring(0, 100);
      longDescription = parsed.long_description || '';
      targetAudience = parsed.target_audience || '';
    }
  }

  // Parse Spanish
  if (esResult) {
    const parsed = extractJSON(esResult);
    if (parsed) {
      taglineEs = (parsed.tagline || '').substring(0, 100);
      longDescriptionEs = parsed.long_description || '';
      targetAudienceEs = parsed.target_audience || '';
    }
  }

  return {
    tagline,
    long_description: longDescription,
    target_audience: targetAudience,
    tagline_es: taglineEs,
    long_description_es: longDescriptionEs,
    target_audience_es: targetAudienceEs
  };
}

async function main() {
  console.log('🚀 Starting content generation...\n');

  let tools;
  try {
    const fs = require('fs');
    const fileContent = fs.readFileSync(TOOLS_FILE, 'utf8');
    tools = JSON.parse(fileContent);
  } catch (err) {
    console.error('❌ Failed to read tools file:', err.message);
    process.exit(1);
  }

  console.log('📊 Found ' + tools.length + ' tools\n');

  const results = {};
  let successCount = 0;

  for (let i = 0; i < tools.length; i++) {
    const tool = tools[i];
    console.log('\n' + '-'.repeat(50));
    console.log('Processing ' + (i + 1) + '/' + tools.length + ': ' + tool.name);

    try {
      const content = await generateToolContent(tool);
      results[tool.name] = content;
      successCount++;

      // Update Supabase
      const { error } = await supabase
        .from('tools')
        .update({
          tagline: content.tagline,
          long_description: content.long_description,
          target_audience: content.target_audience,
          tagline_es: content.tagline_es,
          long_description_es: content.long_description_es,
          target_audience_es: content.target_audience_es
        })
        .eq('id', tool.id);

      if (error) {
        console.log('   ❌ DB error: ' + error.message);
      } else {
        console.log('   ✅ DB updated');
        console.log('   EN tagline: ' + content.tagline);
        console.log('   ES tagline: ' + content.tagline_es);
      }

      // Rate limit
      await new Promise(r => setTimeout(r, 2500));

    } catch (err) {
      console.log('   ❌ Error: ' + err.message);
    }
  }

  console.log('\n' + '='.repeat(50));
  console.log('🏁 Done! Success: ' + successCount + '/' + tools.length);
  console.log('='.repeat(50));

  // Save results
  const fs = require('fs');
  fs.writeFileSync('./generated_content_result.json', JSON.stringify(results, null, 2));
  console.log('\n💾 Saved to generated_content_result.json');
}

main().catch(console.error);
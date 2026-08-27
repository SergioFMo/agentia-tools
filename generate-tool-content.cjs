/**
 * generate-tool-content.cjs
 * 
 * Generates tagline, long_description, and target_audience for tools
 * in both English and Spanish using Z_AI (glm-4.7-flash).
 * 
 * Reads tools from .generate_batch_temp.json and updates Supabase.
 * 
 * Usage: node generate-tool-content.cjs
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

// ─── Z.AI Generation ──────────────────────────────────────────────────────────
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
          resolve(result || null);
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

// ─── Parse JSON safely ────────────────────────────────────────────────────────
function parseJSONField(content, field) {
  try {
    // Try to extract JSON from the response
    const match = content.match(new RegExp(`"${field}"\\s*:\\s*\\[([^\\]]+)\\]`));
    if (match) {
      return match[1].split(',').map(s => s.replace(/"/g, '').trim()).filter(Boolean);
    }
    // Try to find it as a string
    const strMatch = content.match(new RegExp(`"${field}"\\s*:\\s*"([^"]+)"`));
    if (strMatch) {
      return strMatch[1];
    }
    return null;
  } catch {
    return null;
  }
}

// ─── Generate content for a single tool ───────────────────────────────────────
async function generateToolContent(tool) {
  const name = tool.name;
  const description = tool.description || '';
  const features = Array.isArray(tool.features) ? tool.features.join('\n') : '';
  
  console.log(`\n📝 Generating content for: ${name}`);
  console.log(`   Description: ${description.substring(0, 80)}...`);

  // Generate English content
  const enSystemPrompt = `You are a professional content writer for AI tools. Generate three fields for a tool based on its description and features. Return ONLY valid JSON with this exact structure:
{
  "tagline": "short catchy tagline (max 100 chars)",
  "long_description": "3-5 sentence extended description",
  "target_audience": "comma-separated use cases (2-4 phrases)"
}
Do not include any text before or after the JSON.`;

  const enPrompt = `Tool Name: ${name}
Description: ${description}
Features:
${features}

Generate the three JSON fields above.`;

  const enResult = await generateWithAI(enPrompt, enSystemPrompt);
  
  // Generate Spanish content
  const esSystemPrompt = `Eres un escritor de contenido profesional para herramientas de IA. Genera tres campos para una herramienta basándote en su descripción y características. Devuelve SOLO JSON válido con esta estructura exacta:
{
  "tagline": "eslogan corto y atractivo (máx 100 caracteres)",
  "long_description": "descripción extendida de 3-5 oraciones",
  "target_audience": "casos de uso separados por comas (2-4 frases)"
}
No incluyas texto antes o después del JSON.`;

  const esPrompt = `Nombre de la Herramienta: ${name}
Descripción: ${description}
Características:
${features}

Genera los tres campos JSON anteriores.`;

  const esResult = await generateWithAI(esPrompt, esSystemPrompt);

  // Parse results
  let tagline = '', longDescription = '', targetAudience = '';
  let taglineEs = '', longDescriptionEs = '', targetAudienceEs = '';

  if (enResult) {
    try {
      // Try to extract JSON object
      const jsonMatch = enResult.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        tagline = parsed.tagline || '';
        longDescription = parsed.long_description || '';
        targetAudience = parsed.target_audience || '';
      }
    } catch {
      console.log(`   ⚠️  Could not parse English result, trying manual extraction`);
      // Manual extraction
      tagline = parseJSONField(enResult, 'tagline') || '';
      longDescription = parseJSONField(enResult, 'long_description') || '';
      targetAudience = parseJSONField(enResult, 'target_audience') || '';
    }
  }

  if (esResult) {
    try {
      const jsonMatch = esResult.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        taglineEs = parsed.tagline || '';
        longDescriptionEs = parsed.long_description || '';
        targetAudienceEs = parsed.target_audience || '';
      }
    } catch {
      console.log(`   ⚠️  Could not parse Spanish result, trying manual extraction`);
      taglineEs = parseJSONField(esResult, 'tagline') || '';
      longDescriptionEs = parseJSONField(esResult, 'long_description') || '';
      targetAudienceEs = parseJSONField(esResult, 'target_audience') || '';
    }
  }

  console.log(`   ✅ EN: tagline="${tagline.substring(0, 50)}..."`);
  console.log(`   ✅ ES: tagline="${taglineEs.substring(0, 50)}..."`);

  return {
    tagline: tagline.substring(0, 100),
    long_description: longDescription,
    target_audience: targetAudience,
    tagline_es: taglineEs.substring(0, 100),
    long_description_es: longDescriptionEs,
    target_audience_es: targetAudienceEs
  };
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  console.log('🚀 Starting content generation for AI tools...\n');

  // Read tools from file
  let tools;
  try {
    const fs = require('fs');
    const fileContent = fs.readFileSync(TOOLS_FILE, 'utf8');
    tools = JSON.parse(fileContent);
  } catch (err) {
    console.error('❌ Failed to read tools file:', err.message);
    process.exit(1);
  }

  console.log(`📊 Found ${tools.length} tools to process\n`);

  // Process each tool
  const results = {};
  let successCount = 0;
  let errorCount = 0;

  for (let i = 0; i < tools.length; i++) {
    const tool = tools[i];
    console.log(`\n${'─'.repeat(60)}`);
    console.log(`Processing ${i + 1}/${tools.length}: ${tool.name}`);
    
    try {
      const content = await generateToolContent(tool);
      results[tool.name] = content;
      successCount++;

      // Update Supabase
      const updateFields = {
        tagline: content.tagline,
        long_description: content.long_description,
        target_audience: content.target_audience,
        tagline_es: content.tagline_es,
        long_description_es: content.long_description_es,
        target_audience_es: content.target_audience_es
      };

      const { error } = await supabase
        .from('tools')
        .update(updateFields)
        .eq('id', tool.id);

      if (error) {
        console.log(`   ❌ DB update failed: ${error.message}`);
        errorCount++;
      } else {
        console.log(`   ✅ Updated in Supabase`);
      }

      // Rate limiting between tools
      await new Promise(r => setTimeout(r, 2000));

    } catch (err) {
      console.log(`   ❌ Error: ${err.message}`);
      errorCount++;
    }
  }

// Print summary
  console.log('\n' + '='.repeat(60));
  console.log('🏁 GENERATION COMPLETE');
  console.log('   Success: ' + successCount);
  console.log('   Errors: ' + errorCount);
  console.log('='.repeat(60));

  // Print all generated content
  console.log('\n📄 GENERATED CONTENT SUMMARY:\n');
  for (const [name, content] of Object.entries(results)) {
    console.log(`\n${name}:`);
    console.log(`  tagline: ${content.tagline}`);
    console.log(`  tagline_es: ${content.tagline_es}`);
  }

  // Save to file
  const fs = require('fs');
  fs.writeFileSync('./generated_content_result.json', JSON.stringify(results, null, 2));
  console.log('\n💾 Results saved to generated_content_result.json');
}

main().catch(console.error);
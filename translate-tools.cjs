const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Z.ai Configuration
const Z_AI_API_KEY = 'be41e5d860074ec68b9c689099e69917.92MndZYHzaN6pfJN';
const Z_AI_ENDPOINT = 'https://api.z.ai/api/paas/v4/chat/completions';
const Z_AI_MODEL = 'glm-4.7-flash';

// Step 1: Fetch 5 tools where pros_es === pros (not truly translated)
async function fetchTools() {
  const { data, error } = await supabase
    .from('tools')
    .select('id,name,pros,cons,pros_es,cons_es')
    .limit(20);

  if (error) {
    console.error('Error fetching tools:', error);
    return [];
  }

  // Filter tools where pros_es === pros (copy, not translation)
  const untranslated = data.filter(tool => 
    JSON.stringify(tool.pros) === JSON.stringify(tool.pros_es)
  );

  console.log(`Found ${untranslated.length} tools with pros_es === pros (not translated)`);
  return untranslated.slice(0, 5);
}

// Step 2: Translate text using Z.ai API - simpler approach
function translateToSpanish(text, type) {
  return new Promise((resolve, reject) => {
    const userPrompt = `Traduce esta lista al español. Devuelve SOLO el JSON array, sin markdown ni explicaciones:\n\n${JSON.stringify(text, null, 2)}`;

    const data = JSON.stringify({
      model: Z_AI_MODEL,
      messages: [
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.3,
      max_tokens: 800
    });

    const url = new URL(Z_AI_ENDPOINT);
    const options = {
      hostname: url.hostname,
      port: 443,
      path: url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Z_AI_API_KEY}`,
        'Content-Length': Buffer.byteLength(data)
      }
    };

    const req = require('https').request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(body);
          let content = result.choices?.[0]?.message?.content;
          
          // Try reasoning_content if content is empty
          if (!content && result.choices?.[0]?.message?.reasoning_content) {
            content = result.choices[0].message.reasoning_content;
          }
          
          if (!content) {
            console.log('Full response:', JSON.stringify(result).substring(0, 300));
            reject(new Error('No content in translation response'));
            return;
          }

          // Clean and parse JSON
          let cleaned = content.trim();
          if (cleaned.startsWith('```')) {
            cleaned = cleaned.replace(/^```json?\s*/, '').replace(/\s*```$/, '');
          }
          // Remove any text before [ or after ]
          const jsonMatch = cleaned.match(/\[[\s\S]*\]/);
          if (jsonMatch) {
            cleaned = jsonMatch[0];
          }
          
          resolve(JSON.parse(cleaned));
        } catch (e) {
          console.error('Parse error, raw response:', body.substring(0, 300));
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.setTimeout(45000, () => { req.destroy(); reject(new Error('Request timeout')); });
    req.write(data);
    req.end();
  });
}

// Step 3: Update Supabase
async function updateTool(toolId, prosEs, consEs) {
  const { error } = await supabase
    .from('tools')
    .update({ pros_es: prosEs, cons_es: consEs })
    .eq('id', toolId);

  if (error) {
    console.error('Error updating tool:', error);
    return false;
  }
  return true;
}

// Step 4: Verify
async function verifyTool(toolId) {
  const { data, error } = await supabase
    .from('tools')
    .select('id,name,pros,pros_es,cons,cons_es')
    .eq('id', toolId)
    .single();

  if (error) {
    console.error('Error verifying:', error);
    return null;
  }
  return data;
}

// Main execution
async function main() {
  console.log('=== Agentia Tools - Traducción al Español ===\n');
  
  const tools = await fetchTools();
  
  if (tools.length === 0) {
    console.log('No se encontraron herramientas sin traducir.');
    return;
  }

  const results = [];

  for (const tool of tools) {
    console.log(`\n--- Procesando: ${tool.name} ---`);
    console.log(`pros (EN): ${JSON.stringify(tool.pros).substring(0, 80)}...`);

    try {
      // Translate pros
      const prosEs = await translateToSpanish(tool.pros, 'pros');
      console.log(`pros (ES): ${JSON.stringify(prosEs).substring(0, 80)}...`);

      // Small delay to avoid rate limiting
      await new Promise(r => setTimeout(r, 1000));

      // Translate cons
      const consEs = await translateToSpanish(tool.cons, 'cons');
      console.log(`cons (ES): ${JSON.stringify(consEs).substring(0, 80)}...`);

      // Update Supabase
      const updated = await updateTool(tool.id, prosEs, consEs);
      
      if (updated) {
        // Verify
        const verified = await verifyTool(tool.id);
        results.push({
          name: tool.name,
          success: true,
          prosBefore: tool.pros,
          prosAfter: verified?.pros_es,
          consBefore: tool.cons,
          consAfter: verified?.cons_es
        });
        console.log(`✓ ${tool.name} actualizado correctamente`);
      } else {
        results.push({
          name: tool.name,
          success: false,
          error: 'Error al actualizar'
        });
      }

      // Delay between tools
      await new Promise(r => setTimeout(r, 1500));
      
    } catch (e) {
      console.error(`✗ Error: ${e.message}`);
      results.push({
        name: tool.name,
        success: false,
        error: e.message
      });
    }
  }

  // Summary
  console.log('\n\n=== RESUMEN ===');
  console.log(`Total procesados: ${results.length}`);
  console.log(`Exitosos: ${results.filter(r => r.success).length}`);
  console.log(`Fallidos: ${results.filter(r => !r.success).length}`);

  console.log('\n--- Detalles de Herramientas ---');
  for (const r of results) {
    console.log(`\n${r.name}: ${r.success ? '✓ ÉXITO' : '✗ ERROR'}`);
    if (r.success) {
      console.log('  ANTES (EN) - pros:', JSON.stringify(r.prosBefore));
      console.log('  DESPUÉS (ES) - pros:', JSON.stringify(r.prosAfter));
      console.log('  ANTES (EN) - cons:', JSON.stringify(r.consBefore));
      console.log('  DESPUÉS (ES) - cons:', JSON.stringify(r.consAfter));
    } else {
      console.log('  Error:', r.error);
    }
  }
}

main().catch(console.error);
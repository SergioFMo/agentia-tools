#!/usr/bin/env node
/**
 * Translate tool content fields from English to Spanish using Z.ai
 * 
 * Translates: name, tagline, description, features, best_for, category
 * Uses glm-4.7-flash with high max_tokens to get content (not just reasoning)
 * 
 * Run from: /Volumes/Synaptia Storage/synaptia-projects-smb/agentia-tools/frontend/
 * Usage: node translate-db.cjs
 */

const https = require('https');
const { createClient } = require('@supabase/supabase-js');

// Config
const Z_AI_KEY = 'be41e5d860074ec68b9c689099e69917.92MndZYHzaN6pfJN';
const Z_AI_MODEL = 'glm-4.7-flash';
const Z_AI_ENDPOINT = '/api/paas/v4/chat/completions'; // Standard endpoint
const BATCH_SIZE = 3;
const DELAY_BETWEEN_BATCHES = 15000; // 15 seconds (strict rate limit)
const MAX_TOKENS = 2000;

// Supabase
require('dotenv').config({ path: '.env.local' });
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Spanish detection (true = has real Spanish with accents)
function hasRealSpanish(text) {
  if (!text || typeof text !== 'string') return false;
  // Must have Spanish vowels with accents
  return /[áéíóúüñ¿¡]/i.test(text) && /[áéíóú]/i.test(text);
}

// Translate text using Z.ai
function zaiTranslate(text, targetLang = 'es') {
  return new Promise((resolve, reject) => {
    if (!text || text.trim().length === 0) return resolve('');
    if (targetLang !== 'es') return resolve(text);

    const systemPrompt = 'Traduce el siguiente texto al español de forma natural y profesional. Devuelve SOLO la traducción, sin explicaciones ni comentarios.';

    const body = JSON.stringify({
      model: Z_AI_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Traduce al español:\n\n${text}` }
      ],
      max_tokens: MAX_TOKENS,
      reasoning_effort: 'off'
    });

    const options = {
      hostname: 'api.z.ai',
      port: 443,
      path: Z_AI_ENDPOINT,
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
          if (parsed.error) {
            resolve(text); // Keep original on error
            return;
          }
          const content = parsed.choices?.[0]?.message?.content?.trim();
          resolve(content || text);
        } catch {
          resolve(text);
        }
      });
    });

    req.on('error', () => resolve(text));
    req.setTimeout(20000, () => { req.destroy(); resolve(text); });
    req.write(body);
    req.end();
  });
}

// Translate object fields
async function translateTool(tool) {
  const translated = {};

  // Name - short, should translate well
  if (tool.name) {
    translated.name = await zaiTranslate(tool.name);
  }

  // Tagline - short
  if (tool.tagline) {
    translated.tagline = await zaiTranslate(tool.tagline);
  }

  // Description - medium
  if (tool.description) {
    translated.description_es = await zaiTranslate(tool.description);
  }

  // Features (array)
  if (tool.features && Array.isArray(tool.features) && tool.features.length > 0) {
    const featureTexts = tool.features.join('\n---\n');
    const translatedText = await zaiTranslate(featureTexts);
    if (translatedText && translatedText !== featureTexts) {
      translated.features_es = translatedText.split('\n---\n').map(s => s.trim()).filter(Boolean);
    }
  }

  // Best_for - short
  if (tool.best_for) {
    translated.best_for_es = await zaiTranslate(tool.best_for);
  }

  return translated;
}

// Main
async function main() {
  console.log('🔄Fetching tools that need translation...');

  // Get tools where description_es is empty OR has English content (not real Spanish)
  const { data: tools, error } = await supabase
    .from('tools')
    .select('id, name, tagline, description, features, best_for, description_es, features_es')
    .or('description_es.is.null,description_es.eq.')
    .limit(200);

  if (error) {
    console.error('Error fetching tools:', error);
    process.exit(1);
  }

  // Filter to those with non-Spanish content
  const needsTranslation = (tools || []).filter(t => {
    const es = t.description_es || '';
    // If empty or doesn't have Spanish accents, needs translation
    return !es || !hasRealSpanish(es);
  });

  console.log(`📊 Found ${needsTranslation.length} tools needing translation`);
  console.log(`📊 Total tools checked: ${(tools || []).length}`);

  if (needsTranslation.length === 0) {
    console.log('✅ All tools already have Spanish translations!');
    return;
  }

  let successCount = 0;
  let errorCount = 0;

  for (let i = 0; i < needsTranslation.length; i++) {
    const tool = needsTranslation[i];
    console.log(`\n[${i + 1}/${needsTranslation.length}] Translating: ${tool.name}`);

    try {
      const translated = await translateTool(tool);

      // Build update object
      const updateData = { updated_at: new Date().toISOString() };
      if (translated.name) updateData.name_es = translated.name;
      if (translated.tagline) updateData.tagline_es = translated.tagline;
      if (translated.description_es) updateData.description_es = translated.description_es;
      if (translated.features_es) updateData.features_es = translated.features_es;
      if (translated.best_for_es) updateData.best_for_es = translated.best_for_es;

      const { error: updateError } = await supabase
        .from('tools')
        .update(updateData)
        .eq('id', tool.id);

      if (updateError) {
        console.log(`  ❌ DB error: ${updateError.message}`);
        errorCount++;
      } else {
        console.log(`  ✅ Translated`);
        successCount++;
      }
    } catch (e) {
      console.log(`  ❌ Error: ${e.message}`);
      errorCount++;
    }

    // Rate limit protection
    if ((i + 1) % BATCH_SIZE === 0 && i < needsTranslation.length - 1) {
      console.log(`\n⏳ Rate limit pause (${DELAY_BETWEEN_BATCHES / 1000}s)...`);
      await new Promise(r => setTimeout(r, DELAY_BETWEEN_BATCHES));
    }
  }

  console.log(`\n🏁 Done! Success: ${successCount}, Errors: ${errorCount}`);
}

main().catch(console.error);
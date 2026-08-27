#!/usr/bin/env node
/**
 * Agentia Tools - Content Transformation Script
 * Transforms raw Futurepedia data into Agentia-original content (EN + ES)
 *
 * Pipeline:
 *   Futurepedia raw data → LLM Transform (EN original) → LLM Translate (ES original)
 *   → Update DB with bilingual content → Generate embeddings
 *
 * Usage:
 *   OPENAI_API_KEY=sk-... node scripts/transform-tools.cjs
 *   ZAI_API_KEY=sk-... node scripts/transform-tools.cjs --provider=zai
 *   node scripts/transform-tools.cjs --batch=20 --dry-run
 *
 * Requirements:
 *   - Columns: description_agentia, description_es, features_agentia, features_es,
 *              pros_agentia, pros_es, cons_agentia, cons_es, best_for_es,
 *              transformed BOOLEAN DEFAULT false
 *   - Run schema-migration.sql first
 */

const { createClient } = require('@supabase/supabase-js');
const https = require('https');
const fs = require('fs');

// Environment configuration
const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const ZAI_API_KEY = process.env.ZAI_API_KEY;
const PROVIDER = process.env.LLM_PROVIDER || process.env.EMBEDDING_PROVIDER || 'openai';

// Provider endpoints
const PROVIDER_CONFIG = {
  openai: {
    model: 'gpt-4o',
    url: 'https://api.openai.com/v1/chat/completions',
    hostname: 'api.openai.com',
    path: '/v1/chat/completions',
    apiKey: OPENAI_API_KEY
  },
  zai: {
    model: 'gpt-4o',
    url: 'https://api.z-ai.ai/v1/chat/completions',
    hostname: 'api.z-ai.ai',
    path: '/v1/chat/completions',
    apiKey: ZAI_API_KEY
  }
};

// Rate limiting
const BATCH_SIZE = parseInt(process.env.BATCH_SIZE || '20');
const DELAY_MS = parseInt(process.env.DELAY_MS || '2000');
const MAX_TOKENS = 4000;

// Initialize Supabase
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const config = PROVIDER_CONFIG[PROVIDER] || PROVIDER_CONFIG.openai;

/**
 * Call LLM API via HTTPS
 */
async function callLLM(systemPrompt, userPrompt, temperature = 0.7) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({
      model: config.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature,
      max_tokens: MAX_TOKENS
    });

    const options = {
      hostname: config.hostname,
      port: 443,
      path: config.path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          if (response.error) {
            reject(new Error(response.error.message));
          } else {
            resolve(response.choices[0].message.content);
          }
        } catch (e) {
          reject(new Error(`Failed to parse response: ${body}`));
        }
      });
    });

    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

/**
 * System prompt for EN transformation
 * Rewrites Futurepedia content into Agentia-original perspective
 */
function getTransformSystemPrompt() {
  return `You are a senior technology writer for Agentia Tools, an authoritative AI tools directory focused on the Hispanic market. Your task is to transform raw product data into original, insightful content that helps professionals make informed decisions.

RULES:
- Write in English with a professional but accessible tone
- NEVER copy text from the source. Completely rephrase and expand
- Focus on practical use cases, not just feature lists
- Be honest about pros AND cons with real context
- Include specific scenarios ("best for" should reference concrete use cases)
- Write 150-250 words for description
- 5-8 items for features (real capabilities, not marketing)
- 3-5 pros and 3-5 cons (honest, specific, useful)
- Output ONLY valid JSON with these exact keys:
  {"description_agentia": "...", "features_agentia": [...], "pros_agentia": [...], "cons_agentia": [...], "best_for_agentia": "..."}

Do NOT include any text outside the JSON object.`;
}

/**
 * User prompt for EN transformation
 */
function buildTransformUserPrompt(tool) {
  return `Transform this AI tool data into Agentia-original content.

TOOL NAME: ${tool.name}
TAGLINE: ${tool.tagline || 'N/A'}
WEBSITE: ${tool.website_url || 'N/A'}

RAW DESCRIPTION (from Futurepedia):
${tool.description || 'N/A'}

RAW FEATURES:
${Array.isArray(tool.features) ? tool.features.join('\n') : (tool.features || 'N/A')}

RAW PROS:
${Array.isArray(tool.pros) ? tool.pros.join('\n') : (tool.pros || 'N/A')}

RAW CONS:
${Array.isArray(tool.cons) ? tool.cons.join('\n') : (tool.cons || 'N/A')}

PRICING: ${tool.pricing_type}${tool.price_monthly ? ` - $${tool.price_monthly}/month` : ''}

CATEGORY: ${tool.category}

Transform this into original Agentia content following the system rules. Write as an expert consultant recommending (or not) this tool.`;
}

/**
 * System prompt for ES translation
 */
function getTranslateSystemPrompt() {
  return `You are a professional translator specializing in technology and AI content. You translate Agentia-original English content into natural Spanish for the Hispanic market.

RULES:
- Translate the CONTENT, not just words — adapt idioms and expressions
- Use formal "tu" for professional/ business context
- Keep technical terms in English if widely used in Spanish (API, SaaS, etc.)
- Preserve JSON structure exactly
- Output ONLY valid JSON with these exact keys matching the input:
  {"description_es": "...", "features_es": [...], "pros_es": [...], "cons_es": [...], "best_for_es": "..."}

Do NOT translate tool names, brand names, or technical terms that are universally used in English.
Do NOT include any text outside the JSON object.`;
}

/**
 * User prompt for ES translation
 */
function buildTranslateUserPrompt(enContent) {
  return `Translate this Agentia-original content into Spanish. Preserve the JSON structure exactly.

${enContent}`;
}

/**
 * Parse LLM response as JSON
 */
function parseLLMResponse(response) {
  try {
    // Try to extract JSON from response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return JSON.parse(response);
  } catch (e) {
    // Return null if parsing fails, caller handles gracefully
    return null;
  }
}

/**
 * Get tools needing transformation
 */
async function getUntransformedTools(limit = 20) {
  try {
    const { data, error } = await supabase
      .from('tools')
      .select('id, name, slug, tagline, description, features, pros, cons, best_for, pricing_type, price_monthly, category, transformed')
      .or('transformed.is.null,transformed.eq.false')
      .limit(limit);

    if (error) throw error;
    return data || [];
  } catch (err) {
    console.error('❌ Error fetching tools:', err.message);
    return [];
  }
}

/**
 * Update tool with transformed content
 */
async function updateTransformedContent(toolId, content) {
  try {
    const updateData = {
      description_agentia: content.description_agentia || null,
      features_agentia: content.features_agentia || [],
      pros_agentia: content.pros_agentia || [],
      cons_agentia: content.cons_agentia || [],
      best_for_agentia: content.best_for_agentia || null,
      description_es: content.description_es || null,
      features_es: content.features_es || [],
      pros_es: content.pros_es || [],
      cons_es: content.cons_es || [],
      best_for_es: content.best_for_es || null,
      transformed: true,
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('tools')
      .update(updateData)
      .eq('id', toolId)
      .select('id, name')
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/**
 * Get transformation stats
 */
async function getTransformStats() {
  try {
    const { count: total } = await supabase
      .from('tools')
      .select('*', { count: 'exact', head: true });

    const { count: transformed } = await supabase
      .from('tools')
      .select('*', { count: 'exact', head: true })
      .eq('transformed', true);

    return {
      total: total || 0,
      transformed: transformed || 0,
      pending: (total || 0) - (transformed || 0)
    };
  } catch (err) {
    return { total: 0, transformed: 0, pending: 0 };
  }
}

/**
 * Process a single tool
 */
async function transformTool(tool, dryRun = false) {
  try {
    console.log(`\n🔄 Processing: ${tool.name}`);

    // Step 1: Transform to EN original
    console.log(`   📝 Step 1/2: Transform to Agentia EN...`);
    const enPrompt = buildTransformUserPrompt(tool);
    const enResponse = await callLLM(getTransformSystemPrompt(), enPrompt, 0.7);
    const enContent = parseLLMResponse(enResponse);

    if (!enContent || !enContent.description_agentia) {
      console.log(`   ⚠️  EN transformation failed, using fallback`);
      return {
        description_agentia: tool.description || '',
        features_agentia: Array.isArray(tool.features) ? tool.features : [],
        pros_agentia: Array.isArray(tool.pros) ? tool.pros : [],
        cons_agentia: Array.isArray(tool.cons) ? tool.cons : [],
        best_for_agentia: tool.best_for || '',
        description_es: null,
        features_es: [],
        pros_es: [],
        cons_es: [],
        best_for_es: null
      };
    }

    // Step 2: Translate to ES
    console.log(`   🌐 Step 2/2: Translate to Spanish...`);
    const esInput = JSON.stringify({
      description_es: enContent.description_agentia,
      features_es: enContent.features_agentia,
      pros_es: enContent.pros_agentia,
      cons_es: enContent.cons_agentia,
      best_for_es: enContent.best_for_agentia
    });
    const esResponse = await callLLM(getTranslateSystemPrompt(), buildTranslateUserPrompt(esInput), 0.3);
    const esContent = parseLLMResponse(esResponse);

    const result = {
      description_agentia: enContent.description_agentia,
      features_agentia: enContent.features_agentia || [],
      pros_agentia: enContent.pros_agentia || [],
      cons_agentia: enContent.cons_agentia || [],
      best_for_agentia: enContent.best_for_agentia || '',
      description_es: esContent?.description_es || null,
      features_es: esContent?.features_es || [],
      pros_es: esContent?.pros_es || [],
      cons_es: esContent?.cons_es || [],
      best_for_es: esContent?.best_for_es || null
    };

    if (!dryRun) {
      const update = await updateTransformedContent(tool.id, result);
      if (update.success) {
        console.log(`   ✅ Done (${enContent.description_agentia?.length || 0} chars EN)`);
      } else {
        console.log(`   ⚠️  DB update failed: ${update.error}`);
      }
    } else {
      console.log(`   ✅ Dry run complete`);
    }

    return result;

  } catch (err) {
    console.log(`   ❌ Error: ${err.message}`);
    return null;
  }
}

/**
 * Main transformation loop
 */
async function transformAll(dryRun = false) {
  console.log('='.repeat(60));
  console.log('✨ AGENTIA TOOLS - CONTENT TRANSFORMATION PIPELINE');
  console.log('='.repeat(60));

  console.log(`\n📍 Provider: ${PROVIDER.toUpperCase()} (${config.model})`);
  console.log(`📍 Batch Size: ${BATCH_SIZE}`);
  console.log(`📍 Dry Run: ${dryRun ? 'YES' : 'NO'}`);
  console.log(`📍 Supabase: ${SUPABASE_URL}`);

  // Show stats
  const stats = await getTransformStats();
  console.log(`\n📊 Transformation stats:`);
  console.log(`   Total tools: ${stats.total}`);
  console.log(`   Transformed: ${stats.transformed}`);
  console.log(`   Pending: ${stats.pending}`);

  if (stats.pending === 0) {
    console.log('\n✅ All tools already transformed!');
    return { processed: 0, errors: 0 };
  }

  let processed = 0;
  let errors = 0;

  // Process in batches
  let hasMore = true;
  while (hasMore) {
    const tools = await getUntransformedTools(BATCH_SIZE);
    if (tools.length === 0) {
      hasMore = false;
      continue;
    }

    console.log(`\n📦 Batch (${tools.length} tools)`);

    for (const tool of tools) {
      const result = await transformTool(tool, dryRun);
      if (result) {
        processed++;
      } else {
        errors++;
      }

      // Rate limiting between tools
      await new Promise(resolve => setTimeout(resolve, DELAY_MS));
    }

    // Progress check
    const newStats = await getTransformStats();
    console.log(`\n   Progress: ${newStats.transformed}/${newStats.total} transformed`);

    if (tools.length < BATCH_SIZE) {
      hasMore = false;
    }
  }

  return { processed, errors };
}

/**
 * Show sample transformation (for testing)
 */
async function showSample() {
  const tools = await getUntransformedTools(1);
  if (tools.length === 0) {
    console.log('No untransformed tools found.');
    return;
  }

  const tool = tools[0];
  console.log(`\n📋 SAMPLE: ${tool.name}`);
  console.log('='.repeat(60));

  console.log('\n🔄 Transforming...');
  const result = await transformTool(tool, true);

  if (result) {
    console.log('\n📝 EN Result:');
    console.log(`   Description (${result.description_agentia?.length || 0} chars):`);
    console.log(`   ${result.description_agentia?.substring(0, 200)}...`);
    console.log(`\n   Features: ${result.features_agentia?.slice(0, 3).join(', ')}...`);
    console.log(`\n   Pros: ${result.pros_agentia?.slice(0, 2).join(', ')}...`);
    console.log(`\n   Cons: ${result.cons_agentia?.slice(0, 2).join(', ')}...`);

    if (result.description_es) {
      console.log('\n🌐 ES Result:');
      console.log(`   Description (${result.description_es?.length || 0} chars):`);
      console.log(`   ${result.description_es?.substring(0, 200)}...`);
    }
  }
}

// Main execution
async function main() {
  const args = process.argv.slice(2);
  const dryRunFlag = args.includes('--dry-run');
  const sampleFlag = args.includes('--sample');
  const batchSizeArg = args.find(arg => arg.startsWith('--batch='));
  const delayArg = args.find(arg => arg.startsWith('--delay='));

  // Override config from args
  if (batchSizeArg) process.env.BATCH_SIZE = batchSizeArg.split('=')[1];
  if (delayArg) process.env.DELAY_MS = delayArg.split('=')[1];

  console.log('\n📋 Usage:');
  console.log('   # Transform all untransformed tools');
  console.log('   OPENAI_API_KEY=sk-... node scripts/transform-tools.cjs');
  console.log('');
  console.log('   # Dry run (no DB changes)');
  console.log('   OPENAI_API_KEY=sk-... node scripts/transform-tools.cjs --dry-run');
  console.log('');
  console.log('   # Show sample transformation');
  console.log('   OPENAI_API_KEY=sk-... node scripts/transform-tools.cjs --sample');
  console.log('');
  console.log('   # Options');
  console.log('   --batch=20    Process 20 tools at a time');
  console.log('   --delay=3000  Wait 3s between requests');
  console.log('   --dry-run     Preview without saving to DB');
  console.log('');

  // Validate credentials
  if (!config.apiKey) {
    console.log('❌ Missing API key:');
    if (PROVIDER === 'zai') {
      console.log('   Set ZAI_API_KEY environment variable');
    } else {
      console.log('   Set OPENAI_API_KEY environment variable');
      console.log('   Get one at: https://platform.openai.com/api-keys');
    }
    return;
  }

  // Test provider connection
  console.log(`🔑 Testing ${PROVIDER.toUpperCase()}...`);
  try {
    await callLLM('You are a test assistant. Respond with exactly: TEST OK', 'Respond with exactly: TEST OK', 0);
    console.log(`✅ ${PROVIDER.toUpperCase()} connection OK`);
  } catch (err) {
    console.log(`❌ ${PROVIDER.toUpperCase()} error: ${err.message}`);
    return;
  }

  // Run
  if (sampleFlag) {
    await showSample();
  } else {
    const { processed, errors } = await transformAll(dryRunFlag);

    console.log('\n' + '='.repeat(60));
    console.log('📊 TRANSFORMATION SUMMARY');
    console.log('='.repeat(60));
    console.log(`✅ Processed: ${processed}`);
    console.log(`❌ Errors: ${errors}`);

    const finalStats = await getTransformStats();
    console.log(`\n📊 Final stats:`);
    console.log(`   Total tools: ${finalStats.total}`);
    console.log(`   Transformed: ${finalStats.transformed}`);
    console.log(`   Pending: ${finalStats.pending}`);

    if (dryRunFlag) {
      console.log('\n⚠️  Dry run - no changes saved to DB');
      console.log('   Run without --dry-run to save results');
    }
  }

  console.log('\n🎯 Next Steps:');
  console.log('   1. Run: OPENAI_API_KEY=... node scripts/generate-embeddings.cjs --regenerate');
  console.log('   2. Connect /recomendador to vector search API');
  console.log('='.repeat(60));
}

// Run if executed directly
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { callLLM, transformTool, transformAll };
#!/usr/bin/env node
/**
 * Agentia Tools - Bilingual Embeddings Generator
 * Generates vector embeddings for all tools in the database
 * Creates BILINGUAL (ES + EN) search text for each tool to support
 * both Spanish and English queries in the Recomendador Inteligente
 *
 * Required for the RAG-based Recomendador Inteligente
 *
 * Usage:
 *   OPENAI_API_KEY=sk-... node scripts/generate-embeddings.cjs
 *   node scripts/generate-embeddings.cjs --provider=zai
 *   node scripts/generate-embeddings.cjs --provider=minimax
 *   node scripts/generate-embeddings.cjs --batch=50 --regenerate
 *
 * Providers: openai (default), zai, minimax
 */

require('dotenv').config({ path: '.env.local' });

const { createClient } = require('@supabase/supabase-js');
const https = require('https');
const fs = require('fs');

// Environment configuration
const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const ZAI_API_KEY = process.env.ZAI_API_KEY;
const PROVIDER = process.env.EMBEDDING_PROVIDER || 'openai';

// Read OpenRouter key from process.env first, then ~/.hermes/.env, then frontend .env.local
function getOpenRouterKey() {
  if (process.env.OPENROUTER_API_KEY) return process.env.OPENROUTER_API_KEY.trim();
  const candidates = [
    require('os').homedir() + '/.hermes/.env',
    require('path').join(__dirname, '..', '.env.local'),
  ];
  for (const f of candidates) {
    try {
      const envContent = fs.readFileSync(f, 'utf8');
      const match = envContent.match(/OPENROUTER_API_KEY=(.+)/);
      if (match) return match[1].trim();
    } catch {}
  }
  return null;
}
const OPENROUTER_API_KEY = getOpenRouterKey();

// Read MiniMax key from ~/.hermes/.env
function getMiniMaxKey() {
  try {
    const envContent = fs.readFileSync(require('os').homedir() + '/.hermes/.env', 'utf8');
    const match = envContent.match(/MINIMAX_API_KEY=(.+)/);
    return match ? match[1].trim() : null;
  } catch {
    return null;
  }
}
const MINIMAX_API_KEY = getMiniMaxKey();

// Embedding model configuration
const PROVIDER_CONFIG = {
  openai: {
    model: 'text-embedding-3-small',
    dimensions: 1536,
    url: 'https://api.openai.com/v1/embeddings',
    hostname: 'api.openai.com',
    path: '/v1/embeddings'
  },
  openrouter: {
    model: 'qwen/qwen3-embedding-8b',
    dimensions: 1024,  // Truncated to 1024 for pgvector compatibility (IVFFLAT max 2000 dims)
    url: 'https://openrouter.ai/api/v1/embeddings',
    hostname: 'openrouter.ai',
    path: '/api/v1/embeddings'
  },
  // FREE tier: works with 0 OpenRouter credits (verified 2026-12-08).
  // Rate-limited, but ideal for the ~200 missing embeddings.
  openrouter_free: {
    model: 'nvidia/nemotron-3.5-embed-1b:free',
    dimensions: 1024,
    url: 'https://openrouter.ai/api/v1/embeddings',
    hostname: 'openrouter.ai',
    path: '/api/v1/embeddings'
  },
  zai: {
    model: 'glm-4.7-flash',
    dimensions: 1024,
    url: 'https://api.z.ai/api/paas/v4/',
    hostname: 'api.z.ai',
    path: '/api/paas/v4/embeddings'
  },
  minimax: {
    model: 'embed-v1.5',
    dimensions: 1024,
    url: 'https://api.minimax.io/v1/embeddings',
    hostname: 'api.minimax.io',
    path: '/v1/embeddings'
  }
};

// Rate limiting
const BATCH_SIZE = parseInt(process.env.BATCH_SIZE || '20');
const DELAY_MS = parseInt(process.env.DELAY_MS || '500');

// Initialize Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Get provider config
const config = PROVIDER_CONFIG[PROVIDER] || PROVIDER_CONFIG.openai;

// API key is resolved dynamically inside generateEmbedding() to handle
// command-line --provider args that override process.env after module load
function getApiKey() {
  const prov = process.env.EMBEDDING_PROVIDER || PROVIDER;
  if (prov === 'zai') return ZAI_API_KEY;
  if (prov === 'minimax') return getMiniMaxKey();
  if (prov === 'openrouter' || prov === 'openrouter_free') return getOpenRouterKey();
  return OPENAI_API_KEY;
}

/** Resolve the provider config at CALL time (the --provider= CLI flag is parsed
 *  in main(), after the module-level `config` const was already resolved). */
function getConfig() {
  const prov = process.env.EMBEDDING_PROVIDER || PROVIDER;
  return PROVIDER_CONFIG[prov] || config;
}

/**
 * Generate embedding using HTTPS (no axios needed)
 * Supports OpenAI, Z.ai, MiniMax, and OpenRouter providers
 */
async function generateEmbedding(text) {
  return new Promise((resolve, reject) => {
    const prov = process.env.EMBEDDING_PROVIDER || PROVIDER;
    // Resolve config at CALL time: the --provider= CLI flag sets
    // process.env.EMBEDDING_PROVIDER inside main(), AFTER the module-level
    // `config` const was already resolved. Using the stale `config` sent an
    // OpenRouter key + body to api.openai.com (bug found 2026-11-11).
    const cfg = getConfig();
    const apiKey = getApiKey();

    let requestBody;
    if (prov === 'minimax') {
      // MiniMax: texts array + type:"db" field
      requestBody = { model: cfg.model, texts: [text], type: 'db' };
    } else if (prov === 'openrouter' || prov === 'openrouter_free') {
      // OpenRouter: OpenAI-compatible. `dimensions` IS supported (verified 2026-12-08):
      // requesting it returns exactly that many dims instead of the model's native size.
      requestBody = { model: cfg.model, input: text, encoding_format: 'float', dimensions: cfg.dimensions };
    } else {
      // OpenAI / Z.ai
      requestBody = { input: text, model: cfg.model, dimensions: cfg.dimensions };
    }

    const data = JSON.stringify(requestBody);

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    };

    // OpenRouter requires HTTP-Referer
    if (prov === 'openrouter') {
      headers['HTTP-Referer'] = 'https://agentia.tools';
      headers['X-Title'] = 'Agentia Tools';
    }

    const options = {
      hostname: cfg.hostname,
      port: 443,
      path: cfg.path,
      method: 'POST',
      headers
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          if (response.error) {
            reject(new Error(response.error.message));
          } else if (prov === 'minimax') {
            // MiniMax: { vectors: [{ embedding: [...], index: 0 }] }
            const embedding = response.vectors?.[0]?.embedding;
            if (!embedding) {
              reject(new Error(`MiniMax returned no embedding: ${body}`));
            } else {
              resolve(embedding);
            }
          } else {
            // OpenAI / Z.ai / OpenRouter: { data: [{ embedding: [...] }] }
            const emb = response.data?.[0]?.embedding;
            if (!emb) reject(new Error(`No embedding in response: ${body}`));
            else {
              // Truncate to cfg.dimensions if needed (e.g., Qwen returns 4096, DB is vector(1024))
              const targetDims = cfg.dimensions;
              const resolved_emb = emb.length === targetDims ? emb : emb.slice(0, targetDims);
              resolve(resolved_emb);
            }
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
 * Create BILINGUAL search text from tool data (ES + EN)
 * This text is used to generate the embedding vector
 * Both languages are embedded together so queries in either
 * language will find relevant results
 */
function createSearchText(tool) {
  // Helper to safe-join arrays
  const joinArr = (arr, sep = ', ') => Array.isArray(arr) ? arr.filter(Boolean).join(sep) : '';

  // Build Spanish section (ES content from description_es, features_es, etc.)
  const esPart = [
    tool.name,
    tool.tagline || '',
    tool.description_es || '',
    tool.long_description || '',
    `Características: ${joinArr(tool.features_es || tool.features)}`,
    `Pros: ${joinArr(tool.pros_es || tool.pros)}`,
    `Contras: ${joinArr(tool.cons_es || tool.cons)}`,
    `Mejor para: ${tool.best_for_es || tool.best_for_agentia || tool.best_for || ''}`,
    `Casos de uso: ${joinArr(tool.use_cases || [])}`
  ].filter(Boolean).join('. ');

  // Build English section (EN content from description_agentia, features, etc.)
  const enPart = [
    tool.name,
    tool.tagline,
    tool.description_agentia || tool.description || '',
    tool.long_description || '',
    `Features: ${joinArr(tool.features_agentia || tool.features)}`,
    `Pros: ${joinArr(tool.pros_agentia || tool.pros)}`,
    `Cons: ${joinArr(tool.cons_agentia || tool.cons)}`,
    `Best for: ${tool.best_for_agentia || tool.best_for || ''}`,
    `Use cases: ${joinArr(tool.use_cases || [])}`
  ].filter(Boolean).join('. ');

  // Combine both languages in one embedding
  const combined = `[ES] ${esPart} [EN] ${enPart}`;

  return combined
    .replace(/undefined/g, '')
    .replace(/null/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Alternative: Create English-only search text
 * Use this if bilingual text hurts performance
 */
function createSearchTextEnglish(tool) {
  const joinArr = (arr, sep = ', ') => Array.isArray(arr) ? arr.filter(Boolean).join(sep) : '';

  const parts = [
    tool.name,
    tool.tagline,
    tool.description,
    tool.long_description,
    `Features: ${joinArr(tool.features)}`,
    `Use cases: ${joinArr(tool.use_cases)}`,
    `Best for: ${tool.best_for}`,
    `Pricing: ${tool.pricing_type}${tool.price_monthly ? ` $${tool.price_monthly}/month` : ''}`,
    `Pros: ${joinArr(tool.pros)}`,
    `Cons: ${joinArr(tool.cons)}`
  ];

  return parts
    .filter(Boolean)
    .join(' ')
    .replace(/undefined/g, '')
    .replace(/null/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Update tool with embedding in database
 */
async function updateToolEmbedding(toolId, embedding) {
  try {
    const cfg = getConfig();
    const { data, error } = await supabase
      .from('tools')
      .update({
        embedding,
        embedding_model: cfg.model,
        updated_at: new Date().toISOString()
      })
      .eq('id', toolId)
      .select('id, name');

    // NOTE: no `.single()` here — with RLS enabled the updated row may not be
    // visible to the anon role, and `.single()` throws "Cannot coerce the
    // result to a single JSON object" even when the UPDATE succeeded (bug
    // found 2026-12-08). A PostgREST 204 means the write went through.
    if (error) throw error;
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/**
 * Get tools without embeddings
 */
async function getToolsWithoutEmbeddings() {
  try {
    const { data, error } = await supabase
      .from('tools')
      .select('id, name, slug, tagline, description, description_agentia, description_es, long_description, categories, features, features_es, pros, pros_es, cons, cons_es, best_for, best_for_agentia, best_for_es, use_cases, pricing_type, price_monthly, price_yearly')
      .is('embedding', null);

    if (error) throw error;
    return data || [];
  } catch (err) {
    console.error('❌ Error fetching tools:', err.message);
    return [];
  }
}

/**
 * Get all tools (regardless of embedding status)
 */
async function getAllTools() {
  try {
    const { data, error } = await supabase
      .from('tools')
      .select('id, name, slug, tagline, description, description_agentia, description_es, long_description, categories, features, features_es, pros, pros_es, cons, cons_es, best_for, best_for_agentia, best_for_es, use_cases, pricing_type, price_monthly, price_yearly');

    if (error) throw error;
    return data || [];
  } catch (err) {
    console.error('❌ Error fetching tools:', err.message);
    return [];
  }
}

/**
 * Count tools with and without embeddings
 */
async function getEmbeddingStats() {
  try {
    const { count: total } = await supabase
      .from('tools')
      .select('*', { count: 'exact', head: true });

    const { count: withEmbedding } = await supabase
      .from('tools')
      .select('*', { count: 'exact', head: true })
      .not('embedding', 'is', null);

    return { total: total || 0, withEmbedding: withEmbedding || 0, without: (total || 0) - (withEmbedding || 0) };
  } catch (err) {
    return { total: 0, withEmbedding: 0, without: 0 };
  }
}

/**
 * Generate embeddings for all tools
 */
async function generateAllEmbeddings(regenerate = false) {
  console.log('='.repeat(60));
  console.log('🧠 AGENTIA TOOLS - BILINGUAL EMBEDDINGS GENERATOR');
  console.log('='.repeat(60));

  console.log(`\n📍 Provider: ${PROVIDER.toUpperCase()}`);
  console.log(`📍 Model: ${config.model} (${config.dimensions}d)`);
  console.log(`📍 Batch Size: ${BATCH_SIZE}`);
  console.log(`📍 Delay between requests: ${DELAY_MS}ms`);
  console.log(`📍 Supabase: ${SUPABASE_URL}`);

  // Show stats
  const stats = await getEmbeddingStats();
  console.log(`\n📊 Database stats:`);
  console.log(`   Total tools: ${stats.total}`);
  console.log(`   With embeddings: ${stats.withEmbedding}`);
  console.log(`   Missing embeddings: ${stats.without}`);

  // Get tools
  let tools;
  if (regenerate) {
    console.log('\n🔄 Mode: REGENERATE all embeddings');
    tools = await getAllTools();
  } else {
    console.log('\n🔄 Mode: Generate only MISSING embeddings');
    tools = await getToolsWithoutEmbeddings();
  }

  console.log(`\n📦 Tools to process: ${tools.length}`);

  if (tools.length === 0) {
    console.log('\n✅ All tools already have embeddings!');
    return { processed: 0, errors: 0 };
  }

  let processed = 0;
  let errors = 0;
  const errorList = [];

  // Process in batches
  for (let i = 0; i < tools.length; i += BATCH_SIZE) {
    const batch = tools.slice(i, i + BATCH_SIZE);
    const batchNum = Math.floor(i / BATCH_SIZE) + 1;
    const totalBatches = Math.ceil(tools.length / BATCH_SIZE);

    console.log(`\n📦 Batch ${batchNum}/${totalBatches} (${batch.length} tools)`);

    for (const tool of batch) {
      try {
        // Create bilingual search text
        const searchText = createSearchText(tool);

        if (!searchText || searchText.length < 20) {
          console.log(`  ⚠️  ${tool.name}: Search text too short (${searchText?.length || 0} chars), skipping`);
          continue;
        }

        // Generate embedding
        const embedding = await generateEmbedding(searchText);

        // Update database
        const result = await updateToolEmbedding(tool.id, embedding);

        if (result.success) {
          processed++;
          process.stdout.write(`  ✅ ${tool.name}\n`);
        } else {
          errors++;
          errorList.push({ tool: tool.name, error: result.error });
          process.stdout.write(`  ❌ ${tool.name}: ${result.error}\n`);
        }

        // Rate limiting
        await new Promise(resolve => setTimeout(resolve, DELAY_MS));

      } catch (err) {
        errors++;
        errorList.push({ tool: tool.name, error: err.message });
        console.log(`  ❌ ${tool.name}: ${err.message}`);
      }
    }

    // Progress update
    const progress = Math.min(i + BATCH_SIZE, tools.length);
    console.log(`  Progress: ${progress}/${tools.length} tools`);
  }

  return { processed, errors, errorList };
}

/**
 * Verify embeddings
 */
async function verifyEmbeddings() {
  console.log('\n🔍 Verifying embeddings...');

  const { data, error } = await supabase
    .from('tools')
    .select('id, name, embedding, embedding_model')
    .not('embedding', 'is', null)
    .limit(5);

  if (error) {
    console.log(`❌ Error: ${error.message}`);
    return;
  }

  console.log(`\n✅ Verified ${data.length} tools with embeddings:`);
  data.forEach(t => {
    const dims = Array.isArray(t.embedding) ? t.embedding.length : 0;
    console.log(`   - ${t.name}: ${dims}d (${t.embedding_model || 'unknown model'})`);
  });
}

/**
 * Test similarity search
 */
async function testSimilaritySearch(query) {
  console.log(`\n🔎 Testing semantic search for: "${query}"`);

  try {
    // Generate embedding for query
    const queryEmbedding = await generateEmbedding(query);

    // Search using SQL (PostgreSQL with pgvector)
    const { data, error } = await supabase.rpc('search_tools_by_embedding', {
      query_embedding: queryEmbedding,
      match_threshold: 0.5,
      match_count: 5
    });

    if (error) {
      console.log(`⚠️  Vector search error: ${error.message}`);
      console.log('   Falling back to text search...');

      const { data: tools } = await supabase
        .from('tools')
        .select('name, tagline, category')
        .ilike('name', `%${query}%`)
        .limit(5);

      console.log('\n📋 Results (text search fallback):');
      tools?.forEach((t, i) => {
        console.log(`   ${i + 1}. ${t.name} - ${t.tagline}`);
      });
      return;
    }

    console.log('\n📋 Results (semantic search):');
    data?.forEach((t, i) => {
      console.log(`   ${i + 1}. ${t.name} (${(t.similarity * 100).toFixed(1)}% match)`);
      console.log(`      ${t.tagline}`);
    });

  } catch (err) {
    console.log(`❌ Search error: ${err.message}`);
  }
}

// Main execution
async function main() {
  const args = process.argv.slice(2);
  const regenerateFlag = args.includes('--regenerate');
  const testFlag = args.find(arg => arg.startsWith('--test='));
  const batchSizeArg = args.find(arg => arg.startsWith('--batch='));
  const delayArg = args.find(arg => arg.startsWith('--delay='));
  const providerArg = args.find(arg => arg.startsWith('--provider='));

  // Override config from args
  if (batchSizeArg) {
    process.env.BATCH_SIZE = batchSizeArg.split('=')[1];
  }
  if (delayArg) {
    process.env.DELAY_MS = delayArg.split('=')[1];
  }
  if (providerArg) {
    process.env.EMBEDDING_PROVIDER = providerArg.split('=')[1];
  }

  console.log('\n📋 Usage:');
  console.log('   # OpenAI (default)');
  console.log('   OPENAI_API_KEY=sk-... node scripts/generate-embeddings.cjs');
  console.log('');
  console.log('   # Z.ai provider');
  console.log('   ZAI_API_KEY=sk-... node scripts/generate-embeddings.cjs --provider=zai');
  console.log('');
  console.log('   # MiniMax provider (reads from ~/.hermes/.env)');
  console.log('   node scripts/generate-embeddings.cjs --provider=minimax');
  console.log('');
  console.log('   # OpenRouter (paid) — qwen3-embedding-8b @ 1024 dims');
  console.log('   node scripts/generate-embeddings.cjs --provider=openrouter');
  console.log('');
  console.log('   # OpenRouter FREE tier — nvidia/nemotron-3.5-embed-1b:free (works with 0 credits)');
  console.log('   node scripts/generate-embeddings.cjs --provider=openrouter_free');
  console.log('');
  console.log('   # Options');
  console.log('   --regenerate    Regenerate all embeddings (skip existing)');
  console.log('   --batch=50      Process 50 tools at a time');
  console.log('   --delay=1000    Wait 1s between requests');
  console.log('   --test="query"  Test semantic search after generation');
  console.log('');

  // Validate credentials
  const prov = process.env.EMBEDDING_PROVIDER || PROVIDER;
  const apiKey = getApiKey();
  if (!apiKey) {
    console.log('❌ Missing API key:');
    if (prov === 'zai') {
      console.log('   Set ZAI_API_KEY environment variable');
      console.log('   Get one at: https://z-ai.ai');
    } else if (prov === 'openrouter') {
      console.log('   Set OPENROUTER_API_KEY in ~/.hermes/.env');
      console.log('   Get one at: https://openrouter.ai/keys');
    } else if (prov === 'minimax') {
      console.log('   Set MINIMAX_API_KEY in ~/.hermes/.env');
      console.log('   Get one at: https://api.minimax.io');
    } else {
      console.log('   Set OPENAI_API_KEY environment variable');
      console.log('   Get one at: https://platform.openai.com/api-keys');
    }
    return;
  }

  // Test provider connection
  console.log(`🔑 Testing ${prov.toUpperCase()} connection...`);
  try {
    const testEmbedding = await generateEmbedding('test query');
    console.log(`✅ ${prov.toUpperCase()} connection OK (${testEmbedding.length} dimensions)`);
  } catch (err) {
    console.log(`❌ ${prov.toUpperCase()} error: ${err.message}`);
    console.log('\n⚠️  Please check your API key');
    return;
  }

  // Generate embeddings
  const { processed, errors, errorList } = await generateAllEmbeddings(regenerateFlag);

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 GENERATION SUMMARY');
  console.log('='.repeat(60));
  console.log(`✅ Processed: ${processed}`);
  console.log(`❌ Errors: ${errors}`);

  if (errorList.length > 0) {
    console.log('\n❌ Error details:');
    errorList.slice(0, 10).forEach(e => console.log(`   - ${e.tool}: ${e.error}`));
    if (errorList.length > 10) console.log(`   ... and ${errorList.length - 10} more`);
  }

  // Verify
  await verifyEmbeddings();

  // Test search if requested
  if (testFlag) {
    const query = testFlag.split('=')[1];
    await testSimilaritySearch(decodeURIComponent(query));
  }

  console.log('\n🎯 Next Steps:');
  console.log('   1. Connect /recomendador to the vector search API');
  console.log('   2. Test with Spanish and English queries');
  console.log('   3. Fine-tune match_threshold if needed');
  console.log('='.repeat(60));
}

// Run if executed directly
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { generateEmbedding, createSearchText, generateAllEmbeddings };
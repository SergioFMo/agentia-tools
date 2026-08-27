#!/usr/bin/env node
/**
 * generate-embeddings-minimax.cjs
 * Generates bilingual embeddings via MiniMax API (rate-limited, 60s wait between batches)
 * 
 * Usage:
 *   node scripts/generate-embeddings-minimax.cjs              # Process all (rate-limited)
 *   node scripts/generate-embeddings-minimax.cjs --dry-run    # Test with 3 tools
 *   node scripts/generate-embeddings-minimax.cjs --batch=50  # Process 50 then stop
 */
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const MINIMAX_KEY = process.env.MINIMAX_API_KEY || 
  require('child_process').execSync('grep MINIMAX_API_KEY ~/.hermes/.env 2>/dev/null | cut -d= -f2 | tr -d "\\r"').toString().trim();

const EMBEDDING_URL = 'https://api.minimax.io/v1/embeddings';
const BATCH_SIZE = 10;
const RATE_LIMIT_WAIT = 65; // seconds between batches (MiniMax RPM limit)

function randDelay(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function sleep(seconds) {
  return new Promise(resolve => setTimeout(resolve, seconds * 1000));
}

function buildBilingualText(tool) {
  const parts = [];
  
  // Spanish first, then English
  if (tool.description_es) parts.push(tool.description_es.replace(/<[^>]*>/g, '').substring(0, 500));
  if (tool.description_agentia) parts.push(tool.description_agentia.replace(/<[^>]*>/g, '').substring(0, 500));
  if (tool.features_es?.length) parts.push(tool.features_es.slice(0, 3).join(' ').substring(0, 300));
  if (tool.features_agentia?.length) parts.push(tool.features_agentia.slice(0, 3).join(' ').substring(0, 300));
  if (tool.best_for_es) parts.push(tool.best_for_es.substring(0, 200));
  if (tool.best_for_agentia) parts.push(tool.best_for_agentia.substring(0, 200));
  if (tool.name) parts.push(tool.name);
  if (tool.tagline) parts.push(tool.tagline);
  
  return parts.join(' [SEP] ').substring(0, 2000);
}

async function fetchEmbedding(text, attempt = 1) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30 * 1000);

    const response = await fetch(EMBEDDING_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Authorization': `Bearer ${MINIMAX_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'embed-v1.5',
        texts: [text],
        type: 'db',
      }),
    });

    clearTimeout(timeout);
    const data = await response.json();

    if (data.base_resp?.status_code === 1002) {
      return { error: 'rate_limited', retry_after: RATE_LIMIT_WAIT };
    }

    if (data.vectors && data.vectors[0] && data.vectors[0].embedding) {
      return { embedding: data.vectors[0].embedding };
    }

    if (data.base_resp?.status_code !== 0) {
      return { error: `api_error: ${data.base_resp?.status_msg}` };
    }

    return { error: 'no_vectors' };
  } catch (e) {
    if (e.name === 'AbortError') return { error: 'timeout' };
    return { error: e.message };
  }
}

async function processTool(tool) {
  const text = buildBilingualText(tool);
  const result = await fetchEmbedding(text);

  if (result.error === 'rate_limited') {
    return { tool_id: tool.id, name: tool.name, status: 'rate_limited', wait: result.retry_after };
  }

  if (result.error) {
    return { tool_id: tool.id, name: tool.name, status: 'error', detail: result.error };
  }

  // Update DB with embedding
  const { error } = await supabase.rpc('update_tool_embedding', {
    p_id: tool.id,
    p_embedding: result.embedding,
    p_embedding_model: 'minimax/embed-v1.5',
  }).catch(() => {
    // Fallback: direct update if RPC doesn't exist
    return supabase.from('tools').update({
      embedding: result.embedding,
      embedding_model: 'minimax/embed-v1.5',
    }).eq('id', tool.id);
  });

  return {
    tool_id: tool.id,
    name: tool.name,
    status: error ? 'db_error' : 'success',
    dim: result.embedding.length,
  };
}

async function getUnembeddedTools(limit) {
  const { data } = await supabase
    .from('tools')
    .select('id, name, description_agentia, description_es, features_agentia, features_es, best_for_agentia, best_for_es, tagline, embedding')
    .is('embedding', null)
    .limit(limit);
  return data || [];
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const singleBatch = args.find(a => a.startsWith('--batch='))?.split('=')[1];
  const limit = singleBatch ? parseInt(singleBatch) : 999999;

  console.log('='.repeat(60));
  console.log('EMBEDDING GENERATOR (MiniMax)');
  console.log('='.repeat(60));

  const tools = await getUnembeddedTools(limit);
  console.log(`Tools without embeddings: ${tools.length}`);

  if (tools.length === 0) {
    // Check total
    const { count } = await supabase.from('tools').select('*', { count: 'exact', head: true });
    console.log(`Total tools in DB: ${count}`);
    const { count: embedded } = await supabase.from('tools').select('*', { count: 'exact', head: true }).not('embedding', 'is', null);
    console.log(`With embeddings: ${embedded}`);
    return;
  }

  if (dryRun) {
    console.log(`\nDRY RUN - testing ${Math.min(3, tools.length)} tools:`);
    for (const tool of tools.slice(0, 3)) {
      const text = buildBilingualText(tool);
      console.log(`  ${tool.name}: "${text.substring(0, 80)}..." (${text.length} chars)`);
    }
    return;
  }

  let processed = 0;
  let errors = 0;
  let rateLimited = 0;

  for (let i = 0; i < tools.length; i++) {
    const tool = tools[i];
    process.stdout.write(`[${i + 1}/${tools.length}] ${tool.name}... `);

    const result = await processTool(tool);

    if (result.status === 'rate_limited') {
      console.log(`RATE LIMITED - waiting ${result.wait}s...`);
      await sleep(result.wait);
      // Retry immediately
      const retry = await processTool(tool);
      if (retry.status === 'success') {
        console.log(`✅ dim=${retry.dim}`);
        processed++;
      } else {
        console.log(`❌ ${retry.status}: ${retry.detail || retry.error}`);
        errors++;
      }
    } else if (result.status === 'success') {
      console.log(`✅ dim=${result.dim}`);
      processed++;
    } else {
      console.log(`❌ ${result.detail || result.error}`);
      errors++;
    }

    // Small random delay between requests
    if (i < tools.length - 1 && result.status !== 'rate_limited') {
      await sleep(randDelay(2, 5));
    }
  }

  console.log(`\n${'='.repeat(60)}`);
  console.log(`DONE: ${processed} ok, ${errors} errors, ${rateLimited} rate-limited`);
}

main().catch(console.error);

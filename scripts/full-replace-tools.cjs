#!/usr/bin/env node
/**
 * FULL REPLACE: Wipe all tools and re-upload from Futurepedia batch JSONs
 * This replaces BOTH:
 *   1. Original (source_url=null) tools that were seeded/seeded with LLM data
 *   2. Existing Futurepedia tools with fresh scraped data
 * 
 * Usage: node full-replace-tools.cjs
 * DANGEROUS: Deletes all tools then re-uploads from JSON files
 */

require('dotenv').config({ path: './.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const CAT_MAP = {
  'ai-tools': 'other', 'chatbot': 'chatbots', 'image-generator': 'image', 'video-editor': 'video',
  'writing': 'content', 'productivity': 'productivity', 'marketing': 'marketing',
  'seo': 'marketing', 'design': 'content', 'code': 'code', 'audio': 'audio',
  'agents': 'agents', 'chatbots': 'chatbots', 'image': 'image', 'video': 'video',
  'product': 'productivity', 'business': 'productivity', 'analytics': 'productivity',
  'research': 'productivity', 'education': 'content', 'social': 'marketing',
  'sales': 'marketing', 'assistant': 'agents', 'api': 'code', 'open-source': 'other',
  'no-code': 'productivity', 'low-code': 'productivity'
};

const VALID_CATS = ['agents', 'productivity', 'content', 'other', 'marketing', 'code', 'video', 'audio', 'chatbots'];
const VALID_PRICING = ['free', 'freemium', 'paid', 'contact'];

function mapCategory(categories) {
  if (!categories || !categories.length) return 'other';
  const first = categories[0];
  const raw = typeof first === 'string' ? first : (first?.slug || first?.name || 'other');
  return CAT_MAP[raw] || raw;
}

function validateCat(cat) {
  return VALID_CATS.includes(cat) ? cat : 'other';
}

function validatePricing(p) {
  return VALID_PRICING.includes(p) ? p : 'free';
}

function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function main() {
  console.log('╔══════════════════════════════════════════════════╗');
  console.log('║  FULL REPLACE: Wipe & Reload from Futurepedia   ║');
  console.log('╚══════════════════════════════════════════════════╝\n');

  // Step 1: Count current tools
  console.log('[1/5] Current DB state...');
  const { count: beforeCount } = await supabase.from('tools').select('*', { count: 'exact', head: true });
  console.log(`  Tools in DB: ${beforeCount}`);

  // Step 2: Load all batch JSONs
  console.log('\n[2/5] Loading batch JSONs from /tmp...');
  const batchFiles = fs.readdirSync('/tmp')
    .filter(f => f.startsWith('futurepedia-full-batch-') && f.endsWith('.json'))
    .sort();

  const allTools = [];
  for (const file of batchFiles) {
    try {
      const data = JSON.parse(fs.readFileSync('/tmp/' + file, 'utf-8'));
      allTools.push(...(data.tools || []));
    } catch(e) {
      console.log(`  Error reading ${file}: ${e.message}`);
    }
  }
  console.log(`  Loaded ${allTools.length} tools from ${batchFiles.length} batch files`);

  // Step 3: Delete ALL tools from DB
  console.log('\n[3/5] Deleting all tools from DB...');
  const { error: deleteError } = await supabase.from('tools').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  
  if (deleteError) {
    console.log(`  Delete error: ${deleteError.message}`);
    console.log('  Trying batch delete...');
    // Delete in smaller batches
    const { data: allSlugs } = await supabase.from('tools').select('id');
    let del = 0;
    for (const row of allSlugs || []) {
      await supabase.from('tools').delete().eq('id', row.id);
      del++;
      if (del % 50 === 0) { process.stdout.write(`\r  Deleted ${del}...`); }
    }
    console.log(`\n  Deleted: ${del}`);
  } else {
    console.log('  ✓ All tools deleted');
  }

  await delay(500);

  // Step 4: Verify DB is empty
  const { count: emptyCount } = await supabase.from('tools').select('*', { count: 'exact', head: true });
  console.log(`  DB now has ${emptyCount} tools`);

  // Step 5: Upload all tools from batch JSONs
  console.log(`\n[4/5] Uploading ${allTools.length} tools...`);
  
  let ok = 0, fail = 0;
  const errors = [];

  for (const tool of allTools) {
    const { name, slug, tagline, description, logo_url, website_url, pricing_type, price_monthly, features, categories, has_api, unique_value, pros, cons, use_cases, avg_rating, review_count, supported_languages } = tool;

    const s = slug || name?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || '';
    if (!s) { fail++; continue; }

    const cat = validateCat(mapCategory(categories));

    const record = {
      name: name || s,
      slug: s,
      tagline: tagline || null,
      description: description || null,
      long_description: unique_value || null,
      logo_url: logo_url || null,
      website_url: website_url || `https://www.futurepedia.io/tool/${s}`,
      source_url: `https://www.futurepedia.io/tool/${s}`,
      category: cat,
      pricing_type: validatePricing(pricing_type),
      price_monthly: price_monthly || null,
      features: Array.isArray(features) ? features : [],
      pros: Array.isArray(pros) ? pros : [],
      cons: Array.isArray(cons) ? cons : [],
      use_cases: Array.isArray(use_cases) ? use_cases : [],
      avg_rating: typeof avg_rating === 'number' ? avg_rating : 0,
      review_count: typeof review_count === 'number' ? review_count : 0,
      supported_languages: Array.isArray(supported_languages) ? supported_languages : ['en'],
      api_available: Boolean(has_api),
      updated_at: new Date().toISOString()
    };

    const { error } = await supabase.from('tools').insert(record);
    if (error) {
      fail++;
      if (errors.length < 10) errors.push(`${s}: ${error.message}`);
    } else {
      ok++;
    }

    if ((ok + fail) % 100 === 0) {
      process.stdout.write(`\r  Uploaded: ${ok} | Failed: ${fail} (${Math.round((ok+fail)/allTools.length*100)}%)`);
    }

    await delay(100);
  }

  console.log(`\n\n  ✓ Uploaded: ${ok} | ✗ Failed: ${fail}`);

  if (errors.length > 0) {
    console.log('\n  First errors:');
    errors.forEach(e => console.log('   ', e));
  }

  // Final check
  console.log('\n[5/5] Final verification...');
  await delay(1000);
  const { count: finalCount } = await supabase.from('tools').select('*', { count: 'exact', head: true });
  const { count: localLogos } = await supabase.from('tools').select('*', { count: 'exact', head: true }).like('logo_url', '/logos/%');
  const { count: nullLogos } = await supabase.from('tools').select('*', { count: 'exact', head: true }).or('logo_url.is.null,logo_url.eq.');

  console.log(`\n╔══════════════════════════════════════════════════╗`);
  console.log(`║  Total tools in DB:     ${finalCount.toString().padStart(6)}`);
  console.log(`║  Local logos:            ${localLogos.toString().padStart(6)}`);
  console.log(`║  Null/empty logos:       ${nullLogos.toString().padStart(6)}`);
  console.log(`║  Uploaded from JSON:    ${ok.toString().padStart(6)}`);
  console.log(`╚══════════════════════════════════════════════════╝`);
}

main().catch(console.error);
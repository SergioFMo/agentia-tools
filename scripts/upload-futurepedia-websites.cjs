#!/usr/bin/env node
/**
 * Upload Futurepedia scraped data to Supabase (full fields)
 * Usage: node upload-futurepedia-full.cjs
 */

require('dotenv').config({ path: './.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const files = [
  '/tmp/test-claude-website3.json',
  '/tmp/test-chatgpt-website.json',
  '/tmp/test-perplexity-website.json'
];

async function uploadTool(tool) {
  const {
    name, slug, tagline, description, logo_url, website_url,
    pricing_type, price_monthly, price_yearly, pricing_tiers,
    features, pros, cons, use_cases, unique_value,
    avg_rating, review_count, votes_count, review_scores,
    social_links, verified, updated_date, has_api, has_embed,
    video_url, source_url, categories, alternatives
  } = tool;

  const s = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const toolRecord = {
    name,
    slug: s,
    tagline,
    description,
    long_description: unique_value,
    logo_url,
    website_url: website_url || `https://www.futurepedia.io/tool/${s}`,
    source_url: source_url || `https://www.futurepedia.io/tool/${s}`,
    category: 'other',
    pricing_type: pricing_type || 'free',
    price_monthly: price_monthly || null,
    price_yearly: price_yearly || null,
    pricing_tiers: pricing_tiers || [],
    features: features || [],
    use_cases: use_cases || [],
    pros: pros || [],
    cons: cons || [],
    avg_rating: avg_rating || 0,
    review_count: review_count || 0,
    votes_count: votes_count || 0,
    review_scores: review_scores || {},
    social_links: social_links || {},
    verified: verified || false,
    updated_date: updated_date || null,
    api_available: has_api || false,
    has_embed: has_embed || false,
    video_url: video_url || null,
    categories: categories || [],
    alternatives: alternatives || [],
    updated_at: new Date().toISOString()
  };

  const { data, error } = await supabase
    .from('tools')
    .upsert(toolRecord, { onConflict: 'slug' })
    .select()
    .single();

  if (error) {
    console.error(`  ✗ ${name}: ${error.message}`);
    return false;
  }

  console.log(`  ✓ ${name}`);
  console.log(`    website_url: ${website_url}`);
  console.log(`    logo_url: ${logo_url ? '✓' : '✗'}`);
  console.log(`    Rating: ${avg_rating}/5 | Votes: ${votes_count}`);
  console.log(`    API: ${has_api ? '✓' : '✗'} | Verified: ${verified ? '✓' : '✗'}`);
  return true;
}

async function main() {
  console.log('╔═══════════════════════════════════════════════╗');
  console.log('║  Upload Futurepedia (official URLs) to Supabase   ║');
  console.log('╚═══════════════════════════════════════════════╝\n');

  let ok = 0, fail = 0;

  for (const f of files) {
    if (!fs.existsSync(f)) {
      console.log(`⚠ File not found: ${f}`);
      continue;
    }

    const content = fs.readFileSync(f, 'utf-8');
    const data = JSON.parse(content);

    for (const tool of data.tools || []) {
      const r = await uploadTool(tool);
      r ? ok++ : fail++;
      await new Promise(r => setTimeout(r, 300));
    }
  }

  console.log('\n╔═══════════════════════════════════════════════╗');
  console.log(`║  Done: ${ok} uploaded, ${fail} errors`);
  console.log('╚═══════════════════════════════════════════════╝');
}

main().catch(console.error);
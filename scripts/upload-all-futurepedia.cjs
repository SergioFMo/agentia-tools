#!/usr/bin/env node
/**
 * Upload all Futurepedia scraped data (1,400 tools) to Supabase
 * Reads from /tmp/futurepedia-full-batch-[0-69].json
 * Usage: node upload-all-futurepedia.cjs
 */

require('dotenv').config({ path: './.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Batch files from scraping (70 files, 0-69)
const BATCH_DIR = '/tmp';
const BATCH_PATTERN = 'futurepedia-full-batch-';
const BATCH_COUNT = 70;

async function uploadTool(tool) {
  const {
    name, slug, tagline, description, logo_url, website_url,
    pricing_type, price_monthly, price_yearly, pricing_tiers,
    features, pros, cons, use_cases, unique_value,
    avg_rating, review_count, votes_count, review_scores,
    social_links, verified, updated_date, has_api, has_embed,
    video_url, source_url, categories, alternatives
  } = tool;

  const s = slug || (name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  // Local logo path
  const localLogo = `/logos/${s}.png`;

  // category must be a valid enum value (string), not an object
    let cat = 'other';
    if (categories && categories.length > 0) {
      const first = categories[0];
      if (typeof first === 'string') cat = first;
      else if (first && (first.name || first.slug)) cat = first.slug || first.name;
    }
    // Map common slugs/keywords to valid enum values
    const catMap = {
      'ai-tools': 'other', 'chatbot': 'chatbots', 'image-generator': 'image', 'video-editor': 'video',
      'writing': 'content', 'productivity': 'productivity', 'marketing': 'marketing',
      'seo': 'marketing', 'design': 'content', 'code': 'code', 'audio': 'audio',
      'agents': 'agents', 'chatbots': 'chatbots', 'image': 'image', 'video': 'video',
      'writing': 'content', 'product': 'productivity', 'business': 'productivity',
      'analytics': 'productivity', 'research': 'productivity', 'education': 'content',
      'social': 'marketing', 'sales': 'marketing', 'assistant': 'agents',
      'productivity': 'productivity', 'content': 'content', 'marketing': 'marketing',
      'code': 'code', 'video': 'video', 'audio': 'audio', 'image': 'image',
      'chatbot': 'chatbots', 'search': 'productivity', 'api': 'code'
    };
    cat = catMap[cat] || cat;

    const toolRecord = {
    name: name || 'Unknown',
    slug: s,
    tagline: tagline || null,
    description: description || null,
    long_description: unique_value || null,
    logo_url: logo_url || null,
    website_url: website_url || `https://www.futurepedia.io/tool/${s}`,
    source_url: source_url || `https://www.futurepedia.io/tool/${s}`,
    category: cat,
    pricing_type: (() => {
      const p = pricing_type || 'free';
      const valid = ['free', 'freemium', 'paid', 'contact'];
      return valid.includes(p) ? p : 'free';
    })(),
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
    .select('slug')
    .single();

  if (error) {
    return { success: false, name: name || s, error: error.message };
  }
  return { success: true, name: name || s };
}

async function main() {
  console.log('╔═══════════════════════════════════════════════╗');
  console.log('║  Upload 1,400 Futurepedia Tools to Supabase   ║');
  console.log('╚═══════════════════════════════════════════════╝\n');

  // Load all batch files
  const allTools = [];
  for (let i = 0; i < BATCH_COUNT; i++) {
    const filePath = path.join(BATCH_DIR, `${BATCH_PATTERN}${i}.json`);
    if (!fs.existsSync(filePath)) {
      console.log(`⚠ Missing batch file: ${filePath}`);
      continue;
    }
    const content = fs.readFileSync(filePath, 'utf-8');
    let data;
    try {
      data = JSON.parse(content);
    } catch (e) {
      console.log(`⚠ Invalid JSON in batch ${i}`);
      continue;
    }
    const tools = Array.isArray(data) ? data : (data.tools || []);
    allTools.push(...tools);
    process.stdout.write(`\r  Loaded batch ${i}: ${allTools.length} tools total`);
  }
  console.log(`\n\n✓ Total tools loaded: ${allTools.length}`);

  // Check current count
  const { count: beforeCount } = await supabase
    .from('tools')
    .select('*', { count: 'exact', head: true });
  console.log(`📊 Tools in DB before upload: ${beforeCount}`);

  // Upload in batches of 50 to avoid huge transactions
  let ok = 0, fail = 0;
  const BATCH_SIZE = 50;
  
  for (let i = 0; i < allTools.length; i += BATCH_SIZE) {
    const batch = allTools.slice(i, i + BATCH_SIZE);
    const promises = batch.map(t => uploadTool(t).catch(e => ({ success: false, name: t.name || '?', error: e.message })));
    const results = await Promise.all(promises);
    
    for (const r of results) {
      if (r.success) {
        ok++;
      } else {
        fail++;
        if (fail <= 5) console.error(`  ✗ ${r.name}: ${r.error}`);
      }
    }
    
    process.stdout.write(`\r  Progress: ${i + batch.length}/${allTools.length} — ✓ ${ok} | ✗ ${fail}`);
    
    // Rate limit
    await new Promise(r => setTimeout(r, 500));
  }
  console.log('\n');

  // Final count
  const { count: afterCount } = await supabase
    .from('tools')
    .select('*', { count: 'exact', head: true });

  console.log('╔═══════════════════════════════════════════════╗');
  console.log(`║  Upload complete: ${ok} ok, ${fail} errors`);
  console.log(`║  Total in database: ${afterCount} tools`);
  console.log('╚═══════════════════════════════════════════════╝');
}

main().catch(console.error);
#!/usr/bin/env node
/**
 * Upload Futurepedia scraped data to Supabase
 * Maps scraped data to existing schema columns
 * Usage: node upload-futurepedia.cjs
 */

require('dotenv').config({ path: './.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const files = [
  '/tmp/futurepedia-claude.json',
  '/tmp/futurepedia-chatgpt.json',
  '/tmp/futurepedia-perplexity.json'
];

// Map Futurepedia categories to our enum
const categoryMap = {
  'ai-agents': 'agents', 'ai-chatbots': 'agents',
  'code-assistants': 'code', 'code-generator': 'code',
  'writing-generators': 'writing', 'copywriting': 'content',
  'marketing': 'marketing', 'seo': 'marketing',
  'video-generators': 'video', 'text-to-video': 'video',
  'image-generators': 'design', 'design-generators': 'design',
  'text-to-speech': 'audio', 'audio-editing': 'audio',
  'music': 'audio', 'transcriber': 'audio',
  'productivity': 'productivity', 'personal-assistant': 'productivity',
  'research': 'research', 'spreadsheets': 'analytics',
  'low-code': 'code', 'no-code': 'productivity',
  'automation': 'productivity', 'workflows': 'productivity',
  'social-media': 'marketing', 'finance': 'finance',
  'project-management': 'productivity', 'students': 'other',
  'fitness': 'other', 'fashion': 'other',
  'avatar': 'design', '3d': 'design',
  'logo-generator': 'design', 'portrait-generators': 'design',
  'video-editing': 'video', 'video-enhancer': 'video',
  'paraphrasing': 'writing', 'prompt-generators': 'content',
  'storyteller': 'content', 'website-builders': 'other'
};

function mapCategory(slug) {
  return categoryMap[slug] || 'other';
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function uploadTool(tool) {
  const {
    name, slug, tagline, description, logo_url, website_url,
    pricing_type, price_monthly, price_yearly, pricing_tiers,
    features, pros, cons, use_cases, unique_value,
    avg_rating, review_count, has_api, source_url,
    categories
  } = tool;

  // Determine primary category
  let primaryCategory = 'other';
  let subcategories = [];
  if (categories && categories.length > 0) {
    // Use first real category
    for (const c of categories) {
      if (c.slug && categoryMap[c.slug]) {
        primaryCategory = mapCategory(c.slug);
        subcategories.push(c.name);
        break;
      }
    }
  }

  // Build tool record (only existing schema columns)
  const toolRecord = {
    name: name || '',
    slug: slug || slugify(name),
    tagline: tagline || null,
    description: description || null,
    long_description: unique_value || null,
    logo_url: logo_url || null,
    website_url: website_url || `https://www.futurepedia.io/tool/${slug}`,
    category: primaryCategory,
    subcategory: subcategories[0] || null,
    pricing_type: pricing_type || 'free',
    price_monthly: price_monthly || null,
    price_yearly: price_yearly || null,
    features: features || [],
    use_cases: use_cases || [],
    pros: pros || [],
    cons: cons || [],
    avg_rating: avg_rating || 0,
    review_count: review_count || 0,
    api_available: has_api || false,
    categories: categories || [],
    pricing_tiers: pricing_tiers || [],
    updated_at: new Date().toISOString()
  };

  const { data: upsertedTool, error: upsertError } = await supabase
    .from('tools')
    .upsert(toolRecord, { onConflict: 'slug' })
    .select()
    .single();

  if (upsertError) {
    console.error(`  ✗ Error upserting ${name}:`, upsertError.message);
    return null;
  }

  console.log(`  ✓ Upserted: ${name} (${upsertedTool.id})`);
  console.log(`    Category: ${primaryCategory}`);
  console.log(`    Rating: ${avg_rating}/5 | Votes: ${review_count}`);
  console.log(`    Logo: ${logo_url ? '✓' : '✗'}`);
  console.log(`    Pricing: ${pricing_type} (${price_monthly ? '$' + price_monthly + '/mo' : 'N/A'})`);
  console.log(`    Features: ${features?.length || 0} | Pros: ${pros?.length || 0} | Cons: ${cons?.length || 0}`);
  console.log(`    Use cases: ${use_cases?.length || 0}`);

  return upsertedTool;
}

async function main() {
  console.log('╔═══════════════════════════════════════════════╗');
  console.log('║  Upload Futurepedia Data to Supabase     ║');
  console.log('╚═══════════════════════════════════════════════╝\n');

  let totalUploaded = 0;
  let totalErrors = 0;

  for (const file of files) {
    if (!fs.existsSync(file)) {
      console.log(`⚠ File not found: ${file}`);
      continue;
    }

    const content = fs.readFileSync(file, 'utf-8');
    const data = JSON.parse(content);

    console.log(`\n📁 Processing: ${file}`);
    console.log(`   Tools in file: ${data.tools?.length || 0}`);

    for (const tool of data.tools || []) {
      const result = await uploadTool(tool);
      if (result) totalUploaded++;
      else totalErrors++;
      await new Promise(r => setTimeout(r, 500));
    }
  }

  console.log('\n╔═══════════════════════════════════════════════╗');
  console.log('║  Upload Complete');
  console.log(`║  Uploaded: ${totalUploaded}`);
  console.log(`║  Errors: ${totalErrors}`);
  console.log('╚═══════════════════════════════════════════════╝');

  const { count } = await supabase
    .from('tools')
    .select('*', { count: 'exact', head: true });

  console.log(`\n📊 Total tools in database: ${count}`);
}

main().catch(console.error);
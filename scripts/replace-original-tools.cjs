#!/usr/bin/env node
/**
 * Replace original (pre-scraping) tools with fresh Futurepedia scraped data
 * 1. Get all slugs from batch JSON files (scraped data)
 * 2. Delete tools from DB that have source_url=null (original tools) AND are in batch data
 * 3. Re-upload from batch JSONs
 * 
 * Usage: node replace-original-tools.cjs
 */

require('dotenv').config({ path: './.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const CAT_MAP = {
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

async function main() {
  console.log('╔══════════════════════════════════════════════════╗');
  console.log('║  Replace Original Tools with Futurepedia Data   ║');
  console.log('╚══════════════════════════════════════════════════╝\n');

  // Step 1: Load all scraped tools from batch JSONs
  console.log('[1/4] Loading scraped data from batch JSONs...');
  const batchFiles = fs.readdirSync('/tmp')
    .filter(f => f.startsWith('futurepedia-full-batch-') && f.endsWith('.json'))
    .sort();

  const allScraped = [];
  for (const file of batchFiles) {
    try {
      const data = JSON.parse(fs.readFileSync('/tmp/' + file, 'utf-8'));
      const tools = data.tools || [];
      allScraped.push(...tools);
    } catch(e) {
      console.log('  Error reading', file, e.message);
    }
  }
  console.log(`  Loaded ${allScraped.length} tools from ${batchFiles.length} batch files`);

  const scrapedSlugs = new Set(allScraped.map(t => t.slug));
  console.log(`  Unique scraped slugs: ${scrapedSlugs.size}`);

  // Step 2: Find original tools (source_url is null) that exist in our scraped data
  console.log('\n[2/4] Finding original tools to replace...');
  
  // Get tools with null source_url
  const { data: originalTools } = await supabase
    .from('tools')
    .select('slug, name, website_url, logo_url')
    .is('source_url', null);

  console.log(`  Total tools with null source_url: ${originalTools?.length || 0}`);

  // Filter: only those that are in scraped data
  const toReplace = (originalTools || []).filter(t => scrapedSlugs.has(t.slug));
  console.log(`  Of these, in scraped data (will be replaced): ${toReplace.length}`);
  
  if (toReplace.length > 0) {
    console.log('  Tools to replace:');
    toReplace.forEach(t => console.log(`    ${t.slug}: ${t.name} (${t.website_url?.slice(0,50)})`));
  }

  // Step 3: Delete original tools that will be replaced
  if (toReplace.length > 0) {
    console.log('\n[3/4] Deleting original tools...');
    let deleted = 0, errors = 0;
    for (const tool of toReplace) {
      const { error } = await supabase
        .from('tools')
        .delete()
        .eq('slug', tool.slug);
      
      if (error) { errors++; console.log(`  ✗ ${tool.slug}: ${error.message}`); }
      else { deleted++; }
      
      // Rate limit
      await new Promise(r => setTimeout(r, 150));
    }
    console.log(`  Deleted: ${deleted} | Errors: ${errors}`);
  } else {
    console.log('\n[3/4] Nothing to delete');
  }

  // Step 4: Re-upload scraped data for those slugs
  console.log('\n[4/4] Uploading scraped data...');
  const scrapedToUpload = allScraped.filter(t => toReplace.some(r => r.slug === t.slug));
  console.log(`  Tools to re-upload: ${scrapedToUpload.length}`);

  let ok = 0, fail = 0;
  const validPricing = ['free', 'freemium', 'paid', 'contact'];
  const validCat = ['agents', 'productivity', 'content', 'other', 'marketing', 'code', 'video', 'audio', 'chatbots'];

  for (const tool of scrapedToUpload) {
    const { name, slug, tagline, description, logo_url, website_url, pricing_type, price_monthly, features, categories, has_api } = tool;
    const s = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-\$)/g, '');

    let cat = 'other';
    if (categories && categories.length > 0) {
      const first = categories[0];
      cat = typeof first === 'string' ? first : (first?.slug || first?.name || 'other');
    }
    cat = CAT_MAP[cat] || cat;

    const record = {
      name, slug: s,
      tagline: tagline || null,
      description: description || null,
      logo_url: logo_url || null,
      website_url: website_url || `https://www.futurepedia.io/tool/${s}`,
      source_url: `https://www.futurepedia.io/tool/${s}`,
      category: validCat.includes(cat) ? cat : 'other',
      pricing_type: validPricing.includes(pricing_type) ? pricing_type : 'free',
      price_monthly: price_monthly || null,
      features: features || [],
      api_available: has_api || false,
      updated_at: new Date().toISOString()
    };

    const { error } = await supabase.from('tools').upsert(record, { onConflict: 'slug' });
    if (error) { fail++; console.log(`  ✗ ${name}: ${error.message}`); }
    else { ok++; }
    
    await new Promise(r => setTimeout(r, 200));
  }

  console.log(`\n✓ Uploaded: ${ok} | ✗ Errors: ${fail}`);

  // Final summary
  console.log('\n╔══════════════════════════════════════════════════╗');
  console.log(`║  ${ok} original tools replaced with fresh data`);
  console.log('╚══════════════════════════════════════════════════╝');
}

main().catch(console.error);
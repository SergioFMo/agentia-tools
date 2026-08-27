#!/usr/bin/env node
/**
 * Agentia Tools - Master Seeding Script
 * Loads all extracted tools into Supabase
 *
 * Usage:
 *   node scripts/seed-all.cjs
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

// Configuration - SET YOUR CREDENTIALS HERE
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'your-anon-key';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Category to enum mapping
function mapCategory(categoryName) {
  const map = {
    'Agentes Autónomos y Multi-Agente': 'agents',
    'Automatización y Workflows': 'productivity',
    'LLMs y Plataformas de Chat': 'other',
    'Redacción y Contenido': 'content',
    'Vídeo y Multimedia IA': 'video',
    'Productividad y Operaciones': 'productivity',
    'SEO y Marketing': 'marketing',
    'Coding y Desarrollo': 'code',
    'Voz y Audio': 'audio'
  };
  return map[categoryName] || 'other';
}

function transformTool(tool) {
  return {
    name: tool.name,
    slug: tool.slug,
    tagline: tool.tagline,
    description: tool.description,
    long_description: tool.long_description || null,
    category: mapCategory(tool.categories?.[0] || 'other'),
    categories: tool.categories || [],
    pricing_type: tool.pricing_type || 'freemium',
    price_monthly: tool.price_monthly || null,
    price_yearly: tool.price_yearly || null,
    pricing_tiers: tool.pricing_tiers || [],
    logo_url: tool.logo_url || null,
    website_url: tool.website_url,
    affiliate_url: tool.affiliate_url || null,
    features: tool.features || [],
    pros: tool.pros || [],
    cons: tool.cons || [],
    best_for: Array.isArray(tool.best_for) ? tool.best_for.join('; ') : (tool.best_for || ''),
    avg_rating: tool.avg_rating || 0,
    review_count: tool.review_count || 0,
    rating: tool.rating || 7,
    is_featured: tool.is_featured || false,
    is_popular: tool.is_popular || false,
    is_premium: tool.is_premium || false,
    support_spanish: tool.support_spanish || false,
    screenshot_url: tool.screenshot_url || null,
    supported_languages: tool.supported_languages || ['en', 'es'],
    embedding: null
  };
}

async function insertTool(toolData) {
  try {
    const { data, error } = await supabase
      .from('tools')
      .insert([toolData])
      .select('id, name')
      .single();

    if (error) {
      if (error.code === '23505') {
        return { success: false, duplicate: true, slug: toolData.slug };
      }
      throw error;
    }
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message, slug: toolData.slug };
  }
}

async function seedAll() {
  console.log('='.repeat(60));
  console.log('🌱 AGENTIA TOOLS - MASTER SEEDING SCRIPT');
  console.log('='.repeat(60));

  // Load all extracted files
  const files = [
    '/tmp/ai-tools-extracted.json',      // Agents
    '/tmp/ai-tools-automation.json',      // Automation
    '/tmp/ai-tools-writing.json'          // Writing
  ];

  let allTools = [];
  for (const file of files) {
    if (fs.existsSync(file)) {
      const tools = JSON.parse(fs.readFileSync(file, 'utf8'));
      allTools = [...allTools, ...tools];
      console.log(`\n📂 Loaded ${tools.length} tools from ${file.split('/').pop()}`);
    }
  }

  console.log(`\n📦 Total tools to seed: ${allTools.length}`);

  let success = 0, duplicates = 0, errors = 0;
  const errorList = [];

  for (const tool of allTools) {
    const transformed = transformTool(tool);
    const result = await insertTool(transformed);

    if (result.success) {
      success++;
      process.stdout.write('✅');
    } else if (result.duplicate) {
      duplicates++;
      process.stdout.write('⚠️');
    } else {
      errors++;
      errorList.push({ slug: result.slug, error: result.error });
      process.stdout.write('❌');
    }

    if ((success + duplicates + errors) % 10 === 0) {
      process.stdout.write(` ${success + duplicates + errors}/${allTools.length}\n`);
    }

    await new Promise(r => setTimeout(r, 50)); // Rate limit
  }

  console.log('\n' + '='.repeat(60));
  console.log('📊 SEEDING SUMMARY');
  console.log('='.repeat(60));
  console.log(`✅ Inserted: ${success}`);
  console.log(`⚠️  Duplicates: ${duplicates}`);
  console.log(`❌ Errors: ${errors}`);

  if (errorList.length > 0) {
    console.log('\n❌ Error details:');
    errorList.slice(0, 5).forEach(e => console.log(`  - ${e.slug}: ${e.error}`));
    if (errorList.length > 5) console.log(`  ... and ${errorList.length - 5} more`);
  }

  // Get stats from database
  console.log('\n📈 Loading stats from database...');

  const { data: totalData } = await supabase.from('tools').select('id', { count: 'exact', head: true });
  const { data: featuredData } = await supabase.from('tools').select('id', { count: 'exact', head: true }).eq('is_featured', true);
  const { data: popularData } = await supabase.from('tools').select('id', { count: 'exact', head: true }).eq('is_popular', true);
  const { data: spanishData } = await supabase.from('tools').select('id', { count: 'exact', head: true }).eq('support_spanish', true);
  const { data: byCategory } = await supabase.from('tools').select('category');

  const categoryCounts = {};
  byCategory?.forEach(t => { categoryCounts[t.category] = (categoryCounts[t.category] || 0) + 1; });

  console.log('\n📊 DATABASE STATS:');
  console.log(`   Total tools: ${totalData || 0}`);
  console.log(`   Featured: ${featuredData || 0}`);
  console.log(`   Popular: ${popularData || 0}`);
  console.log(`   Spanish support: ${spanishData || 0}`);

  console.log('\n📂 By category:');
  Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]).forEach(([cat, count]) => {
    console.log(`   ${cat}: ${count}`);
  });

  // Show top 10 featured
  const { data: topTools } = await supabase
    .from('tools')
    .select('name, slug, rating, is_featured, is_popular')
    .eq('is_featured', true)
    .order('rating', { ascending: false })
    .limit(10);

  console.log('\n⭐ TOP 10 FEATURED TOOLS:');
  topTools?.forEach((t, i) => {
    console.log(`   ${i + 1}. ${t.name} (${t.rating}/10)`);
  });

  console.log('\n🎯 NEXT STEPS:');
  console.log('   1. Generate embeddings (run generate-embeddings.cjs)');
  console.log('   2. Test the Recomendador');
  console.log('   3. Add more categories');
  console.log('='.repeat(60));
}

seedAll().catch(console.error);
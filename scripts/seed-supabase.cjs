#!/usr/bin/env node
/**
 * Agentia Tools - Database Seeding Script
 * Loads extracted AI tools data into Supabase
 *
 * Usage:
 *   node scripts/seed-supabase.js --file=/tmp/ai-tools-extracted.json
 *   node scripts/seed-supabase.js --all
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Configuration - REPLACE WITH YOUR CREDENTIALS
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'your-anon-key';

// Initialize Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Helper function to map category string to enum
function mapCategoryToEnum(categoryName) {
  const categoryMap = {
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
  return categoryMap[categoryName] || 'other';
}

// Helper function to detect pricing type
function detectPricingType(tool) {
  if (tool.pricing_type) return tool.pricing_type;
  if (tool.price_monthly === 0) return 'free';
  if (tool.price_monthly && tool.price_monthly > 0) return 'paid';
  return 'freemium'; // Default
}

// Transform tool data to match database schema
function transformToolData(tool) {
  // Get primary category for legacy field
  const primaryCategory = tool.categories && tool.categories.length > 0
    ? mapCategoryToEnum(tool.categories[0])
    : 'other';

  // Transform best_for array to string
  const bestForText = Array.isArray(tool.best_for)
    ? tool.best_for.join('; ')
    : tool.best_for || '';

  // Build pricing tiers if not provided
  let pricingTiers = tool.pricing_tiers || [];

  if (pricingTiers.length === 0 && tool.price_monthly) {
    pricingTiers = [
      {
        name: 'Free',
        price: 0,
        period: 'month',
        features: ['Basic features', 'Limited usage']
      },
      {
        name: 'Pro',
        price: tool.price_monthly,
        period: 'month',
        features: tool.features || []
      }
    ];
  }

  return {
    name: tool.name,
    slug: tool.slug,
    tagline: tool.tagline,
    description: tool.description,
    long_description: tool.long_description || null,
    category: primaryCategory,
    categories: tool.categories || [],
    subcategory: tool.subcategory || null,
    pricing_type: detectPricingType(tool),
    price_monthly: tool.price_monthly || null,
    price_yearly: tool.price_yearly || null,
    price_details: tool.price_details || null,
    pricing_tiers: pricingTiers,
    logo_url: tool.logo_url || null,
    website_url: tool.website_url,
    affiliate_url: tool.affiliate_url || null,
    docs_url: tool.docs_url || null,
    api_available: tool.api_available || false,
    api_docs_url: tool.api_docs_url || null,
    features: tool.features || [],
    use_cases: tool.use_cases || [],
    pros: tool.pros || [],
    cons: tool.cons || [],
    best_for: bestForText,
    target_audience: tool.target_audience || null,
    supported_languages: tool.supported_languages || ['en', 'es'],
    integration_with: tool.integration_with || [],
    avg_rating: tool.avg_rating || 0,
    review_count: tool.review_count || 0,
    rating: tool.rating || 7,
    is_featured: tool.is_featured || false,
    is_premium: tool.is_premium || false,
    is_popular: tool.is_popular || false,
    support_spanish: tool.support_spanish || false,
    screenshot_url: tool.screenshot_url || null,
    embedding: null // Will be generated later
  };
}

// Insert a single tool into database
async function insertTool(toolData) {
  try {
    const { data, error } = await supabase
      .from('tools')
      .insert([toolData])
      .select()
      .single();

    if (error) {
      // Check if it's a duplicate slug error
      if (error.code === '23505') {
        console.log(`  ⚠️  Duplicate slug: ${toolData.slug} - skipping`);
        return { success: false, error: 'duplicate', tool: toolData.slug };
      }
      throw error;
    }

    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message, tool: toolData.slug };
  }
}

// Load tools from JSON file
function loadToolsFromFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const tools = JSON.parse(content);
    return tools;
  } catch (error) {
    console.error(`❌ Error reading file ${filePath}:`, error.message);
    return [];
  }
}

// Seed database with tools
async function seedDatabase(tools) {
  console.log(`\n📦 Seeding database with ${tools.length} tools...`);

  let successCount = 0;
  let duplicateCount = 0;
  let errorCount = 0;
  const errors = [];

  for (const tool of tools) {
    const transformed = transformToolData(tool);
    const result = await insertTool(transformed);

    if (result.success) {
      successCount++;
      console.log(`  ✅ ${tool.name} (ID: ${result.data.id})`);
    } else if (result.error === 'duplicate') {
      duplicateCount++;
    } else {
      errorCount++;
      errors.push({ tool: tool.name, error: result.error });
      console.log(`  ❌ ${tool.name}: ${result.error}`);
    }

    // Rate limiting to avoid overwhelming the database
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  return { successCount, duplicateCount, errorCount, errors };
}

// Verify data in database
async function verifyDatabase() {
  console.log('\n🔍 Verifying database...');

  const { data: tools, error } = await supabase
    .from('tools')
    .select('id, name, slug, category, rating, is_featured, is_popular')
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) {
    console.error('❌ Error verifying:', error.message);
    return;
  }

  console.log(`\n📊 Database contains ${tools.length} tools (showing last 20):`);
  tools.forEach((tool, i) => {
    const stars = tool.is_featured ? '⭐' : '  ';
    const popular = tool.is_popular ? '🔥' : '  ';
    console.log(`  ${i + 1}. ${stars} ${popular} ${tool.name} (${tool.rating}/10) - ${tool.category}`);
  });
}

// Get statistics
async function getStatistics() {
  const { data: totalTools } = await supabase
    .from('tools')
    .select('id', { count: 'exact', head: true });

  const { data: featuredTools } = await supabase
    .from('tools')
    .select('id', { count: 'exact', head: true })
    .eq('is_featured', true);

  const { data: popularTools } = await supabase
    .from('tools')
    .select('id', { count: 'exact', head: true })
    .eq('is_popular', true);

  const { data: spanishTools } = await supabase
    .from('tools')
    .select('id', { count: 'exact', head: true })
    .eq('support_spanish', true);

  // Category breakdown
  const { data: byCategory } = await supabase
    .from('tools')
    .select('category');

  const categoryCounts = {};
  byCategory?.forEach(t => {
    categoryCounts[t.category] = (categoryCounts[t.category] || 0) + 1;
  });

  return {
    total: totalTools || 0,
    featured: featuredTools || 0,
    popular: popularTools || 0,
    spanish: spanishTools || 0,
    categories: categoryCounts
  };
}

// Main execution
async function main() {
  const args = process.argv.slice(2);
  const fileArg = args.find(arg => arg.startsWith('--file='));
  const all = args.includes('--all');

  console.log('='.repeat(60));
  console.log('🌱 AGENTIA TOOLS - DATABASE SEEDING');
  console.log('='.repeat(60));
  console.log(`📍 Supabase URL: ${SUPABASE_URL}`);

  let allTools = [];

  if (fileArg) {
    const filePath = fileArg.split('=')[1];
    console.log(`\n📂 Loading from: ${filePath}`);
    allTools = loadToolsFromFile(filePath);
  } else if (all) {
    // Load all extracted JSON files
    const files = [
      '/tmp/ai-tools-extracted.json',
      '/tmp/ai-tools-automation.json',
      '/tmp/ai-tools-writing.json'
    ];

    for (const file of files) {
      if (fs.existsSync(file)) {
        console.log(`\n📂 Loading from: ${file}`);
        const tools = loadToolsFromFile(file);
        allTools = [...allTools, ...tools];
      } else {
        console.log(`⚠️  File not found: ${file}`);
      }
    }
  } else {
    console.log('\n⚠️  Please specify --file=<path> or --all');
    console.log('   Example: node scripts/seed-supabase.js --file=/tmp/ai-tools-extracted.json');
    console.log('   Example: node scripts/seed-supabase.js --all');
    return;
  }

  if (allTools.length === 0) {
    console.log('\n❌ No tools to seed. Exiting.');
    return;
  }

  // Seed the database
  const { successCount, duplicateCount, errorCount, errors } = await seedDatabase(allTools);

  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 SEEDING SUMMARY');
  console.log('='.repeat(60));
  console.log(`✅ Successfully inserted: ${successCount}`);
  console.log(`⚠️  Duplicates skipped: ${duplicateCount}`);
  console.log(`❌ Errors: ${errorCount}`);

  if (errors.length > 0) {
    console.log('\n❌ Error details:');
    errors.forEach(err => console.log(`  - ${err.tool}: ${err.error}`));
  }

  // Verify and show statistics
  await verifyDatabase();

  console.log('\n' + '='.repeat(60));
  console.log('📈 DATABASE STATISTICS');
  console.log('='.repeat(60));

  const stats = await getStatistics();
  console.log(`\n📊 Total tools: ${stats.total}`);
  console.log(`⭐ Featured: ${stats.featured}`);
  console.log(`🔥 Popular: ${stats.popular}`);
  console.log(`🇪🇸 Spanish support: ${stats.spanish}`);

  console.log('\n📂 Tools by category:');
  Object.entries(stats.categories)
    .sort(([, a], [, b]) => b - a)
    .forEach(([cat, count]) => {
      console.log(`  ${cat}: ${count}`);
    });

  console.log('\n🎯 Next Steps:');
  console.log('  1. Review the seeded data in Supabase');
  console.log('  2. Generate embeddings with OpenAI API');
  console.log('  3. Test the Recomendador Inteligente');
  console.log('  4. Continue extracting more categories');
  console.log('='.repeat(60));
}

// Run if executed directly
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { seedDatabase, transformToolData, insertTool };

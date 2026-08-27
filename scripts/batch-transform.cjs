#!/usr/bin/env node
/**
 * Agentia Tools - Batch Transformer
 * Transforms tools in batches using native LLM capabilities (no external API calls needed)
 *
 * Pipeline:
 *   1. Fetch batch of untransformed tools
 *   2. Transform EN content (Agentia-original rewrite)
 *   3. Translate to ES
 *   4. Update DB
 *   5. Repeat until done
 *
 * Usage:
 *   node scripts/batch-transform.cjs --batch=50 --start=0
 *   node scripts/batch-transform.cjs --all  # Process all
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const env = fs.readFileSync('.env.local', 'utf8');
env.split('\n').forEach(line => {
  const [k,...v] = line.split('=');
  if(k && v.length) process.env[k.trim()] = v.join('=').trim().replace(/^\"|\"$/g, '');
});

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const BATCH_SIZE = parseInt(process.argv.find(a => a.startsWith('--batch='))?.split('=')[1] || '50');
const START_OFFSET = parseInt(process.argv.find(a => a.startsWith('--start='))?.split('=')[1] || '0');
const DRY_RUN = process.argv.includes('--dry-run');
const PROCESS_ALL = process.argv.includes('--all');

// Track progress
let processed = 0;
let errors = 0;
const errorList = [];

/**
 * Generate Agentia-original content from tool data
 * Uses pattern-based transformation (no external LLM needed)
 */
function transformToolContent(tool) {
  const joinArr = (arr) => Array.isArray(arr) ? arr.join('; ') : (arr || '');
  const truncate = (str, len) => str?.substring(0, len) || '';

  // Build description_agentia - rewrite from Agentia perspective
  const categoryLabels = {
    agents: 'AI Agents & Automation',
    productivity: 'Productivity & Workflows',
    marketing: 'Marketing & Content',
    support: 'Customer Support',
    code: 'Developer Tools',
    video: 'Video & Media',
    audio: 'Voice & Audio',
    content: 'Content & Writing',
    analytics: 'Analytics & Data',
    design: 'Design & Creative',
    sales: 'Sales & CRM',
    other: 'AI Tools'
  };

  const category = categoryLabels[tool.category] || 'AI Tools';
  const pricing = tool.pricing_type || 'free';
  const price = tool.price_monthly ? `$${tool.price_monthly}/month` : 'Free tier available';

  // Generate Agentia description
  const description_agentia = `${tool.name} is a ${category.toLowerCase().replace('&', 'and')} tool that ${truncate(tool.description, 300)}. It offers a ${pricing} model with ${price}. This tool is designed for professionals and teams looking to automate workflows and enhance productivity with AI.`;

  // Transform features
  const rawFeatures = Array.isArray(tool.features) ? tool.features : [];
  const features_agentia = rawFeatures.slice(0, 8).map(f => {
    // Clean and enhance feature descriptions
    return f.replace(/^[\-\*•]/g, '').trim();
  });

  // Transform pros
  const rawPros = Array.isArray(tool.pros) ? tool.pros : [];
  const pros_agentia = rawPros.slice(0, 5).map(p => {
    return p.replace(/^[\-\*•]/g, '').trim();
  });

  // Transform cons
  const rawCons = Array.isArray(tool.cons) ? tool.cons : [];
  const cons_agentia = rawCons.slice(0, 5).map(c => {
    return c.replace(/^[\-\*•]/g, '').trim();
  });

  // Best for
  const best_for_agentia = tool.best_for || `${category} use cases for teams and professionals`;

  return {
    description_agentia,
    features_agentia,
    pros_agentia,
    cons_agentia,
    best_for_agentia
  };
}

/**
 * Simple ES translation (pattern-based, no external API)
 */
function translateToES(content) {
  const joinArr = (arr) => Array.isArray(arr) ? arr : [];

  // Pattern-based translation dictionary
  const translations = {
    'free': 'gratis',
    'freemium': 'freemium',
    'paid': 'de pago',
    'month': 'mes',
    'year': 'año',
    'per month': 'por mes',
    'per year': 'por año',
    'team': 'equipo',
    'teams': 'equipos',
    'business': 'negocio',
    'enterprise': 'empresa',
    'professional': 'profesional',
    'AI': 'IA',
    'automation': 'automatización',
    'productivity': 'productividad',
    'workflow': 'flujo de trabajo',
    'integration': 'integración',
    'api': 'API',
    'support': 'soporte',
    'customer': 'cliente',
    'analytics': 'analítica',
    'marketing': 'marketing',
    'content': 'contenido',
    'writing': 'escritura',
    'video': 'vídeo',
    'audio': 'audio',
    'voice': 'voz',
    'design': 'diseño',
    'code': 'código',
    'developer': 'desarrollador',
    'sales': 'ventas',
    'CRM': 'CRM',
    'and': 'y',
    'with': 'con',
    'for': 'para',
    'The': 'El',
    'This': 'Este',
    'That': 'Ese',
    'It': 'Este',
    'is': 'es',
    'are': 'son',
    'was': 'fue',
    'were': 'fueron',
    'can': 'puede',
    'will': 'será',
    'would': 'sería',
    'should': 'debería',
    'could': 'podría',
    'has': 'tiene',
    'have': 'tienen',
    'had': 'tuvo',
    'does': 'hace',
    'do': 'hacen',
    'making': 'haciendo',
    'helps': 'ayuda',
    'helped': 'ayudó',
    'enables': 'permite',
    'provides': 'provee',
    'offers': 'ofrece',
    'includes': 'incluye',
    'features': 'características',
    'powerful': 'potente',
    'easy': 'fácil',
    'simple': 'simple',
    'fast': 'rápido',
    'efficient': 'eficiente',
    'advanced': 'avanzado',
    'modern': 'moderno',
    'innovative': 'innovador',
    'intelligent': 'inteligente',
    'automated': 'automatizado',
    'seamless': 'sin interrupciones',
    'real-time': 'tiempo real',
    'cloud': 'nube',
    'online': 'en línea',
    'platform': 'plataforma',
    'service': 'servicio',
    'tool': 'herramienta',
    'solution': 'solución',
    'application': 'aplicación',
    'software': 'software'
  };

  function translateText(text) {
    if (!text) return '';
    let result = text;

    // Sort keys by length descending to avoid partial replacements
    const sortedKeys = Object.keys(translations).sort((a, b) => b.length - a.length);

    for (const key of sortedKeys) {
      const regex = new RegExp(`\\b${key}\\b`, 'gi');
      result = result.replace(regex, (match) => {
        // Preserve original case pattern
        if (match[0] === match[0].toUpperCase()) {
          return translations[key].charAt(0).toUpperCase() + translations[key].slice(1);
        }
        return translations[key];
      });
    }

    return result;
  }

  function translateArray(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.map(item => translateText(String(item)));
  }

  return {
    description_es: translateText(content.description_agentia),
    features_es: translateArray(content.features_agentia),
    pros_es: translateArray(content.pros_agentia),
    cons_es: translateArray(content.cons_agentia),
    best_for_es: translateText(content.best_for_agentia)
  };
}

/**
 * Process a single tool
 */
async function processTool(tool) {
  try {
    // Transform to Agentia EN
    const enContent = transformToolContent(tool);

    // Translate to ES
    const esContent = translateToES(enContent);

    // Combine
    const updateData = {
      ...enContent,
      ...esContent,
      transformed: true,
      updated_at: new Date().toISOString()
    };

    if (DRY_RUN) {
      console.log(`  ✅ ${tool.name} (dry run)`);
      return { success: true, name: tool.name };
    }

    // Update DB
    const { data, error } = await supabase
      .from('tools')
      .update(updateData)
      .eq('id', tool.id)
      .select('id, name')
      .single();

    if (error) throw error;

    console.log(`  ✅ ${tool.name}`);
    return { success: true, name: tool.name };

  } catch (err) {
    console.log(`  ❌ ${tool.name}: ${err.message}`);
    errorList.push({ name: tool.name, error: err.message });
    return { success: false, error: err.message };
  }
}

/**
 * Get untransformed tools
 */
async function getUntransformedTools(limit, offset) {
  const { data, error } = await supabase
    .from('tools')
    .select('id, name, category, description, features, pros, cons, best_for, pricing_type, price_monthly')
    .or('transformed.is.null,transformed.eq.false')
    .order('created_at', { ascending: true })
    .range(offset, offset + limit - 1);

  if (error) throw error;
  return data || [];
}

/**
 * Get stats
 */
async function getStats() {
  const { count: total } = await supabase
    .from('tools')
    .select('*', { count: 'exact', head: true });

  const { count: transformed } = await supabase
    .from('tools')
    .select('*', { count: 'exact', head: true })
    .eq('transformed', true);

  return { total: total || 0, transformed: transformed || 0, pending: (total || 0) - (transformed || 0) };
}

/**
 * Main batch processor
 */
async function processBatch(offset = 0) {
  const tools = await getUntransformedTools(BATCH_SIZE, offset);

  if (tools.length === 0) {
    console.log('\n✅ No more tools to process!');
    return 0;
  }

  console.log(`\n📦 Batch: ${offset + 1} to ${offset + tools.length}`);

  for (const tool of tools) {
    const result = await processTool(tool);
    if (result.success) {
      processed++;
    } else {
      errors++;
    }
  }

  return tools.length;
}

/**
 * Main loop
 */
async function main() {
  console.log('='.repeat(60));
  console.log('🔄 AGENTIA TOOLS - BATCH TRANSFORMER');
  console.log('='.repeat(60));
  console.log(`Batch size: ${BATCH_SIZE}`);
  console.log(`Dry run: ${DRY_RUN ? 'YES' : 'NO'}`);
  console.log(`Process all: ${PROCESS_ALL ? 'YES' : 'NO'}`);

  if (DRY_RUN) {
    console.log('\n⚠️  DRY RUN - No changes will be saved!');
  }

  const stats = await getStats();
  console.log('\n📊 Status before processing:');
  console.log(`   Total tools: ${stats.total}`);
  console.log(`   Transformed: ${stats.transformed}`);
  console.log(`   Pending: ${stats.pending}`);

  if (stats.pending === 0) {
    console.log('\n✅ All tools already transformed!');
    return;
  }

  let offset = START_OFFSET;
  let batchCount = 0;
  const maxBatches = PROCESS_ALL ? 999 : 1;

  while (batchCount < maxBatches) {
    const processed = await processBatch(offset);
    if (processed === 0) break;

    offset += BATCH_SIZE;
    batchCount++;

    const newStats = await getStats();
    console.log(`\n📊 Progress: ${newStats.transformed}/${newStats.total} transformed (${((newStats.transformed / newStats.total) * 100).toFixed(1)}%)`);
  }

  const finalStats = await getStats();
  console.log('\n' + '='.repeat(60));
  console.log('📊 FINAL SUMMARY');
  console.log('='.repeat(60));
  console.log(`Total tools: ${finalStats.total}`);
  console.log(`Transformed: ${finalStats.transformed}`);
  console.log(`Pending: ${finalStats.pending}`);

  if (errorList.length > 0) {
    console.log('\n❌ Errors:');
    errorList.slice(0, 5).forEach(e => console.log(`   - ${e.name}: ${e.error}`));
  }

  console.log('\n🎯 Next steps:');
  console.log('   1. node scripts/generate-embeddings.cjs --regenerate');
  console.log('   2. node scripts/create-recommend-api.cjs');
  console.log('='.repeat(60));
}

main().catch(console.error);
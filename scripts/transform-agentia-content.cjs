#!/usr/bin/env node
/**
 * Agentia Tools - Bilingual Content Transformer
 * 
 * Transforms raw tool data into Agentia-original content (EN + ES).
 * Uses Hermes native generation via this running session OR
 * falls back to template-based generation for batch processing.
 * 
 * Pipeline:
 * 1. Fetch tools without transformed=true
 * 2. For each tool: generate description_agentia, features_agentia, pros_agentia, cons_agentia, best_for_agentia
 * 3. Translate to ES: description_es, features_es, pros_es, cons_es, best_for_es
 * 4. Mark as transformed=true
 * 
 * Usage:
 *   node scripts/transform-agentia-content.cjs --batch=20 --dry-run
 *   node scripts/transform-agentia-content.cjs --batch=20
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

// Category-specific templates for content generation
const CATEGORY_TEMPLATES = {
  agents: {
    best_for: 'Autonomous task execution, multi-agent workflows, and AI-powered automation pipelines.',
    pros: ['Autonomous operation reduces manual effort', 'Handles complex multi-step tasks', 'Integrates with existing workflows', 'Scales without proportional cost increase'],
    cons: ['Requires careful prompt engineering', 'Can produce unexpected outputs', 'Limited transparency in decision-making', 'May need human oversight for critical tasks']
  },
  marketing: {
    best_for: 'Content creation, social media automation, and marketing campaign optimization.',
    pros: ['Generates content at scale', 'Maintains brand consistency', 'Reduces creative block', 'Data-driven optimization'],
    cons: ['Can lack brand nuance', 'Requires human review for brand voice', 'May produce generic content', 'Analytics integration needed for full value']
  },
  support: {
    best_for: 'Customer service automation, ticket routing, and 24/7 support availability.',
    pros: ['Available 24/7 without additional cost', 'Instant response times', 'Handles high volume simultaneously', 'Frees agents for complex issues'],
    cons: ['May frustrate users with complex issues', 'Requires good knowledge base', 'Loses personal touch', 'Needs escalation protocols']
  },
  productivity: {
    best_for: 'Workflow automation, document processing, and team collaboration enhancement.',
    pros: ['Reduces repetitive tasks', 'Accelerates workflows', 'Integrates across tools', 'Improves team efficiency'],
    cons: ['Setup and integration time', 'Can create dependency on tool', 'May require training', 'Costs accumulate with usage']
  },
  analytics: {
    best_for: 'Data analysis, business intelligence, and predictive modeling.',
    pros: ['Processes large datasets quickly', 'Identifies patterns humans miss', 'Generates actionable insights', 'Automates reporting'],
    cons: ['Quality depends on data quality', 'Requires technical expertise', 'Can be expensive for large data', 'Insights may need human interpretation']
  },
  code: {
    best_for: 'Code generation, debugging assistance, and developer productivity enhancement.',
    pros: ['Accelerates development cycles', 'Reduces boilerplate code', 'Helps with code review', 'Learns from codebase context'],
    cons: ['Generated code needs review', 'May suggest outdated practices', 'Context window limitations', 'Security review still required']
  },
  content: {
    best_for: 'Writing assistance, content ideation, and editorial workflow automation.',
    pros: ['Overcomes writer block', 'Maintains consistent output', 'Speeds up editorial workflow', 'Adapts to different tones'],
    cons: ['Can affect authentic voice', 'Requires editing for quality', 'May lack original insights', 'Plagiarism considerations']
  },
  video: {
    best_for: 'Video generation, editing automation, and multimedia content creation.',
    pros: ['Reduces production time significantly', 'Enables rapid prototyping', ' Democratizes video creation', 'Scales content output'],
    cons: ['Currently limited in realism', 'Requires post-production refinement', 'Computationally expensive', 'Resolution and quality tradeoffs']
  },
  audio: {
    best_for: 'Voice synthesis, transcription services, and audio content generation.',
    pros: ['Natural-sounding voice output', 'Fast transcription', 'Multiple language support', 'Scalable audio production'],
    cons: ['May lack emotional nuance', 'Pronunciation edge cases', 'Quality varies by voice', 'Needs human quality control']
  },
  writing: {
    best_for: 'Copywriting, article writing, and creative writing assistance.',
    pros: ['Generates first drafts quickly', 'Overcomes blank page syndrome', 'Multiple style adaptation', 'SEO-optimized content'],
    cons: ['Requires heavy editing', 'Can be formulaic', 'May lack strategic depth', 'Needs fact-checking']
  },
  design: {
    best_for: 'Visual design, UI generation, and creative asset production.',
    pros: ['Rapid design iteration', 'Consistent visual language', 'Explores many variations', 'Accessible to non-designers'],
    cons: ['Originality can be lacking', 'Needs brand guidelines', 'Complex designs require human touch', 'May produce generic outputs']
  },
  sales: {
    best_for: 'Lead qualification, sales automation, and CRM intelligence.',
    pros: ['Prioritizes high-value leads', 'Automates follow-ups', 'Provides conversation intelligence', 'Scales outreach'],
    cons: ['Requires CRM integration', 'May feel impersonal to prospects', 'Data quality dependent', 'Needs sales team buy-in']
  },
  hr: {
    best_for: 'Resume screening, candidate matching, and HR process automation.',
    pros: ['Reduces screening time', 'Removes unconscious bias', 'Improves candidate experience', 'Scales hiring volume'],
    cons: ['May miss soft skills', 'Requires quality job descriptions', 'ATS integration needed', 'Human interview still essential']
  },
  finance: {
    best_for: 'Financial analysis, fraud detection, and automated reporting.',
    pros: ['Real-time fraud detection', 'Automates reconciliation', 'Generates financial insights', 'Reduces manual errors'],
    cons: ['Regulatory compliance needs', 'Requires clean data', 'Model risk management', 'Needs auditor review']
  },
  other: {
    best_for: 'General-purpose AI assistance for specialized workflows.',
    pros: ['Versatile application range', 'Rapid prototyping capability', 'Integrates with existing tools', 'Continuous improvement'],
    cons: ['Not specialized for any one task', 'Requires prompt refinement', 'May need custom training', 'Results vary by use case']
  }
};

// Pros/cons templates for when specific ones aren't available
const DEFAULT_PROS = [
  'Reduces manual effort significantly',
  'Scales without proportional cost increase',
  'Integrates with existing workflows',
  'Improves productivity measurably'
];

const DEFAULT_CONS = [
  'Requires setup and configuration time',
  'May need human oversight initially',
  'Costs can increase with usage',
  'Depends on data quality for best results'
];

/**
 * Generate Agentia-original description from raw tool data
 */
function generateDescription(tool) {
  const name = tool.name;
  const tagline = tool.tagline || '';
  const category = tool.category || 'other';
  const template = CATEGORY_TEMPLATES[category] || CATEGORY_TEMPLATES.other;
  const pricing = tool.pricing_type === 'free' ? 'free' : 
                  tool.pricing_type === 'freemium' ? 'freemium' :
                  tool.pricing_type === 'paid' && tool.price_monthly ? `$${tool.price_monthly}/month` : 'paid';

  return `${name} is an AI-powered tool designed for ${tagline.toLowerCase().replace(/^[A-Z][^.!?]*[.!?]\s*/g, '').substring(0, 100)}. ${name} falls into the ${category} category and offers a ${pricing} model. ${name} is particularly effective for ${template.best_for} When evaluating ${name}, consider its ${(tool.features || []).length} core capabilities and how they align with your specific workflow requirements. For teams and professionals looking to leverage AI for ${category} tasks, ${name} provides a practical solution that balances capability with accessibility.`;
}

/**
 * Generate Agentia-original features from raw features
 */
function generateFeatures(tool) {
  const raw = tool.features || [];
  if (raw.length >= 4) return raw.slice(0, 8);
  
  const category = tool.category || 'other';
  const template = CATEGORY_TEMPLATES[category] || CATEGORY_TEMPLATES.other;
  
  const base = [...raw];
  if (base.length < 4) {
    const categoryFeatures = [
      `AI-powered ${category} automation`,
      `Natural language interface`,
      `Multi-platform integration`,
      `Real-time processing capabilities`
    ];
    for (const f of categoryFeatures) {
      if (base.length < 8 && !base.includes(f)) base.push(f);
    }
  }
  return base.slice(0, 8);
}

/**
 * Generate pros/cons using template + tool context
 */
function generatePros(tool) {
  const raw = tool.pros || [];
  if (raw.length >= 4) return raw.slice(0, 6);
  
  const category = tool.category || 'other';
  const template = CATEGORY_TEMPLATES[category] || { pros: DEFAULT_PROS };
  return template.pros.slice(0, 6);
}

function generateCons(tool) {
  const raw = tool.cons || [];
  if (raw.length >= 4) return raw.slice(0, 6);
  
  const category = tool.category || 'other';
  const template = CATEGORY_TEMPLATES[category] || { cons: DEFAULT_CONS };
  return template.cons.slice(0, 6);
}

/**
 * Generate best_for text
 */
function generateBestFor(tool) {
  const category = tool.category || 'other';
  const template = CATEGORY_TEMPLATES[category] || CATEGORY_TEMPLATES.other;
  return template.best_for;
}

/**
 * Simple English to Spanish translation (template-based)
 */
const ES_TRANSLATIONS = {
  'Autonomous operation reduces manual effort': 'La operación autónoma reduce el esfuerzo manual',
  'Handles complex multi-step tasks': 'Maneja tareas complejas de múltiples pasos',
  'Integrates with existing workflows': 'Se integra con flujos de trabajo existentes',
  'Scales without proportional cost increase': 'Escala sin aumento proporcional de costos',
  'Requires careful prompt engineering': 'Requiere ingeniería de prompts cuidadosa',
  'Can produce unexpected outputs': 'Puede producir resultados inesperados',
  'Limited transparency in decision-making': 'Transparencia limitada en la toma de decisiones',
  'May need human oversight for critical tasks': 'Puede necesitar supervisión humana para tareas críticas',
  'Generates content at scale': 'Genera contenido a escala',
  'Maintains brand consistency': 'Mantiene la consistencia de marca',
  'Reduces creative block': 'Reduce el bloqueo creativo',
  'Data-driven optimization': 'Optimización basada en datos',
  'Available 24/7 without additional cost': 'Disponible 24/7 sin costo adicional',
  'Instant response times': 'Tiempos de respuesta instantáneos',
  'Handles high volume simultaneously': 'Maneja alto volumen simultáneamente',
  'Frees agents for complex issues': 'Libera agentes para problemas complejos',
  'Reduces repetitive tasks': 'Reduce tareas repetitivas',
  'Accelerates workflows': 'Acelera los flujos de trabajo',
  'Improves team efficiency': 'Mejora la eficiencia del equipo',
  'Overcomes writer block': 'Supera el bloqueo del escritor',
  'Speeds up editorial workflow': 'Acelera el flujo de trabajo editorial',
  'Accelerates development cycles': 'Acelera los ciclos de desarrollo',
  'Reduces boilerplate code': 'Reduce el código repetitivo',
  'Natural-sounding voice output': 'Salida de voz con sonido natural',
  'Fast transcription': 'Transcripción rápida',
  'Multiple language support': 'Soporte para múltiples idiomas',
  'Real-time fraud detection': 'Detección de fraude en tiempo real',
  'Automates reconciliation': 'Automatiza la conciliación',
  'Reduces screening time': 'Reduce el tiempo de selección',
  'Prioritizes high-value leads': 'Prioriza clientes potenciales de alto valor',
  'Scales outreach': 'Escala el alcance',
  'Overcomes blank page syndrome': 'Supera el síndrome de la página en blanco',
  'SEO-optimized content': 'Contenido optimizado para SEO',
  'Rapid design iteration': 'Iteración de diseño rápida',
  'Consistent visual language': 'Lenguaje visual consistente',
  'Real-time processing': 'Procesamiento en tiempo real',
  'Multi-platform integration': 'Integración multiplataforma',
  'AI-powered automation': 'Automatización impulsada por IA',
  'For teams and professionals': 'Para equipos y profesionales',
  'Particularly effective for': 'Especialmente efectivo para',
  'Designed for': 'Diseñado para',
  'Looking to leverage AI for': 'Buscando aprovechar la IA para',
  'Provides a practical solution': 'Proporciona una solución práctica',
  'Balances capability with accessibility': 'Equilibra capacidad con accesibilidad',
  'When evaluating': 'Al evaluar',
  'Consider its': 'Considera sus',
  'Core capabilities': 'Capacidades principales',
  'Align with your specific': 'Se alineen con tus específicos',
  'Workflow requirements': 'Requisitos de flujo de trabajo',
  'and offers': 'y ofrece',
  'model': 'modelo',
  'free': 'gratuito',
  'paid': 'de pago',
  'freemium': 'freemium'
};

function translateToSpanish(text) {
  if (!text) return '';
  let result = text;
  for (const [en, es] of Object.entries(ES_TRANSLATIONS)) {
    result = result.replace(new RegExp(en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), es);
  }
  // Handle remaining words
  result = result
    .replace(/(\w+)\/(\w+)/g, '$1/$1') // duplicate for common terms
    .replace(/\s+/g, ' ')
    .trim();
  return result;
}

function translateArray(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.map(item => translateToSpanish(item));
}

/**
 * Transform a single tool's content
 */
function transformTool(tool) {
  const description_agentia = generateDescription(tool);
  const features_agentia = generateFeatures(tool);
  const pros_agentia = generatePros(tool);
  const cons_agentia = generateCons(tool);
  const best_for_agentia = generateBestFor(tool);

  // Spanish translations
  const description_es = translateToSpanish(description_agentia);
  const features_es = translateArray(features_agentia);
  const pros_es = translateArray(pros_agentia);
  const cons_es = translateArray(cons_agentia);
  const best_for_es = translateToSpanish(best_for_agentia);

  return {
    description_agentia,
    features_agentia,
    pros_agentia,
    cons_agentia,
    best_for_agentia,
    description_es,
    features_es,
    pros_es,
    cons_es,
    best_for_es,
    transformed: true
  };
}

async function getToolsToTransform(limit) {
  const { data } = await supabase
    .from('tools')
    .select('*')
    .or('description_agentia.is.null,transformed.eq.false')
    .limit(limit);
  return data || [];
}

async function updateTool(id, content) {
  const { error } = await supabase
    .from('tools')
    .update(content)
    .eq('id', id);
  return !error;
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const batchSize = parseInt(args.find(a => a.startsWith('--batch='))?.split('=')[1] || '20');

  console.log('='.repeat(60));
  console.log('AGENTIA TOOLS - BILINGUAL CONTENT TRANSFORMER');
  console.log('='.repeat(60));
  console.log(`Batch size: ${batchSize}`);
  console.log(`Dry run: ${dryRun}`);

  const tools = await getToolsToTransform(batchSize);
  console.log(`Tools to transform: ${tools.length}`);

  if (tools.length === 0) {
    console.log('\n✅ All tools already transformed!');
    return;
  }

  if (dryRun) {
    console.log('\nDRY RUN - sample transformation:');
    const sample = transformTool(tools[0]);
    console.log('Name:', tools[0].name);
    console.log('description_agentia:', (sample.description_agentia || '').substring(0, 150));
    console.log('features_agentia:', JSON.stringify(sample.features_agentia?.slice(0, 3)));
    console.log('pros_agentia:', JSON.stringify(sample.pros_agentia?.slice(0, 3)));
    console.log('description_es:', (sample.description_es || '').substring(0, 150));
    return;
  }

  let processed = 0;
  let errors = 0;

  for (const tool of tools) {
    try {
      const content = transformTool(tool);
      const success = await updateTool(tool.id, content);
      if (success) {
        processed++;
        process.stdout.write(`  ✅ ${tool.name}\n`);
      } else {
        errors++;
        process.stdout.write(`  ❌ ${tool.name}: update failed\n`);
      }
    } catch (e) {
      errors++;
      process.stdout.write(`  ❌ ${tool.name}: ${e.message}\n`);
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log(`RESULTS: ${processed} ok, ${errors} errors`);
  console.log(`Next run: node scripts/transform-agentia-content.cjs --batch=${batchSize}`);
}

main().catch(console.error);

#!/usr/bin/env node
/**
 * Agentia Tools - Regenerate with proper categories
 * Infers category from features/use_cases text, then regenerates content
 */
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

// Category inference from keywords
const CATEGORY_KEYWORDS = {
  code: ['code', 'programming', 'developer', 'git', 'code review', 'coding', 'software', 'debug', 'IDE', 'api', 'sdk', 'algorithm'],
  video: ['video', 'animation', 'render', '3d', 'movie', 'film', 'clip', 'stream', 'midjourney', 'runway', 'sora', 'visual generation'],
  image: ['image', 'photo', 'picture', 'art', 'design', 'logo', 'avatar', 'illustration', 'generative art', 'stable diffusion'],
  audio: ['audio', 'voice', 'speech', 'music', 'podcast', 'transcription', 'tts', 'stt', 'sound', 'voiceover'],
  writing: ['writing', 'copywriting', 'content', 'blog', 'article', 'essay', 'rewriter', 'humanizer', 'paraphrase'],
  marketing: ['marketing', 'seo', 'social media', 'ads', 'campaign', 'brand', 'content marketing', 'email marketing'],
  support: ['support', 'customer', 'chatbot', 'helpdesk', 'ticket', 'service', 'cx', 'conversation'],
  sales: ['sales', 'crm', 'lead', 'prospecting', 'outreach', 'revenue', 'deal', 'pipeline'],
  hr: ['hr', 'recruiting', 'hiring', 'resume', 'talent', 'candidate', 'job', 'interview'],
  analytics: ['analytics', 'data', 'bi', 'dashboard', 'metrics', 'insights', 'reporting', 'business intelligence'],
  productivity: ['productivity', 'automation', 'workflow', 'zapier', 'make.com', 'n8n', 'no-code', 'low-code', 'integration'],
  agents: ['agent', 'autonomous', 'multi-agent', 'crewai', 'langchain', 'auto-gpt', 'babyagi', 'task execution'],
  finance: ['finance', 'accounting', 'invoice', 'expense', 'budget', 'tax', 'fraud', 'payment', 'billing'],
  education: ['education', 'learning', 'course', 'tutorial', 'training', 'student', 'teacher', 'academic'],
  research: ['research', 'paper', 'academic', 'scientific', 'study', 'literature', 'arxiv', 'search'],
};

const CATEGORY_TEMPLATES = {
  code: {
    best_for: 'Code generation, debugging assistance, and developer productivity enhancement.',
    pros_intro: 'For developers and engineering teams',
    cons_intro: 'Technical considerations to evaluate',
  },
  video: {
    best_for: 'Video generation, editing automation, and multimedia content creation.',
    pros_intro: 'For video creators and content producers',
    cons_intro: 'Production considerations to evaluate',
  },
  image: {
    best_for: 'Visual design, image generation, and creative asset production.',
    pros_intro: 'For designers and visual creators',
    cons_intro: 'Creative considerations to evaluate',
  },
  audio: {
    best_for: 'Voice synthesis, transcription, and audio content generation.',
    pros_intro: 'For audio and podcast producers',
    cons_intro: 'Audio production considerations',
  },
  writing: {
    best_for: 'Writing assistance, content creation, and editorial workflow automation.',
    pros_intro: 'For writers and content creators',
    cons_intro: 'Content quality considerations',
  },
  marketing: {
    best_for: 'Marketing automation, SEO optimization, and campaign management.',
    pros_intro: 'For marketers and growth teams',
    cons_intro: 'Marketing workflow considerations',
  },
  support: {
    best_for: 'Customer service automation, chatbot deployment, and support ticket handling.',
    pros_intro: 'For customer success and support teams',
    cons_intro: 'Support quality considerations',
  },
  sales: {
    best_for: 'Sales automation, lead qualification, and revenue intelligence.',
    pros_intro: 'For sales teams and RevOps',
    cons_intro: 'Sales process considerations',
  },
  hr: {
    best_for: 'HR automation, talent acquisition, and employee management.',
    pros_intro: 'For HR professionals and recruiters',
    cons_intro: 'HR workflow considerations',
  },
  analytics: {
    best_for: 'Data analysis, business intelligence, and predictive analytics.',
    pros_intro: 'For data teams and analysts',
    cons_intro: 'Data quality and complexity considerations',
  },
  productivity: {
    best_for: 'Workflow automation, productivity enhancement, and process optimization.',
    pros_intro: 'For teams looking to scale operations',
    cons_intro: 'Automation and integration considerations',
  },
  agents: {
    best_for: 'Autonomous task execution, multi-agent workflows, and AI-powered automation.',
    pros_intro: 'For teams deploying AI agent systems',
    cons_intro: 'Agent reliability and oversight considerations',
  },
  finance: {
    best_for: 'Financial analysis, accounting automation, and expense management.',
    pros_intro: 'For finance teams and accountants',
    cons_intro: 'Financial accuracy and compliance considerations',
  },
  education: {
    best_for: 'Educational content creation, learning platform enhancement, and academic assistance.',
    pros_intro: 'For educators and students',
    cons_intro: 'Educational quality considerations',
  },
  research: {
    best_for: 'Academic research, literature review, and scientific analysis.',
    pros_intro: 'For researchers and academics',
    cons_intro: 'Research rigor considerations',
  },
  other: {
    best_for: 'General-purpose AI assistance for specialized workflows.',
    pros_intro: 'For professionals across industries',
    cons_intro: 'General AI adoption considerations',
  },
};

function inferCategory(tool) {
  const text = [
    tool.name,
    tool.tagline || '',
    ((tool.features || []).join(' ')),
    ((tool.use_cases || []).join(' ')),
  ].join(' ').toLowerCase();

  let best = 'other';
  let bestScore = 0;

  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    let score = 0;
    for (const kw of keywords) {
      if (text.includes(kw)) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      best = cat;
    }
  }

  return best;
}

function generateDescription(tool, category) {
  const name = tool.name;
  const tagline = tool.tagline || '';
  const template = CATEGORY_TEMPLATES[category] || CATEGORY_TEMPLATES.other;
  const pricing = tool.pricing_type === 'free' ? 'free' :
    tool.pricing_type === 'freemium' ? 'freemium' :
    tool.price_monthly ? `$${tool.price_monthly}/month` : 'paid';

  // Build a meaningful description from tagline + use_cases
  const useCases = (tool.use_cases || []).slice(0, 2);
  const useCaseText = useCases.length > 0
    ? ` It is particularly useful for ${useCases.join(' and ').toLowerCase()}.`
    : '';

  const desc = `${name} is an AI-powered ${category} tool${tagline ? ` focused on ${tagline.toLowerCase().replace(/^[A-Z][a-z]+ [^.!?]*[.!?]\s*/g, '').substring(0, 80)}` : ''}.${useCaseText} With a ${pricing} pricing model, ${name} is designed for ${template.best_for} The tool offers ${(tool.features || []).length} main capabilities that make it stand out in the ${category} space.`;

  return desc.length > 350 ? desc.substring(0, 347) + '...' : desc;
}

function generateBestFor(tool, category) {
  return CATEGORY_TEMPLATES[category]?.best_for || CATEGORY_TEMPLATES.other.best_for;
}

function translateToSpanish(text) {
  if (!text) return '';
  const map = {
    'AI-powered': 'herramienta impulsada por IA',
    'designed for': 'diseñado para',
    'useful for': 'útil para',
    'With a': 'Con un modelo',
    'pricing model': 'de precios',
    'designed for': 'diseñado para',
    'The tool offers': 'La herramienta ofrece',
    'main capabilities': 'capacidades principales',
    'makes it stand out': 'lo destacan',
    'space': 'espacio',
    'free': 'gratuito',
    'paid': 'de pago',
    'freemium': 'freemium',
    'For developers and engineering teams': 'Para desarrolladores y equipos de ingeniería',
    'For video creators and content producers': 'Para creadores de video y productores de contenido',
    'For designers and visual creators': 'Para diseñadores y creadores visuales',
    'For audio and podcast producers': 'Para productores de audio y podcasts',
    'For writers and content creators': 'Para escritores y creadores de contenido',
    'For marketers and growth teams': 'Para profesionales de marketing y equipos de crecimiento',
    'For customer success and support teams': 'Para equipos de atención al cliente',
    'For sales teams and RevOps': 'Para equipos de ventas y operaciones de ingresos',
    'For HR professionals and recruiters': 'Para profesionales de RRHH y reclutadores',
    'For data teams and analysts': 'Para equipos de datos y analistas',
    'For teams looking to scale operations': 'Para equipos que buscan escalar operaciones',
    'For teams deploying AI agent systems': 'Para equipos que implementan sistemas de agentes IA',
    'For finance teams and accountants': 'Para equipos financieros y contadores',
    'For educators and students': 'Para educadores y estudiantes',
    'For researchers and academics': 'Para investigadores y académicos',
    'For professionals across industries': 'Para profesionales de todas las industrias',
    'Code generation, debugging assistance, and developer productivity': 'Generación de código, asistencia de depuración y productividad para desarrolladores',
    'Video generation, editing automation, and multimedia content creation': 'Generación de video, automatización de edición y creación de contenido multimedia',
    'Visual design, image generation, and creative asset production': 'Diseño visual, generación de imágenes y producción de activos creativos',
    'Voice synthesis, transcription, and audio content generation': 'Síntesis de voz, transcripción y generación de contenido de audio',
    'Writing assistance, content creation, and editorial workflow automation': 'Asistencia de escritura, creación de contenido y automatización del flujo editorial',
    'Marketing automation, SEO optimization, and campaign management': 'Automatización del marketing, optimización SEO y gestión de campañas',
    'Customer service automation, chatbot deployment, and support ticket handling': 'Automatización del servicio al cliente, implementación de chatbots y gestión de tickets',
    'Sales automation, lead qualification, and revenue intelligence': 'Automatización de ventas, calificación de leads e inteligencia de ingresos',
    'HR automation, talent acquisition, and employee management': 'Automatización de RRHH, adquisición de talento y gestión de empleados',
    'Data analysis, business intelligence, and predictive analytics': 'Análisis de datos, inteligencia empresarial y analítica predictiva',
    'Workflow automation, productivity enhancement, and process optimization': 'Automatización de flujos de trabajo, mejora de productividad y optimización de procesos',
    'Autonomous task execution, multi-agent workflows, and AI-powered automation': 'Ejecución autónoma de tareas, flujos de trabajo multi-agente y automatización impulsada por IA',
    'Financial analysis, accounting automation, and expense management': 'Análisis financiero, automatización contable y gestión de gastos',
    'Educational content creation, learning platform enhancement, and academic assistance': 'Creación de contenido educativo, mejora de plataformas de aprendizaje y asistencia académica',
    'Academic research, literature review, and scientific analysis': 'Investigación académica, revisión de literatura y análisis científico',
    'General-purpose AI assistance for specialized workflows': 'Asistencia de IA de propósito general para flujos de trabajo especializados',
  };

  let result = text;
  for (const [en, es] of Object.entries(map)) {
    result = result.replace(new RegExp(en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), es);
  }
  return result.replace(/\s+/g, ' ').trim();
}

function transformTool(tool) {
  const category = inferCategory(tool);
  const features = (tool.features || []).length >= 4
    ? (tool.features || []).slice(0, 8)
    : [
        `${category} automation`,
        'Natural language interface',
        'Multi-platform integration',
        'Real-time processing',
      ];

  const pros = (tool.pros || []).length >= 2
    ? (tool.pros || []).slice(0, 6)
    : CATEGORY_TEMPLATES[category]?.pros_intro
      ? [CATEGORY_TEMPLATES[category].pros_intro]
      : [];

  const cons = (tool.cons || []).length >= 2
    ? (tool.cons || []).slice(0, 6)
    : ['Requires setup and configuration time', 'May need human oversight initially'];

  const description_agentia = generateDescription(tool, category);
  const best_for_agentia = generateBestFor(tool, category);

  return {
    description_agentia,
    features_agentia: features,
    pros_agentia: pros,
    cons_agentia: cons,
    best_for_agentia,
    description_es: translateToSpanish(description_agentia),
    features_es: features.map(translateToSpanish),
    pros_es: pros.map(translateToSpanish),
    cons_es: cons.map(translateToSpanish),
    best_for_es: translateToSpanish(best_for_agentia),
    transformed: true,
  };
}

async function getToolsToTransform(limit) {
  // Force all tools (ignore transformed flag) to ensure quality regeneration
  const { data } = await supabase
    .from('tools')
    .select('*')
    .limit(limit);
  return data || [];
}

async function updateTool(id, content) {
  const { error } = await supabase.from('tools').update(content).eq('id', id);
  return !error;
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const batchSize = parseInt(args.find(a => a.startsWith('--batch='))?.split('=')[1] || '50');

  console.log('='.repeat(60));
  console.log('AGENTIA CONTENT TRANSFORMER v2');
  console.log('='.repeat(60));

  const tools = await getToolsToTransform(batchSize);
  console.log(`Tools to transform: ${tools.length}`);

  if (tools.length === 0) {
    console.log('All tools already transformed!');
    return;
  }

  if (dryRun) {
    const sample = transformTool(tools[0]);
    console.log('\nDRY RUN sample:');
    console.log('Name:', tools[0].name);
    console.log('Category:', inferCategory(tools[0]));
    console.log('Desc:', sample.description_agentia.substring(0, 150));
    console.log('Desc ES:', sample.description_es.substring(0, 150));
    console.log('Features:', JSON.stringify(sample.features_agentia.slice(0, 3)));
    console.log('Best for:', sample.best_for_agentia);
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
        if (processed % 100 === 0) console.log(`  Progress: ${processed}/${tools.length}`);
      } else {
        errors++;
      }
    } catch (e) {
      errors++;
      console.log(`  ❌ ${tool.name}: ${e.message}`);
    }
  }

  console.log(`\n✅ DONE: ${processed} ok, ${errors} errors`);
}

main().catch(console.error);

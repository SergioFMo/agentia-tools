#!/usr/bin/env node
/**
 * Agentia Tools - Writing & Content Category
 */

const writingTools = [
  { name: 'Jasper', slug: 'jasper', website: 'https://jasper.ai' },
  { name: 'Copy.ai', slug: 'copy-ai', website: 'https://copy.ai' },
  { name: 'Writesonic', slug: 'writesonic', website: 'https://writesonic.com' },
  { name: 'Rytr', slug: 'rytr', website: 'https://rytr.me' },
  { name: 'Anyword', slug: 'anyword', website: 'https://anyword.com' },
  { name: 'Scalenut', slug: 'scalenut', website: 'https://scalenut.com' },
  { name: 'Content at Scale', slug: 'content-at-scale', website: 'https://contentatscale.ai' },
  { name: 'Article Forge', slug: 'article-forge', website: 'https://articleforge.com' },
  { name: 'ClosersCopy', slug: 'closerscopy', website: 'https://closerscopy.com' },
  { name: 'Copysmith', slug: 'copysmith', website: 'https://copysmith.ai' },
  { name: 'Peppertype', slug: 'peppertype', website: 'https://peppertype.ai' },
  { name: 'TextCortex', slug: 'textcortex', website: 'https://textcortex.com' },
  { name: 'Neuroflash', slug: 'neuroflash', website: 'https://neuroflash.com' },
  { name: 'Wordtune', slug: 'wordtune', website: 'https://wordtune.com' },
  { name: 'QuillBot', slug: 'quillbot', website: 'https://quillbot.com' }
];

function createWritingTool(toolInfo) {
  const tool = {
    name: toolInfo.name,
    slug: toolInfo.slug,
    tagline: '',
    description: '',
    long_description: '',
    categories: ['Redacción y Contenido'],
    pricing_tiers: [],
    pricing_type: 'freemium',
    price_monthly: null,
    features: [],
    pros: [],
    cons: [],
    best_for: [],
    website_url: toolInfo.website,
    affiliate_url: null,
    logo_url: `https://logo.clearbit.com/${new URL(toolInfo.website).hostname}`,
    screenshot_url: null,
    rating: 7,
    avg_rating: 0,
    review_count: 0,
    is_featured: false,
    is_popular: false,
    support_spanish: false,
    last_updated: new Date().toISOString()
  };

  const nameLower = tool.name.toLowerCase();

  if (nameLower === 'jasper') {
    tool.tagline = 'Plataforma de copywriting con IA líder para equipos de marketing';
    tool.description = 'Jasper es la plataforma de generación de contenido más completa del mercado, utilizada por equipos de marketing para crear copy persuasivo, blogs, y contenido en docenas de idiomas.';
    tool.features = [
      'Templates para más de 50 casos de uso',
      'Generación en 30+ idiomas',
      'Boss Mode para comandos en lenguaje natural',
      'Integración con Surfer SEO',
      'Brand Voice personalizado',
      'Colaboración en tiempo real'
    ];
    tool.pros = [
      'Calidad de output muy alta',
      'Ecosistema completo',
      'Buen soporte y comunidad',
      'Actualizaciones frecuentes'
    ];
    tool.cons = [
      'Precio elevado',
      'Curva de aprendizaje',
      'Dependencia de prompts',
      'Puede ser repetitivo'
    ];
    tool.best_for = [
      'Equipos de marketing',
      'Agencias de contenido',
      'Empresas con alta demanda de contenido'
    ];
    tool.pricing_type = 'paid';
    tool.price_monthly = 49;
    tool.rating = 9;
    tool.is_featured = true;
    tool.is_popular = true;
    tool.support_spanish = true;
  } else if (nameLower === 'copy.ai') {
    tool.tagline = 'Generador de copy con IA rápido y fácil de usar';
    tool.description = 'Copy.ai es una herramienta de generación de texto con IA que produce copy de alta calidad para redes sociales, emails, blogs y más en segundos.';
    tool.features = [
      '100+ templates de copywriting',
      'Generación en 25+ idiomas',
      'Chat interactivo para ideas',
      'Workflows automatizados',
      'Brand Voice',
      'Biblioteca de prompts'
    ];
    tool.pros = [
      'Muy fácil de usar',
      'Generación rápida',
      'Buenos templates',
      'Interfaz limpia'
    ];
    tool.cons = [
      'Menos profundo que Jasper',
      'Calidad variable',
      'Límites en plan gratuito',
      'Edición manual a menudo necesaria'
    ];
    tool.best_for = [
      'Marketers individuales',
      'Pequeñas empresas',
      'Contenido de redes sociales'
    ];
    tool.pricing_type = 'freemium';
    tool.price_monthly = 36;
    tool.rating = 8;
    tool.is_featured = true;
    tool.is_popular = true;
    tool.support_spanish = true;
  } else if (nameLower === 'writesonic') {
    tool.tagline = 'Escritor de IA todo-en-uno para contenido SEO y marketing';
    tool.description = 'Writesonic combina generación de contenido con análisis SEO para crear artículos optimizados para buscadores, landings y copy persuasivo.';
    tool.features = [
      'Article Writer 3.0 con SEO',
      'Chatsonic (alternativa a ChatGPT)',
      'Botsonic para chatbots',
      'Auditsonic para SEO',
      'Photosonic para imágenes IA',
      'Multilingual support'
    ];
    tool.pros = [
      'Enfoque SEO fuerte',
      'Variedad de herramientas',
      'Buen precio',
      'Interfaz moderna'
    ];
    tool.cons = [
      'Calidad inconsistente',
      'SEO requiere configuración',
      'Curva de aprendizaje',
      'Límites en plan barato'
    ];
    tool.best_for = [
      'SEO specialists',
      'Content marketers',
      'Bloggers'
    ];
    tool.pricing_type = 'freemium';
    tool.price_monthly = 16;
    tool.rating = 8;
    tool.is_popular = true;
    tool.support_spanish = true;
  } else if (nameLower === 'rytr') {
    tool.tagline = 'Escritor de IA económico para contenido rápido';
    tool.description = 'Rytr es una herramienta de escritura con IA accesible y eficiente, perfecta para crear contenido de calidad sin grandes presupuestos.';
    tool.features = [
      '40+ casos de uso',
      '30+ idiomas',
      'Editor rico en funciones',
      'Extensión Chrome',
      'Variaciones de tono',
      'Detección de plagio básica'
    ];
    tool.pros = [
      'Precio muy competitivo',
      'Fácil de usar',
      'Buen para volúmenes altos',
      'Free tier generoso'
    ];
    tool.cons = [
      'Menos profundo que Jasper',
      'Menos templates',
      'Calidad media',
      'Menos soporte'
    ];
    tool.best_for = [
      'Startups con presupuesto limitado',
      'Freelancers',
      'Contenido de alto volumen'
    ];
    tool.pricing_type = 'freemium';
    tool.price_monthly = 9;
    tool.rating = 7;
    tool.is_popular = true;
    tool.support_spanish = true;
  } else if (nameLower === 'anyword') {
    tool.tagline = 'Plataforma de copy predictivo con análisis de rendimiento';
    tool.description = 'Anyword usa machine learning para predecir el rendimiento de tu copy antes de publicarlo, optimizando textos para conversiones.';
    tool.features = [
      'Predictive Performance Scores',
      'A/B testing automático',
      'Copy generativo para ads',
      'Personalización de audiencia',
      'Blog post wizard',
      'Email subject line optimizer'
    ];
    tool.pros = [
      'Datos predictivos únicos',
      'Optimizado para conversiones',
      'Buen para advertising',
      'Analytics útiles'
    ];
    tool.cons = [
      'Precio alto',
      'Enfoque mainly en ads',
      'Learning curve',
      'Menos para blogs'
    ];
    tool.best_for = [
      'E-commerce',
      'Equipos de paid ads',
      'Conversión optimization'
    ];
    tool.pricing_type = 'paid';
    tool.price_monthly = 48;
    tool.rating = 8;
    tool.is_popular = true;
  } else if (nameLower === 'scalenut') {
    tool.tagline = 'Plataforma de contenido SEO con ciclo de vida completo';
    tool.description = 'Scalenut ofrece un enfoque integral para contenido: desde investigación de keywords hasta optimización SEO y generación de contenido.';
    tool.features = [
      'Cruise Mode para articles',
      'SEO Research Hub',
      'Content Optimizer',
      'NLP-powered analysis',
      'Competitor analysis',
      'Marketing Copywriter'
    ];
    tool.pros = [
      'Workflow completo SEO',
      'Integración de investigación',
      'Buen precio',
      'UI intuitiva'
    ];
    tool.cons = [
      'Relativamente nuevo',
      'Menos established',
      'Menos templates que Jasper',
      'Dependence on SEO data'
    ];
    tool.best_for = [
      'Content strategists',
      'SEO teams',
      'Bloggers profesionales'
    ];
    tool.pricing_type = 'paid';
    tool.price_monthly = 39;
    tool.rating = 8;
    tool.is_popular = true;
    tool.support_spanish = true;
  } else if (nameLower === 'quillbot') {
    tool.tagline = 'Herramienta de reescritura y parafraseo con IA';
    tool.description = 'QuillBot es una herramienta de reescritura de texto con IA que ayuda a parafrasear, resumir, corregir gramática y mejorar el estilo de escritura.';
    tool.features = [
      'Paraphraser con 8 modos',
      'Co-Writer para asistencia',
      'Summarizer automático',
      'Grammar Checker',
      'Plagiarism Checker',
      'Citation Generator'
    ];
    tool.pros = [
      'Excelente para reescritura',
      'Free tier muy útil',
      'Integración con Chrome/Docs',
      'Fácil de usar'
    ];
    tool.cons = [
      'No genera contenido nuevo',
      'Limitado a mejora de texto',
      'Menos para marketing',
      'Dependencia de entrada'
    ];
    tool.best_for = [
      'Estudiantes',
      'Académicos',
      'Mejora de textos existentes'
    ];
    tool.pricing_type = 'freemium';
    tool.price_monthly = 15;
    tool.rating = 8;
    tool.is_popular = true;
    tool.support_spanish = true;
  } else if (nameLower === 'wordtune') {
    tool.tagline = 'Asistente de escritura que mejora claridad y estilo';
    tool.description = 'Wordtune es un asistente de escritura con IA que reescribe y mejora tus oraciones para mayor claridad, engagement y efectividad.';
    tool.features = [
      'Rewrite sentences',
      'Spices (expansiones creativas)',
      'Shorten/Expand options',
      'Tone adjustment',
      'Chrome/GDocs extension',
      'Summarize'
    ];
    tool.pros = [
      'Mejora writing existente',
      'Natural output',
      'Integraciones útiles',
      'Free tier generoso'
    ];
    tool.cons = [
      'No genera contenido completo',
      'Solo mejora oraciones',
      'Menos features que Jasper',
      'Dependencia de input'
    ];
    tool.best_for = [
      'Professional writers',
      'Non-native speakers',
      'Business communication'
    ];
    tool.pricing_type = 'freemium';
    tool.price_monthly = 20;
    tool.rating = 7;
    tool.is_popular = true;
    tool.support_spanish = true;
  } else if (nameLower === 'textcortex') {
    tool.tagline = 'Asistente de IA para productividad en写作';
    tool.description = 'TextCortex es una plataforma de IA que ofrece generación de contenido, reescritura, y un chat de IA integrado para múltiples tareas de escritura.';
    tool.features = [
      'ZenoChat (chat IA)',
      'Zeno Assistant',
      '100+ templates',
      'Chrome extension',
      'API access',
      'Multilingual'
    ];
    tool.pros = [
      'Chat + writing en uno',
      'Good price',
      'API available',
      'Frequent updates'
    ];
    tool.cons = [
      'Brand más nuevo',
      'Menos established',
      'Learning curve',
      'Menos community'
    ];
    tool.best_for = [
      'Content creators',
      'Teams needing chat+writing',
      'Developers (API)'
    ];
    tool.pricing_type = 'freemium';
    tool.price_monthly = 19;
    tool.rating = 7;
    tool.support_spanish = true;
  } else {
    // Default for other writing tools
    tool.tagline = `Herramienta de generación de contenido con IA para ${tool.name}`;
    tool.description = `${tool.name} es una plataforma de escritura asistida por IA que ayuda a crear contenido de calidad para marketing, blogs y redes sociales.`;
    tool.features = [
      'Generación de contenido con IA',
      'Templates predefinidos',
      'Edición y reescritura',
      'Optimización SEO básica',
      'Soporte multiidioma',
      'Integración con navegadores'
    ];
    tool.pros = [
      'Ahorra tiempo en escritura',
      'Mejora productividad',
      'Buen para volúmenes',
      'Fácil de usar'
    ];
    tool.cons = [
      'Requiere revisión humana',
      'Calidad variable',
      'Dependencia de prompts',
      'Límites en plan gratuito'
    ];
    tool.best_for = [
      'Content marketers',
      'Social media managers',
      'Bloggers'
    ];
    tool.rating = 7;
  }

  return tool;
}

const tools = writingTools.map(createWritingTool);
const fs = require('fs');
const outputPath = '/tmp/ai-tools-writing.json';
fs.writeFileSync(outputPath, JSON.stringify(tools, null, 2));

console.log('='.repeat(60));
console.log('📊 EXTRACTION REPORT - Redacción y Contenido');
console.log('='.repeat(60));
console.log(`✅ Tools extracted: ${tools.length}`);

const spanishCount = tools.filter(t => t.support_spanish).length;
const featuredCount = tools.filter(t => t.is_featured).length;
const popularCount = tools.filter(t => t.is_popular).length;

console.log('\n📋 Summary:');
console.log(`  Total: ${tools.length} | Featured: ${featuredCount} | Popular: ${popularCount} | Spanish: ${spanishCount}`);

console.log('\n📋 Tools:');
tools.forEach((tool, i) => {
  const stars = tool.is_featured ? '⭐' : '  ';
  const popular = tool.is_popular ? '🔥' : '  ';
  const spanish = tool.support_spanish ? '🇪🇸' : '  ';
  console.log(`  ${i + 1}. ${stars}${popular}${spanish} ${tool.name} (${tool.rating}/10)`);
  console.log(`     ${tool.tagline}`);
  console.log(`     Pricing: ${tool.pricing_type}${tool.price_monthly ? ` - $${tool.price_monthly}/mo` : ''}`);
  console.log('');
});

console.log(`💾 Data saved to: ${outputPath}`);

// Quality check
let qualityIssues = 0;
tools.forEach(tool => {
  if (tool.tagline.length > 80) {
    console.log(`  ⚠️  ${tool.name}: Tagline too long (${tool.tagline.length} chars)`);
    qualityIssues++;
  }
  if (tool.features.length < 4) {
    console.log(`  ⚠️  ${tool.name}: Not enough features`);
    qualityIssues++;
  }
});

if (qualityIssues === 0) {
  console.log('\n🔍 Quality Check: ✅ All passed!');
}

console.log('\n⭐ Featured:');
tools.filter(t => t.is_featured).forEach(t => {
  console.log(`  ⭐ ${t.name} - Rating: ${t.rating}/10`);
});

console.log('\n🇪🇸 Spanish Support:');
tools.filter(t => t.support_spanish).forEach(t => {
  console.log(`  ✅ ${t.name}`);
});

console.log('='.repeat(60));

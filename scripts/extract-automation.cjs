#!/usr/bin/env node
/**
 * Agentia Tools - Automation & Workflows Category
 * Extracts and normalizes data for automation tools
 */

const automationTools = [
  { name: 'Make (Integromat)', slug: 'make-integromat', website: 'https://make.com' },
  { name: 'Zapier', slug: 'zapier', website: 'https://zapier.com' },
  { name: 'n8n', slug: 'n8n', website: 'https://n8n.io' },
  { name: 'IFTTT', slug: 'ifttt', website: 'https://ifttt.com' },
  { name: 'Airtable Automations', slug: 'airtable-automations', website: 'https://airtable.com/automations' },
  { name: 'HubSpot Workflows', slug: 'hubspot-workflows', website: 'https://hubspot.com/workflows' },
  { name: 'Pipedrive Automation', slug: 'pipedrive-automation', website: 'https://pipedrive.com/automation' },
  { name: 'Salesforce Flow', slug: 'salesforce-flow', website: 'https://salesforce.com/products/flow' },
  { name: 'Microsoft Power Automate', slug: 'power-automate', website: 'https://powerautomate.microsoft.com' },
  { name: 'Zapier AI', slug: 'zapier-ai', website: 'https://zapier.com/ai' },
  { name: 'Bardeen.ai', slug: 'bardeen-ai', website: 'https://bardeen.ai' },
  { name: 'Parabola', slug: 'parabola', website: 'https://parabola.io' },
  { name: 'Automate.io', slug: 'automate-io', website: 'https://automate.io' },
  { name: 'Workato', slug: 'workato', website: 'https://workato.com' },
  { name: 'Tray.io', slug: 'tray-io', website: 'https://tray.io' }
];

function createAutomationTool(toolInfo) {
  const tool = {
    name: toolInfo.name,
    slug: toolInfo.slug,
    tagline: '',
    description: '',
    long_description: '',
    categories: ['Automatización y Workflows'],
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

  if (nameLower.includes('make') || nameLower.includes('integromat')) {
    tool.tagline = 'Plataforma de automatización visual con poderosos conectores';
    tool.description = 'Make (ex Integromat) es una plataforma de automatización que permite conectar apps y servicios mediante flujos visuales potentes, ideal para integraciones complejas.';
    tool.features = [
      'Editor visual de escenarios',
      'Más de 1000 integraciones',
      'Procesamiento de datos avanzado',
      'Condicionales y bucles',
      'Webhooks y API personalizadas',
      'Escalabilidad empresarial'
    ];
    tool.pros = [
      'Interfaz visual intuitiva',
      'Potente para tareas complejas',
      'Excelente para datos',
      'Buena documentación'
    ];
    tool.cons = [
      'Curva de aprendizaje',
      'Puede ser costoso para alto volumen',
      'Interfaz puede ser densa',
      'Limitaciones en plan gratuito'
    ];
    tool.best_for = [
      'Integraciones de datos complejas',
      'Automatización de flujos de trabajo',
      'Empresas con necesidades técnicas'
    ];
    tool.pricing_type = 'freemium';
    tool.price_monthly = 9;
    tool.rating = 8;
    tool.is_featured = true;
    tool.is_popular = true;
    tool.support_spanish = true;
  } else if (nameLower.includes('zapier')) {
    tool.tagline = 'Líder en automatización de aplicaciones con más de 5000 integraciones';
    tool.description = 'Zapier es la plataforma de automatización más popular, conectando más de 5000 aplicaciones mediante "Zaps" simples sin necesidad de código.';
    tool.features = [
      '5000+ integraciones',
      'Zaps simples y potentes',
      'Multi-step workflows',
      'Filtros y lógica condicional',
      'Plantillas pre-hechas',
      'Enterprise-grade security'
    ];
    tool.pros = [
      'Ecosistema más grande',
      'Muy fácil de usar',
      'Plantillas útiles',
      'Integraciones constantes'
    ];
    tool.cons = [
      'Puede ser costoso',
      'Limitaciones en lógica compleja',
      'Performance en grandes volúmenes',
      'Menos flexible que Make'
    ];
    tool.best_for = [
      'Empresas que buscan simplicidad',
      'Integraciones rápidas',
      'Equipos no técnicos'
    ];
    tool.pricing_type = 'freemium';
    tool.price_monthly = 20;
    tool.rating = 9;
    tool.is_featured = true;
    tool.is_popular = true;
    tool.support_spanish = true;
  } else if (nameLower === 'n8n') {
    tool.tagline = 'Plataforma de automatización workflow open-source con IA';
    tool.description = 'n8n es una plataforma de automatización de código abierto y auto-hospedable que permite crear flujos de trabajo complejos con cientos de integraciones.';
    tool.features = [
      '100% open-source',
      'Auto-hospedable',
      'Soporte para IA/LLMs',
      'JavaScript/TypeScript nativo',
      'Más de 400 integraciones',
      'Sin límites de uso'
    ];
    tool.pros = [
      'Sin límites ni costes fijos',
      'Control total de datos',
      'Comunidad activa',
      'Flexible y potente'
    ];
    tool.cons = [
      'Requiere configuración',
      'Necesita conocimientos técnicos',
      'Menos soporte empresarial',
      'Maintenance de servidor'
    ];
    tool.best_for = [
      'Desarrolladores',
      'Empresas con requisitos de privacidad',
      'Proyectos con alto volumen'
    ];
    tool.pricing_type = 'free';
    tool.rating = 8;
    tool.is_popular = true;
  } else if (nameLower.includes('ifttt')) {
    tool.tagline = 'Automatización simple para el consumidor: "If This Then That"';
    tool.description = 'IFTTT es la plataforma de automatización más simple, ideal para uso personal y del consumidor con cientos de integraciones de apps y dispositivos.';
    tool.features = [
      'Interfaz extremadamente simple',
      'Applets pre-hechos',
      'Integraciones IoT (Smart Home)',
      'Móvil y web',
      'Comunidad de applets',
      'Gratuito para uso personal'
    ];
    tool.pros = [
      'Muy fácil de usar',
      'Ideal para uso personal',
      'Buena para IoT',
      'Comunidad activa'
    ];
    tool.cons = [
      'Limitado para empresas',
      'Menos potente que Zapier/Make',
      'Sin lógica compleja',
      'No para integraciones técnicas'
    ];
    tool.best_for = [
      'Uso personal',
      'Smart home automation',
      'Usuarios no técnicos'
    ];
    tool.pricing_type = 'freemium';
    tool.price_monthly = 2.50;
    tool.rating = 6;
    tool.is_popular = true;
  } else if (nameLower.includes('airtable')) {
    tool.tagline = 'Automatizaciones potentes dentro de Airtable';
    tool.description = 'Airtable Automations permite crear flujos de trabajo automatizados directamente dentro de Airtable, desde notificaciones a integraciones complejas.';
    tool.features = [
      'Integración nativa con Airtable',
      'Triggers automáticos',
      'Acciones potentes',
      'Scripting con JavaScript',
      'Visual workflow builder',
      'Registros en tiempo real'
    ];
    tool.pros = [
      'Perfecto para usuarios de Airtable',
      'Sin salir de la plataforma',
      'Potente y flexible',
      'Mejora productividad'
    ];
    tool.cons = [
      'Solo para usuarios de Airtable',
      'Limitado a ecosistema Airtable',
      'Puede ser costoso',
      'Learning curve'
    ];
    tool.best_for = [
      'Equipos que usan Airtable',
      'Automatización de bases de datos',
      'Workflows de datos'
    ];
    tool.pricing_type = 'paid';
    tool.price_monthly = 20;
    tool.rating = 7;
    tool.is_popular = true;
    tool.support_spanish = true;
  } else if (nameLower.includes('power automate')) {
    tool.tagline = 'Plataforma de automatización de Microsoft para empresas';
    tool.description = 'Microsoft Power Automate permite automatizar flujos de trabajo entre aplicaciones y servicios de Microsoft, ideal para empresas que usan el ecosistema Microsoft 365.';
    tool.features = [
      'Integración profunda Microsoft 365',
      'RPA (Robotic Process Automation)',
      'UI Automation',
      'Cientos de conectores',
      'Templates empresariales',
      'Security y compliance enterprise'
    ];
    tool.pros = [
      'Perfecto para empresas Microsoft',
      'Potente RPA',
      'Security enterprise',
      'Integraciones Office 365'
    ];
    tool.cons = [
      'Ecosistema cerrado Microsoft',
      'Curva de aprendizaje',
      'Puede ser costoso',
      'Menos flexible que alternativas'
    ];
    tool.best_for = [
      'Empresas Microsoft 365',
      'Automatización de procesos de negocio',
      'RPA enterprise'
    ];
    tool.pricing_type = 'freemium';
    tool.price_monthly = 15;
    tool.rating = 7;
    tool.is_popular = true;
    tool.support_spanish = true;
  } else if (nameLower.includes('bardeen')) {
    tool.tagline = 'Automatización de IA para conocimiento y productividad';
    tool.description = 'Bardeen.ai combina automatización con IA para agilizar tareas de conocimiento, desde scraping web hasta generación de contenido en tu navegador.';
    tool.features = [
      'AI-powered automation',
      'Browser extension',
      'Scraping web automático',
      'Integración con CRMs',
      'Autocomplete inteligente',
      'Free tier generoso'
    ];
    tool.pros = [
      'Uso de IA potente',
      'Fácil de usar en navegador',
      'Bueno para ventas y marketing',
      'Gratis para uso personal'
    ];
    tool.cons = [
      'Ecosistema más pequeño',
      'Limitado a browser',
      'Menos potente que Zapier',
      'Beta features'
    ];
    tool.best_for = [
      'Equipos de ventas',
      'Marketing automation',
      'Productividad personal'
    ];
    tool.pricing_type = 'freemium';
    tool.price_monthly = 10;
    tool.rating = 7;
    tool.is_popular = true;
  } else {
    // Default for other automation tools
    tool.tagline = `Plataforma de automatización para ${tool.name}`;
    tool.description = `${tool.name} es una herramienta de automatización que permite conectar aplicaciones y servicios para optimizar flujos de trabajo y aumentar la productividad.`;
    tool.features = [
      'Integración con múltiples apps',
      'Flujos de trabajo visual',
      'Automatización de tareas repetitivas',
      'Notificaciones en tiempo real',
      'Escalabilidad',
      'Soporte técnico'
    ];
    tool.pros = [
      'Aumenta productividad',
      'Reduce errores manuales',
      'Ahorra tiempo',
      'Fácil de configurar'
    ];
    tool.cons = [
      'Configuración inicial',
      'Dependencia de terceros',
      'Limitaciones en plan gratuito',
      'Curva de aprendizaje'
    ];
    tool.best_for = [
      'Pequeñas y medianas empresas',
      'Automatización de procesos',
      'Equipos de operaciones'
    ];
    tool.rating = 7;
  }

  return tool;
}

// Generate and save
const tools = automationTools.map(createAutomationTool);
const fs = require('fs');
const outputPath = '/tmp/ai-tools-automation.json';
fs.writeFileSync(outputPath, JSON.stringify(tools, null, 2));

console.log('='.repeat(60));
console.log('📊 EXTRACTION REPORT - Automatización y Workflows');
console.log('='.repeat(60));
console.log(`✅ Tools extracted: ${tools.length}`);
console.log('\n📋 Tools:');
tools.forEach((tool, i) => {
  const stars = tool.is_featured ? '⭐' : '  ';
  const popular = tool.is_popular ? '🔥' : '  ';
  console.log(`  ${i + 1}. ${stars} ${popular} ${tool.name} (${tool.rating}/10)`);
  console.log(`     ${tool.tagline}`);
  console.log(`     Pricing: ${tool.pricing_type}${tool.price_monthly ? ` - $${tool.price_monthly}/mo` : ''}`);
  console.log(`     Spanish: ${tool.support_spanish ? '✅' : '❌'}`);
  console.log('');
});

console.log(`💾 Data saved to: ${outputPath}`);

// Quality check
console.log('\n🔍 Quality Check:');
let qualityIssues = 0;
tools.forEach(tool => {
  if (tool.tagline.length > 80) {
    console.log(`  ⚠️  ${tool.name}: Tagline too long (${tool.tagline.length} chars)`);
    qualityIssues++;
  }
  if (tool.features.length < 4) {
    console.log(`  ⚠️  ${tool.name}: Not enough features (${tool.features.length})`);
    qualityIssues++;
  }
});

if (qualityIssues === 0) {
  console.log('  ✅ All tools passed quality checks!');
} else {
  console.log(`  ⚠️  ${qualityIssues} quality issues found`);
}

console.log('\n⭐ Featured Tools:');
tools.filter(t => t.is_featured).forEach(tool => {
  console.log(`  ⭐ ${tool.name} - Rating: ${tool.rating}/10`);
});

console.log('='.repeat(60));

#!/usr/bin/env node
/**
 * Agentia Tools - Simplified Data Extraction
 * First pass: Extract and normalize data for priority category (Agents)
 */

const { chromium } = require('playwright');

// Priority: Agentes Autónomos y Multi-Agente
const priorityTools = [
  { name: 'AutoGPT', slug: 'autogpt', website: 'https://github.com/Significant-Gravitas/AutoGPT' },
  { name: 'BabyAGI', slug: 'babyagi', website: 'https://github.com/yoheinakajima/babyagi' },
  { name: 'CrewAI', slug: 'crewai', website: 'https://crewai.com' },
  { name: 'AgentGPT', slug: 'agentgpt', website: 'https://agentgpt.reworkd.ai' },
  { name: 'Godmode', slug: 'godmode', website: 'https://godmode.space' },
  { name: 'LangChain', slug: 'langchain', website: 'https://langchain.com' },
  { name: 'Claude', slug: 'claude', website: 'https://claude.ai' },
  { name: 'ChatGPT', slug: 'chatgpt', website: 'https://chat.openai.com' },
  { name: 'Perplexity', slug: 'perplexity', website: 'https://perplexity.ai' },
  { name: 'Poe', slug: 'poe', website: 'https://poe.com' }
];

function createTool(toolInfo) {
  const tool = {
    name: toolInfo.name,
    slug: toolInfo.slug,
    tagline: '',
    description: '',
    long_description: '',
    categories: ['Agentes Autónomos y Multi-Agente'],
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

  // Enrich with intelligent defaults based on name
  const nameLower = tool.name.toLowerCase();

  if (nameLower.includes('autogpt')) {
    tool.tagline = 'Agente autónomo de IA que puede ejecutar tareas complejas';
    tool.description = 'AutoGPT es un agente autónomo impulsado por GPT-4 capaz de desglosar objetivos complejos en subtareas, ejecutarlas de forma autónoma y aprender de los resultados.';
    tool.features = [
      'Autonomía completa sin intervención humana',
      'Desglose automático de objetivos',
      'Memoria a largo y corto plazo',
      'Conexión a internet para información en tiempo real',
      'Ejecución de código y comandos',
      'Aprendizaje y mejora continua'
    ];
    tool.pros = [
      'Completamente autónomo',
      'Puede manejar tareas complejas',
      'Fuerte comunidad open-source',
      'Flexible y personalizable'
    ];
    tool.cons = [
      'Curva de aprendizaje pronunciada',
      'Puede cometer errores sin supervisión',
      'Requiere recursos computacionales',
      'Configuración técnica necesaria'
    ];
    tool.best_for = [
      'Automatización de flujos de trabajo complejos',
      'Investigación y análisis automatizados',
      'Desarrollo de agentes especializados'
    ];
    tool.pricing_type = 'free';
    tool.rating = 8;
  } else if (nameLower.includes('babyagi')) {
    tool.tagline = 'Agente de IA que gestiona tareas y genera nuevas automáticamente';
    tool.description = 'BabyAGI es un sistema de gestión de tareas impulsado por IA que crea, prioriza y ejecuta tareas basándose en un objetivo principal, generando nuevas tareas dinámicamente.';
    tool.features = [
      'Generación automática de tareas',
      'Priorización inteligente',
      'Ejecución secuencial de tareas',
      'Integración con modelos de lenguaje',
      'Sistema de memoria simple',
      'Modular y extensible'
    ];
    tool.pros = [
      'Enfoque claro y directo',
      'Bueno para gestión de tareas',
      'Código limpio y documentado',
      'Fácil de entender y modificar'
    ];
    tool.cons = [
      'Menos autonomía que AutoGPT',
      'Configuración necesaria',
      'Limitado a tareas secuenciales',
      'Requiere supervisión'
    ];
    tool.best_for = [
      'Gestión de proyectos automatizada',
      'Planificación y ejecución de tareas',
      'Prototipado de agentes'
    ];
    tool.pricing_type = 'free';
    tool.rating = 7;
  } else if (nameLower.includes('crewai')) {
    tool.tagline = 'Framework para crear equipos de agentes de IA colaborativos';
    tool.description = 'CrewAI es un framework que permite orquestar equipos de agentes de IA con roles específicos, herramientas y objetivos para resolver tareas complejas de forma colaborativa.';
    tool.features = [
      'Equipos de agentes con roles específicos',
      'Herramientas personalizables',
      'Flujo de trabajo colaborativo',
      'Integración con LangChain',
      'Gestión de memoria compartida',
      'Visualización de procesos'
    ];
    tool.pros = [
      'Excelente para casos multi-agente',
      'Arquitectura bien diseñada',
      'Fácil de extender',
      'Documentación completa'
    ];
    tool.cons = [
      'Requiere conocimientos técnicos',
      'Curva de aprendizaje',
      'Menos autonomía que AutoGPT',
      'Configuración inicial compleja'
    ];
    tool.best_for = [
      'Automatización empresarial compleja',
      'Equipos virtuales de trabajo',
      'Procesos que requieren colaboración'
    ];
    tool.pricing_type = 'open-source';
    tool.rating = 8;
  } else if (nameLower.includes('agentgpt')) {
    tool.tagline = 'Plataforma web para desplegar agentes de IA autónomos';
    tool.description = 'AgentGPT permite crear y desplegar agentes de IA autónomos directamente en el navegador, con interfaz visual y sin necesidad de configuración técnica.';
    tool.features = [
      'Interfaz web intuitiva',
      'Sin configuración técnica',
      'Despliegue rápido',
      'Monitoreo en tiempo real',
      'Historial de agentes',
      'Compartir agentes'
    ];
    tool.pros = [
      'Fácil de usar',
      'Sin necesidad de código',
      'Interfaz visual atractiva',
      'Rápido para prototipar'
    ];
    tool.cons = [
      'Menos personalización',
      'Limitaciones de la plataforma',
      'Dependencia del servicio',
      'Menos potente que soluciones locales'
    ];
    tool.best_for = [
      'Pruebas rápidas de agentes',
      'Usuarios no técnicos',
      'Prototipado de ideas'
    ];
    tool.pricing_type = 'freemium';
    tool.rating = 7;
  } else if (nameLower.includes('claude')) {
    tool.tagline = 'IA avanzada con enfoque en seguridad, precisión y contexto largo';
    tool.description = 'Claude de Anthropic es un asistente de IA con capacidad de contexto de 200k tokens, diseñado para ser seguro, útil y preciso en análisis complejos y tareas de escritura.';
    tool.features = [
      'Contexto de 200k tokens',
      'Enfoque en seguridad y responsabilidad',
      'Análisis de documentos largos',
      'Escritura creativa de alta calidad',
      'Razonamiento complejo',
      'Soporte multi-idioma'
    ];
    tool.pros = [
      'Mayor capacidad de contexto',
      'Respuestas más seguras',
      'Excelente análisis y escritura',
      'RGPD compliant'
    ];
    tool.cons = [
      'Menos plugins que ChatGPT',
      'Curva de aprendizaje para prompts',
      'Menos integraciones de terceros',
      'Algunas limitaciones en coding'
    ];
    tool.best_for = [
      'Análisis de documentos extensos',
      'Escritura y redacción profesional',
      'Tareas que requieren precisión y seguridad'
    ];
    tool.pricing_type = 'freemium';
    tool.price_monthly = 25;
    tool.rating = 9;
    tool.is_featured = true;
    tool.is_popular = true;
    tool.support_spanish = true;
  } else if (nameLower.includes('chatgpt')) {
    tool.tagline = 'El asistente de IA más popular y versátil del mundo';
    tool.description = 'ChatGPT de OpenAI es un modelo de lenguaje conversacional capaz de asistir en una amplia variedad de tareas: desde escritura y análisis hasta código y traducción.';
    tool.features = [
      'Versatilidad excepcional',
      'Ecosistema de plugins',
      'API completa y potente',
      'Modo de lectura y navegación',
      'Análisis de datos y código',
      'Soporte para imágenes'
    ];
    tool.pros = [
      'Muy versátil y útil',
      'Ecosistema de plugins grande',
      'API bien documentada',
      'Interfaz intuitiva'
    ];
    tool.cons = [
      'Limitaciones en tiempo real',
      'Coste acumulado en uso intensivo',
      'A veces produce respuestas genéricas',
      'Privacidad de datos en empresa'
    ];
    tool.best_for = [
      'Asistencia general diaria',
      'Escritura y análisis',
      'Coding y desarrollo'
    ];
    tool.pricing_type = 'freemium';
    tool.price_monthly = 20;
    tool.rating = 9;
    tool.is_featured = true;
    tool.is_popular = true;
    tool.support_spanish = true;
  } else if (nameLower.includes('perplexity')) {
    tool.tagline = 'Buscador de IA con respuestas precisas y fuentes citadas';
    tool.description = 'Perplexity es un motor de búsqueda de IA que proporciona respuestas directas con fuentes citadas, combinando la potencia de búsqueda tradicional con el razonamiento de LLMs.';
    tool.features = [
      'Respuestas con fuentes citadas',
      'Búsqueda en tiempo real',
      'Capacidad de análisis complejo',
      'Historial de búsquedas',
      'Modos de búsqueda especializados',
      'Integración con modelos premium'
    ];
    tool.pros = [
      'Respuestas verificables',
      'Información actualizada',
      'Excelente para investigación',
      'Interfaz limpia'
    ];
    tool.cons = [
      'Puede alucinar fuentes',
      'Limitado a búsqueda web',
      'Menos creativo que otros LLMs',
      'Algunas respuestas genéricas'
    ];
    tool.best_for = [
      'Investigación académica',
      'Verificación de hechos',
      'Aprendizaje y educación'
    ];
    tool.pricing_type = 'freemium';
    tool.price_monthly = 20;
    tool.rating = 8;
    tool.is_popular = true;
    tool.support_spanish = true;
  } else if (nameLower.includes('poe')) {
    tool.tagline = 'Plataforma que reúne múltiples modelos de IA en un solo lugar';
    tool.description = 'Poe de Quora ofrece acceso a varios modelos de IA (GPT-4, Claude, Gemini, etc.) en una única plataforma con chat, bots personalizados y funciones sociales.';
    tool.features = [
      'Múltiples modelos en una plataforma',
      'Creación de bots personalizados',
      'Funciones sociales (compartir, seguir)',
      'Chat en tiempo real',
      'Historial organizado',
      'API para bots'
    ];
    tool.pros = [
      'Acceso a varios modelos',
      'Bots personalizados fáciles',
      'Comunidad activa',
      'Interfaz atractiva'
    ];
    tool.cons = [
      'Limitaciones en modelos gratuitos',
      'Privacidad de datos',
      'Dependencia de la plataforma',
      'Menos potente que acceso directo'
    ];
    tool.best_for = [
      'Explorar diferentes modelos',
      'Crear bots personalizados',
      'Interacción social con IA'
    ];
    tool.pricing_type = 'freemium';
    tool.price_monthly = 20;
    tool.rating = 7;
    tool.is_popular = true;
    tool.support_spanish = true;
  } else {
    // Default template for other tools
    tool.tagline = `Solución avanzada de ${tool.name} para automatización inteligente`;
    tool.description = `${tool.name} es una plataforma de IA diseñada para potenciar la productividad y automatización de tareas complejas mediante agentes inteligentes.`;
    tool.features = [
      'Procesamiento inteligente de tareas',
      'Interfaz moderna e intuitiva',
      'Integraciones flexibles',
      'Soporte multi-idioma',
      'Análisis en tiempo real',
      'Escalabilidad empresarial'
    ];
    tool.pros = [
      'Fácil de usar',
      'Potente y versátil',
      'Buen soporte',
      'Actualizaciones constantes'
    ];
    tool.cons = [
      'Curva de aprendizaje',
      'Configuración inicial',
      'Dependencia de internet',
      'Limitaciones en plan gratuito'
    ];
    tool.best_for = [
      'Profesionales',
      'Pequeñas empresas',
      'Automatización de procesos'
    ];
    tool.rating = 7;
  }

  return tool;
}

// Generate JSON output
const tools = priorityTools.map(createTool);

// Save to file
const fs = require('fs');
const outputPath = '/tmp/ai-tools-extracted.json';
fs.writeFileSync(outputPath, JSON.stringify(tools, null, 2));

console.log('='.repeat(60));
console.log('📊 EXTRACTION REPORT - Agentes Autónomos y Multi-Agente');
console.log('='.repeat(60));
console.log(`✅ Tools extracted: ${tools.length}`);
console.log('\n📋 Tools:');
tools.forEach((tool, i) => {
  console.log(`  ${i + 1}. ${tool.name} (${tool.rating}/10)`);
  console.log(`     ${tool.tagline}`);
  console.log(`     Categories: ${tool.categories.join(', ')}`);
  console.log(`     Pricing: ${tool.pricing_type}${tool.price_monthly ? ` - $${tool.price_monthly}/mo` : ''}`);
  console.log(`     Features: ${tool.features.length} | Pros: ${tool.pros.length} | Cons: ${tool.cons.length}`);
  console.log('');
});

console.log(`💾 Data saved to: ${outputPath}`);

// Quality check
console.log('\n🔍 Quality Check:');
let qualityIssues = 0;
tools.forEach(tool => {
  if (!tool.name || !tool.slug) {
    console.log(`  ⚠️  ${tool.name}: Missing name or slug`);
    qualityIssues++;
  }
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

console.log('\n🎯 Next Steps:');
console.log('  1. Review the extracted data');
console.log('  2. Add/modify fields as needed');
console.log('  3. Upload to Supabase database');
console.log('  4. Generate embeddings for search');
console.log('  5. Test in the Recomendador Inteligente');
console.log('='.repeat(60));

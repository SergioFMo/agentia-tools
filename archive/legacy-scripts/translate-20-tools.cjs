const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Translation mappings
const prosTranslations = {
  'Easy to use': 'Fácil de usar',
  'User-friendly interface': 'Interfaz intuitiva',
  'Great customer support': 'Excelente soporte al cliente',
  'Affordable pricing': 'Precio asequible',
  'Wide range of features': 'Amplia gama de funciones',
  'Fast performance': 'Rendimiento rápido',
  'Integrates with other tools': 'Se integra con otras herramientas',
  'Regular updates': 'Actualizaciones frecuentes',
  'Good documentation': 'Buena documentación',
  'Scalable': 'Escalable',
  'AI-powered': 'Impulsado por IA',
  'Customizable': 'Personalizable',
  'Time-saving': 'Ahorra tiempo',
  'High accuracy': 'Alta precisión',
  'Comprehensive features': 'Funciones completas',
  'Excellent results': 'Excelentes resultados',
  'Versatile': 'Versátil',
  'Efficient': 'Eficiente',
  'Clean design': 'Diseño limpio',
  'Beginner-friendly': 'Ideal para principiantes',
};

const consTranslations = {
  'Limited free tier': 'Nivel gratuito limitado',
  'Steep learning curve': 'Curva de aprendizaje pronunciada',
  'Expensive': 'Costoso',
  'Limited integrations': 'Integraciones limitadas',
  'Can be slow sometimes': 'Puede ser lento a veces',
  'Customer support could be better': 'El soporte al cliente podría mejorar',
  'Requires internet connection': 'Requiere conexión a internet',
  'Complex setup': 'Configuración compleja',
  'Occasional bugs': 'Errores ocasionales',
  'Pricing can add up': 'Los precios pueden acumularse',
  'Some features require paid plan': 'Algunas funciones requieren plan de pago',
  'Interface can be overwhelming': 'La interfaz puede ser abrumadora',
  'Limited control': 'Control limitado',
  'Learning curve': 'Curva de aprendizaje',
  'Can be pricey': 'Puede ser costoso',
  'Performance issues': 'Problemas de rendimiento',
  'Data privacy concerns': 'Preocupaciones de privacidad',
  'May require technical knowledge': 'Puede requerir conocimientos técnicos',
};

const translateArray = (arr, translations) => {
  if (!arr || !Array.isArray(arr)) return [];
  return arr.map(item => {
    if (typeof item !== 'string') return String(item);
    return translations[item] || item;
  });
};

// Generate tagline from description
function generateTaglineEs(description, name) {
  if (!description) return `Herramienta de IA para ${name}`;
  const desc = description.toLowerCase();
  
  if (desc.includes('image') || desc.includes('photo') || desc.includes('visual') || desc.includes('picture')) 
    return 'Genera imágenes stunning con IA';
  if (desc.includes('video')) return 'Crea videos impactantes con IA';
  if (desc.includes('music') || desc.includes('audio')) return 'Crea música única con IA';
  if (desc.includes('writing') || desc.includes('content') || desc.includes('copy') || desc.includes('text')) 
    return 'Genera texto de calidad con IA';
  if (desc.includes('code') || desc.includes('programming') || desc.includes('developer')) 
    return 'Automatiza código con inteligencia artificial';
  if (desc.includes('chatbot') || desc.includes('conversational')) 
    return 'Crea chatbots inteligentes sin código';
  if (desc.includes('marketing')) return 'Impulsa tu marketing con IA';
  if (desc.includes('data') || desc.includes('analytics') || desc.includes('spreadsheet')) 
    return 'Analiza datos con inteligencia artificial';
  if (desc.includes('customer') || desc.includes('support')) 
    return 'Automatiza soporte al cliente con IA';
  if (desc.includes('research')) return 'Acelera tu investigación con IA';
  if (desc.includes('design')) return 'Diseña más rápido con IA';
  if (desc.includes('productivity') || desc.includes('workspace') || desc.includes('notes')) 
    return 'Potencia tu productividad con IA';
  if (desc.includes('detection') || desc.includes('detector') || desc.includes('ai content')) 
    return 'Detecta contenido generado por IA';
  if (desc.includes('floorplan') || desc.includes('architecture') || desc.includes('building')) 
    return 'Genera planos con inteligencia artificial';
  if (desc.includes('prompt')) return 'Mejora tus prompts de IA';
  if (desc.includes('music video')) return 'Crea videos musicales con IA';
  
  return 'Herramienta de inteligencia artificial avanzada';
}

// Translate use cases
function translateUseCases(useCases) {
  if (!useCases || !Array.isArray(useCases)) return [];
  
  const audienceMap = {
    'Marketers': 'Marketers',
    'Content creators': 'Creadores de contenido',
    'Developers': 'Desarrolladores',
    'Designers': 'Diseñadores',
    'Business owners': 'Empresarios',
    'Small businesses': 'Pequeñas empresas',
    'Enterprises': 'Empresas',
    'Freelancers': 'Freelancers',
    'Students': 'Estudiantes',
    'Researchers': 'Investigadores',
    'Writers': 'Escritores',
    'Bloggers': 'Blogueros',
    'Social media managers': 'Gerentes de redes sociales',
    'Teams': 'Equipos',
    'E-commerce': 'E-commerce',
    'Startups': 'Startups',
    'Agencies': 'Agencias',
  };
  
  return useCases.map(uc => {
    if (typeof uc !== 'string') return String(uc);
    const parts = uc.split(':');
    if (parts.length >= 2) {
      const audience = parts[0].trim();
      const useCase = parts.slice(1).join(':').trim();
      const transAudience = audienceMap[audience] || audience;
      return `${transAudience}: ${useCase}`;
    }
    return uc;
  });
}

async function main() {
  console.log('=== TRADUCCIÓN DE 20 HERRAMIENTAS ===\n');
  
  // Get 20 tools
  const { data: tools, error } = await supabase
    .from('tools')
    .select('id, name, tagline, description, use_cases, pros, cons')
    .limit(20);
  
  if (error) {
    console.error('Error:', error);
    return;
  }
  
  console.log(`Procesando ${tools.length} herramientas...\n`);
  
  const translations = [];
  const taglines = [];
  
  for (const tool of tools) {
    const tagline_es = generateTaglineEs(tool.description, tool.name);
    const use_cases_es = translateUseCases(tool.use_cases);
    const pros_es = translateArray(tool.pros, prosTranslations);
    const cons_es = translateArray(tool.cons, consTranslations);
    
    translations.push({
      id: tool.id,
      name: tool.name,
      tagline_es,
      use_cases_es,
      pros_es,
      cons_es
    });
    
    taglines.push({ name: tool.name, tagline: tagline_es });
    
    console.log(`✓ ${tool.name}: ${tagline_es.substring(0, 50)}...`);
  }
  
  // Save to JSON file
  const fs = require('fs');
  fs.writeFileSync('translations-20-tools.json', JSON.stringify(translations, null, 2));
  console.log('\n✓ Traducciones guardadas en translations-20-tools.json');
  
  // Summary
  console.log('\n=== RESUMEN ===');
  console.log(`Total herramientas procesadas: ${tools.length}`);
  console.log('\n3 ejemplos de tagline_es generadas:');
  taglines.slice(0, 3).forEach((t, i) => {
    console.log(`  ${i + 1}. ${t.name}: "${t.tagline}"`);
  });
  
  console.log('\n=== NOTA IMPORTANTE ===');
  console.log('Las columnas tagline_es y use_cases_es NO existen en la base de datos.');
  console.log('Ejecuta este SQL en Supabase para crear las columnas:');
  console.log(`
ALTER TABLE tools ADD COLUMN IF NOT EXISTS tagline_es TEXT;
ALTER TABLE tools ADD COLUMN IF NOT EXISTS use_cases_es TEXT[];
  `);
  console.log('\nUna vez creadas las columnas, puedo actualizar los datos.');
}

main().catch(console.error);
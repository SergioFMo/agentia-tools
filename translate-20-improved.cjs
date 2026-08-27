const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Better tagline generation with more specific patterns
function generateTaglineEs(description, name, useCases) {
  if (!description) return `Herramienta de IA para ${name}`;
  
  const desc = description.toLowerCase();
  const ucText = (useCases || []).join(' ').toLowerCase();
  
  // More specific patterns based on actual tool content
  if (desc.includes('midjourney') || desc.includes('prompt'))
    return 'Domina Midjourney con prompts optimizados';
  if (desc.includes('api') && (desc.includes('ai') || desc.includes('machine learning')))
    return 'Accede a modelos de IA avanzada vía API';
  if (desc.includes('headshot') || desc.includes('portrait') || desc.includes('photo editing'))
    return 'Genera headshots profesionales con IA';
  if (desc.includes('floorplan') || desc.includes('floor plan') || desc.includes('2d') || desc.includes('3d'))
    return 'Convierte diseños en planos 3D automáticos';
  if (desc.includes('research') && (desc.includes('writing') || desc.includes('note')))
    return 'Acelera tu investigación y escritura con IA';
  if (desc.includes('data') && (desc.includes('analytics') || desc.includes('spreadsheet') || desc.includes('sheet')))
    return 'Analiza hojas de cálculo con inteligencia artificial';
  if (desc.includes('code') && (desc.includes('autocomplete') || desc.includes('completion') || desc.includes('assistant')))
    return 'Autocompleta código con IA contextual';
  if (desc.includes('notion'))
    return 'Potencia Notion con inteligencia artificial';
  if (desc.includes('sketch') || desc.includes('diffusion'))
    return 'Transforma bocetos en imágenes con IA';
  if (desc.includes('marketing') && desc.includes('meeting'))
    return '革命a tus reuniones de marketing con IA';
  if (desc.includes('storytelling') || desc.includes('story') || desc.includes('narrative'))
    return 'Crea historias interactivas con IA';
  if (desc.includes('streamer') || desc.includes('streaming') || desc.includes('twitch'))
    return 'Impulsa tu canal de streaming con IA';
  if (desc.includes('canva') || (desc.includes('text') && desc.includes('image') && desc.includes('generate')))
    return 'Genera imágenes desde texto en segundos';
  if (desc.includes('browser extension') || desc.includes('extension') || desc.includes(' Merlin'))
    return 'Asistente de IA para toda la web';
  if (desc.includes('music') && (desc.includes('video') || desc.includes('generate')))
    return 'Crea videos musicales con IA automáticamente';
  if (desc.includes('detect') && desc.includes('ai content'))
    return 'Detecta y humaniza texto generado por IA';
  if (desc.includes('language') || desc.includes('translation') || desc.includes('translate'))
    return 'Elimina barreras de idioma con IA';
  if (desc.includes('image') && (desc.includes('studio') || desc.includes('video')))
    return 'Estudio completo de imagen y video con IA';
  if (desc.includes('research') && (desc.includes('paper') || desc.includes('scientific')))
    return 'Simplifica papers científicos con IA';
  if (desc.includes('music') && (desc.includes('create') || desc.includes('song') || desc.includes('audio')))
    return 'Crea música original en segundos con IA';
  
  // Generic patterns
  if (desc.includes('image') || desc.includes('photo') || desc.includes('visual') || desc.includes('generate'))
    return 'Genera imágenes stunning con IA';
  if (desc.includes('video'))
    return 'Crea videos impactantes con IA';
  if (desc.includes('music') || desc.includes('audio'))
    return 'Crea música única con IA';
  if (desc.includes('writing') || desc.includes('content') || desc.includes('copy'))
    return 'Genera texto de calidad con IA';
  if (desc.includes('code') || desc.includes('programming') || desc.includes('developer'))
    return 'Automatiza código con inteligencia artificial';
  if (desc.includes('chatbot') || desc.includes('conversational'))
    return 'Crea chatbots inteligentes sin código';
  if (desc.includes('marketing'))
    return 'Impulsa tu marketing con IA';
  if (desc.includes('data') || desc.includes('analytics'))
    return 'Analiza datos con inteligencia artificial';
  if (desc.includes('customer') || desc.includes('support'))
    return 'Automatiza soporte al cliente con IA';
  if (desc.includes('research'))
    return 'Acelera tu investigación con IA';
  
  return `Herramienta de inteligencia artificial avanzada`;
}

// Better use case translation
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
    'Video creators': 'Creadores de video',
    'Musicians': 'Músicos',
    'Streamers': 'Streamers',
    'Data analysts': 'Analistas de datos',
    'Scientists': 'Científicos',
    'Educators': 'Educadores',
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

// Translate pros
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
  'Saves time': 'Ahorra tiempo',
  'Intuitive interface': 'Interfaz intuitiva',
  'Good value': 'Buen valor',
  'Accurate': 'Preciso',
  'Powerful': 'Potente',
  'Reliable': 'Fiable',
  'Well-designed': 'Bien diseñado',
  'Works well': 'Funciona bien',
  'Helpful': 'Útil',
};

const translatePros = (pros) => {
  if (!pros || !Array.isArray(pros)) return [];
  return pros.map(p => typeof p === 'string' ? (prosTranslations[p] || p) : String(p));
};

// Translate cons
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
  'Limited free version': 'Versión gratuita limitada',
  'Slow at times': 'Lento a veces',
  'Not always accurate': 'No siempre preciso',
  'Requires subscription': 'Requiere suscripción',
  'Can be buggy': 'Puede tener errores',
};

const translateCons = (cons) => {
  if (!cons || !Array.isArray(cons)) return [];
  return cons.map(c => typeof c === 'string' ? (consTranslations[c] || c) : String(c));
};

async function main() {
  console.log('=== TRADUCCIÓN MEJORADA DE 20 HERRAMIENTAS ===\n');
  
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
    const tagline_es = generateTaglineEs(tool.description, tool.name, tool.use_cases);
    const use_cases_es = translateUseCases(tool.use_cases);
    const pros_es = translatePros(tool.pros);
    const cons_es = translateCons(tool.cons);
    
    translations.push({
      id: tool.id,
      name: tool.name,
      tagline_es,
      use_cases_es,
      pros_es,
      cons_es
    });
    
    taglines.push({ name: tool.name, tagline: tagline_es });
    
    console.log(`✓ ${tool.name}`);
    console.log(`  Tagline: ${tagline_es}`);
  }
  
  // Save to JSON file
  const fs = require('fs');
  fs.writeFileSync('translations-20-tools.json', JSON.stringify(translations, null, 2));
  console.log('\n✓ Traducciones guardadas en translations-20-tools.json');
  
  // Try to add tagline_es column
  console.log('\n=== INTENTANDO AÑADIR COLUMNAS A SUPABASE ===');
  
  // Check if tagline_es column exists
  const { data: testData } = await supabase
    .from('tools')
    .select('tagline_es')
    .limit(1);
  
  const taglineEsExists = !testData?.error || !testData?.error?.message?.includes('does not exist');
  
  if (!taglineEsExists) {
    console.log('La columna tagline_es no existe. Creándola...');
    
    // Try using raw SQL via REST API
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/exec`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': process.env.SUPABASE_SERVICE_ROLE_KEY,
          'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`
        },
        body: JSON.stringify({
          sql_query: 'ALTER TABLE tools ADD COLUMN IF NOT EXISTS tagline_es TEXT, ADD COLUMN IF NOT EXISTS use_cases_es TEXT[];'
        })
      });
      
      if (response.ok) {
        console.log('✓ Columnas creadas exitosamente');
      } else {
        console.log('✗ No se pudieron crear las columnas automáticamente');
      }
    } catch (e) {
      console.log('✗ Error:', e.message);
    }
  }
  
  // Summary
  console.log('\n=== RESUMEN ===');
  console.log(`Total herramientas procesadas: ${tools.length}`);
  console.log('\n3 ejemplos de tagline_es generadas:');
  taglines.slice(0, 3).forEach((t, i) => {
    console.log(`  ${i + 1}. ${t.name}: "${t.tagline}"`);
  });
  
  console.log('\n=== ARCHIVO DE TRADUCCIÓN ===');
  console.log('El archivo translations-20-tools.json contiene todas las traducciones.');
  console.log('Una vez las columnas existan en Supabase, se pueden importar los datos.');
}

main().catch(console.error);
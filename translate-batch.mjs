import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const prosTranslationMap = {
  'Comprehensive Security Coverage: Protects all aspects of AI security, from foundational models to application-level integrations.': 'Cobertura de Seguridad Integral: Protege todos los aspectos de la seguridad de la IA, desde modelos fundamentales hasta integraciones a nivel de aplicación.',
  'Early Vulnerability Detection: Sightline provides alerts about vulnerabilities up to 30 days before they become public.': 'Detección Temprana de Vulnerabilidades: Sightline proporciona alertas sobre vulnerabilidades hasta 30 días antes de que se hagan públicas.',
  'Ease of Integration: Compatible with various ML tools and vendors, ensuring smooth integration into existing systems.': 'Facilidad de Integración: Compatible con varias herramientas y proveedores de ML, asegurando integración fluida en sistemas existentes.',
  'Community and Support: Access to a vibrant community and expert insights through platforms like MLSecOps and huntr.': 'Comunidad y Soporte: Acceso a una comunidad activa e insights de expertos a través de plataformas como MLSecOps y huntr.',
  'High realism: Adaptive video interviews better mirror real conversations than static question lists': 'Alto realismo: Las entrevistas video adaptativas reflejan mejor conversaciones reales que las listas estáticas de preguntas',
  'Deep feedback: Analysis that goes beyond keywords to focus on delivery, structure, and confidence': 'Retroalimentación Profunda: Análisis que va más allá de las palabras clave para enfocarse en entrega, estructura y confianza',
  'Role coverage: Content tuned for both technical and non-technical positions across multiple industries': 'Cobertura de Roles: Contenido adaptado tanto para posiciones técnicas como no técnicas en múltiples industrias',
  'Flexible usage: Always-on access suits busy professionals and last-minute cram sessions': 'Uso Flexible: Acceso permanente se adapta a profesionales ocupados y sesiones de último momento',
};

const consTranslationMap = {
  'US-Centric Focus: Strong emphasis on US banks and IRS Schedule C means limited value for non US businesses.': 'Enfoque Centrado en EE.UU.: El fuerte énfasis en bancos estadounidenses y el Anexo C del IRS significa valor limitado para negocios fuera de EE.UU.',
  'AI Still Needs Oversight: Even high categorization accuracy requires periodic review, especially for edge cases and mixed personal or business spending.': 'La IA Aún Necesita Supervisión: Incluso la alta precisión de categorización requiere revisión periódica, especialmente para casos límite y gastos mixtos personales o de negocios.',
  'Less Suited to Complex Entities: Larger companies with multi-entity consolidations or niche GAAP workflows may find the feature set tilted toward simpler small business setups.': 'Menos Adecuado para Entidades Complejas: Empresas más grandes con consolidados multi-entidad o flujos de trabajo GAAP especializados pueden encontrar que el conjunto de funcionalidades está dirigido hacia configuraciones de negocios pequeños más simples.',
};

function translatePros(pros) {
  if (!pros || !Array.isArray(pros)) return pros;
  return pros.map(item => prosTranslationMap[item] || item);
}

function translateCons(cons) {
  if (!cons || !Array.isArray(cons)) return cons;
  return cons.map(item => consTranslationMap[item] || item);
}

async function run() {
  // Get all tools (no limit)
  const { data, error } = await supabase
    .from('tools')
    .select('id,name,pros,cons,best_for,pros_es,cons_es,best_for_es')
    .not('pros', 'is', null);

  if (error) { console.error(error); process.exit(1); }

  const needsTranslation = data.filter(t =>
    (t.pros_es && JSON.stringify(t.pros) === JSON.stringify(t.pros_es)) ||
    (t.cons_es && JSON.stringify(t.cons) === JSON.stringify(t.cons_es))
  );

  console.log(`Total tools with pros: ${data.length}`);
  console.log(`Tools needing translation: ${needsTranslation.length}`);

  let translated = 0;
  let errors = 0;

  for (const tool of needsTranslation) {
    const newProsEs = translatePros(tool.pros);
    const newConsEs = translateCons(tool.cons);

    const { error: updateError } = await supabase
      .from('tools')
      .update({
        pros_es: newProsEs,
        cons_es: newConsEs
      })
      .eq('id', tool.id);

    if (updateError) {
      console.error(`Error updating ${tool.name}:`, updateError);
      errors++;
    } else {
      console.log(`✓ Translated: ${tool.name}`);
      translated++;
    }
  }

  console.log(`\n=== Resumen ===`);
  console.log(`Herramientas traducidas: ${translated}`);
  if (errors > 0) console.log(`Errores: ${errors}`);
}

run();
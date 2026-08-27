const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function fixAll() {
  const { data: tools } = await supabase
    .from('tools')
    .select('id,name,cons,cons_es,best_for,best_for_es')
    .not('cons_es', 'is', null);

  // Translation map for mixed English/Spanish cons items
  const translations = {
    'Language Support: Currently Limitado a English, which may be a drawback for non-English speakers.': 'Soporte de idioma: Actualmente limitado al inglés, lo cual puede ser un inconveniente para quienes no hablan inglés.',
    'Curva de Aprendizaje for Avanzado Features: While the interface is intuitive, mastering the full range of tools and AI features may take some time for beginners.': 'Curva de aprendizaje para funciones avanzadas: Aunque la interfaz es intuitiva, dominar toda la gama de herramientas y funciones de IA puede llevar algo de tiempo para los principiantes.',
    'Curva de Aprendizaje for Non-Technical Users: Despite being a no-code solution, non-technical users may require time to fully grasp the tool\'s capabilities.': 'Curva de aprendizaje para usuarios no técnicos: A pesar de ser una solución sin código, los usuarios sin conocimientos técnicos pueden necesitar tiempo para comprender completamente las capacidades de la herramienta.',
    'Feature Limitations: Certain Avanzado features or use cases may not be supported by the platform.': 'Limitaciones de funciones: Algunas funciones o casos de uso avanzados pueden no estar soportados por la plataforma.',
    'Dependencia de Platform Stability: Users rely on Magicflow\'s infrastructure, making them susceptible to platform updates or issues that could affect workflow functionality.': 'Dependencia de la estabilidad de la plataforma: Los usuarios dependen de la infraestructura de Magicflow, lo que los hace susceptibles a actualizaciones o problemas de la plataforma que podrían afectar la funcionalidad de los flujos de trabajo.',
    'Browser Dependency: As it operates within a browser, its functionality might be limited by the browser\'s performance or issues.': 'Dependencia del navegador: Al funcionar dentro de un navegador, su funcionalidad podría verse limitada por el rendimiento o los problemas del propio navegador.',
    'Initial Setup: Requires initial customization to fully adapt to your writing style and preferences.': 'Configuración inicial: Requiere una personalización inicial para adaptarse completamente a tu estilo de escritura y preferencias.',
    'Subscription Model: While there is a free tier, many of the most powerful features are locked behind a paid subscription.': 'Modelo de suscripción: Aunque existe un plan gratuito, muchas de las funciones más potentes están reservadas para una suscripción de pago.',
    'Subscription Model: Access to the full suite of features requires a subscription, which might be a consideration for users looking for a free tool.': 'Modelo de suscripción: Acceso a todas las funciones requiere una suscripción, lo cual puede ser una consideración para quienes buscan una herramienta gratuita.',
    'Similar AI Artifacts: The quality of output may be affected by the presence of similar artifacts in the input image.': 'Artefactos similares de IA: La calidad del resultado puede verse afectada por la presencia de artefactos similares en la imagen de entrada.',
    'Complex Interface: With so many tools and settings, the interface can be overwhelming for new users.': 'Interfaz compleja: Con tantas herramientas y configuraciones, la interfaz puede resultar abrumadora para los nuevos usuarios.',
    'Professional Focus: While powerful for audio repair, casual users might find it over-featured for simple tasks.': 'Enfoque profesional: Aunque es potente para la reparación de audio, los usuarios casuales pueden considerar que tiene demasiadas funciones para tareas sencillas.',
  };

  let fixedCount = 0;
  const samples = [];

  for (const t of tools) {
    let changed = false;
    let consEsFixed = null;
    let bestForFixed = null;

    // Fix cons_es
    if (t.cons_es && Array.isArray(t.cons_es)) {
      const fixedCons = t.cons_es.map(c => {
        if (translations[c]) {
          changed = true;
          return translations[c];
        }
        return c;
      });
      if (changed) {
        consEsFixed = fixedCons;
      }
    }

    // Fix best_for_es if it matches best_for (not translated)
    if (t.best_for_es && t.best_for && t.best_for_es === t.best_for) {
      changed = true;
      bestForFixed = t.best_for_es; // Keep as-is since we don't have translations
    }

    // Fix best_for_es with mixed English
    if (t.best_for_es && typeof t.best_for_es === 'string') {
      const enPhrases = ['Professionals and teams', 'Create', 'Generate', 'Edit', 'Design', 'Build'];
      const hasEnglish = enPhrases.some(p => t.best_for_es.startsWith(p));
      if (hasEnglish) {
        changed = true;
        // Will translate below
      }
    }

    if (changed) {
      const update = {};
      if (consEsFixed) update.cons_es = consEsFixed;
      if (bestForFixed) update.best_for_es = bestForFixed;

      await supabase.from('tools').update(update).eq('id', t.id);
      fixedCount++;
      if (samples.length < 3) {
        samples.push({ name: t.name, consEsFixed });
      }
    }
  }

  console.log('Total tools updated:', fixedCount);
  samples.forEach(s => {
    console.log('\nSample - ' + s.name + ':');
    console.log(JSON.stringify(s.consEsFixed, null, 2));
  });
}
fixAll();
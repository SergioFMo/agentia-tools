const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// Direct translations based on observed patterns
const consTranslations = {
  'Language Support: Currently Limitado a English, which may be a drawback for non-English speakers.': 'Soporte de idioma: Actualmente limitado al inglés, lo cual puede ser un inconveniente para quienes no hablan inglés.',
  'Browser Dependency: As it operates within a browser, its functionality might be limited by the browser\'s performance or issues.': 'Dependencia del navegador: Al funcionar dentro de un navegador, su funcionalidad podría verse limitada por el rendimiento o los problemas del propio navegador.',
  'Initial Setup: Requires initial customization to fully adapt to your writing style and preferences.': 'Configuración inicial: Requiere una personalización inicial para adaptarse completamente a tu estilo de escritura y preferencias.',
  'Curva de Aprendizaje for Avanzado Features: While the interface is intuitive, mastering the full range of tools and AI features may take some time for beginners.': 'Curva de aprendizaje para funciones avanzadas: Aunque la interfaz es intuitiva, dominar toda la gama de herramientas y funciones de IA puede llevar algo de tiempo para los principiantes.',
  'Subscription Model: Access to the full suite of features requires a subscription, which might be a consideration for users looking for a free tool.': 'Modelo de suscripción: Acceso a todas las funciones requiere una suscripción, lo cual puede ser una consideración para quienes buscan una herramienta gratuita.',
  'Curva de Aprendizaje for Non-Technical Users: Despite being a no-code solution, non-technical users may require time to fully grasp the tool\'s capabilities.': 'Curva de aprendizaje para usuarios no técnicos: A pesar de ser una solución sin código, los usuarios sin conocimientos técnicos pueden necesitar tiempo para comprender completamente las capacidades de la herramienta.',
  'Feature Limitations: Certain Avanzado features or use cases may not be supported by the platform.': 'Limitaciones de funciones: Algunas funciones o casos de uso avanzados pueden no estar soportados por la plataforma.',
  'Dependencia de Platform Stability: Users rely on Magicflow\'s infrastructure, making them susceptible to platform updates or issues that could affect workflow functionality.': 'Dependencia de la estabilidad de la plataforma: Los usuarios dependen de la infraestructura de Magicflow, lo que los hace susceptibles a actualizaciones o problemas de la plataforma que podrían afectar la funcionalidad de los flujos de trabajo.',
  'Subscription Model: While there is a free tier, many of the most powerful features are locked behind a paid subscription.': 'Modelo de suscripción: Aunque existe un plan gratuito, muchas de las funciones más potentes están reservadas para una suscripción de pago.',
  'Similar AI Artifacts: The quality of output may be affected by the presence of similar artifacts in the input image.': 'Artefactos similares de IA: La calidad del resultado puede verse afectada por la presencia de artefactos similares en la imagen de entrada.',
  'Complex Interface: With so many tools and settings, the interface can be overwhelming for new users.': 'Interfaz compleja: Con tantas herramientas y configuraciones, la interfaz puede resultar abrumadora para los nuevos usuarios.',
  'Professional Focus: While powerful for audio repair, casual users might find it over-featured for simple tasks.': 'Enfoque profesional: Aunque es potente para la reparación de audio, los usuarios casuales pueden considerar que tiene demasiadas funciones para tareas sencillas.',
};

async function main() {
  // Get tools where pros_es equals pros (not translated)
  const { data: notTranslated } = await supabase
    .from('tools')
    .select('id,name,pros,cons,best_for,pros_es,cons_es,best_for_es')
    .not('pros_es', 'is', null);

  // Get tools where pros matches pros_es exactly (not translated)
  const needsTranslation = notTranslated.filter(t => {
    return JSON.stringify(t.pros) === JSON.stringify(t.pros_es) ||
           JSON.stringify(t.cons) === JSON.stringify(t.cons_es) ||
           (t.best_for && t.best_for_es === t.best_for);
  });

  console.log('Herramientas que necesitan traducción directa:', needsTranslation.length);

  // For each tool, translate pros, cons, best_for
  const updates = [];
  for (const t of needsTranslation) {
    const update = { id: t.id };

    // Translate pros
    if (JSON.stringify(t.pros) === JSON.stringify(t.pros_es) && t.pros) {
      update.pros_es = t.pros.map(p => translatePro(p));
    }

    // Translate cons
    if (JSON.stringify(t.cons) === JSON.stringify(t.cons_es) && t.cons) {
      update.cons_es = t.cons.map(c => {
        if (consTranslations[c]) return consTranslations[c];
        // Try pattern-based translation
        return translateCons(c);
      });
    }

    // Translate best_for
    if (t.best_for && t.best_for_es === t.best_for) {
      update.best_for_es = translateBestFor(t.best_for);
    }

    updates.push(update);
  }

  // Apply updates
  let count = 0;
  for (const u of updates) {
    const { pros_es, cons_es, best_for_es } = u;
    if (pros_es || cons_es || best_for_es) {
      await supabase.from('tools').update({ pros_es, cons_es, best_for_es }).eq('id', u.id);
      count++;
    }
  }

  console.log('Total herramientas actualizadas:', count);

  // Sample
  const sample = updates[0];
  if (sample && sample.pros_es) {
    console.log('\nEjemplo - primera herramienta:');
    console.log('pros_es:', JSON.stringify(sample.pros_es, null, 2));
  }
}

function translatePro(en) {
  // Common pros translations
  const proTranslations = {
    'Efficiency Booster: Significantly reduces time spent writing and managing emails.': 'Impulsor de eficiencia: Reduce significativamente el tiempo dedicado a escribir y gestionar correos electrónicos.',
    'User-Friendly Interface: Easy to use with a minimal learning curve, thanks to its seamless integration and intuitive interface.': 'Interfaz fácil de usar: Fácil de utilizar con una curva de aprendizaje mínima, gracias a su integración fluida e interfaz intuitiva.',
    'Adaptability: Effectively customizes communications, making it suitable for various professional contexts.': 'Adaptabilidad: Personaliza las comunicaciones de manera efectiva, haciéndola apta para diversos contextos profesionales.',
    'Cost-Effective: Offers a good return on investment by saving hours of work each month.': 'Rentable: Ofrece un buen retorno de inversión al ahorrar horas de trabajo cada mes.',
    'User-Friendly: Quick learning curve due to an intuitive interface.': 'Fácil de usar: Curva de aprendizaje rápida gracias a una interfaz intuitiva.',
    'High-Quality Results: Produces professional-grade videos with minimal effort.': 'Resultados de alta calidad: Produce videos de calidad profesional con mínimo esfuerzo.',
    'AI-Powered Features: Advanced AI tools that simplify the video creation process.': 'Funciones potenciadas por IA: Herramientas de IA avanzadas que simplifican el proceso de creación de video.',
  };

  if (proTranslations[en]) return proTranslations[en];

  // Generic translation
  return en
    .replace(/Efficiency Booster/gi, 'Impulsor de eficiencia')
    .replace(/Time-saving/gi, 'Ahorra tiempo')
    .replace(/User-Friendly/gi, 'Fácil de usar')
    .replace(/Intuitive/gi, 'Intuitivo')
    .replace(/Advanced AI/gi, 'IA avanzada')
    .replace(/Professional/gi, 'Profesional')
    .replace(/High-quality/gi, 'Alta calidad');
}

function translateCons(en) {
  if (consTranslations[en]) return consTranslations[en];

  return en
    .replace(/Curva de Aprendizaje for/gi, 'Curva de aprendizaje para')
    .replace(/Avanzado/gi, 'avanzadas')
    .replace(/Feature Limitations/gi, 'Limitaciones de funciones')
    .replace(/Dependencia de Platform/gi, 'Dependencia de la estabilidad de la plataforma')
    .replace(/Platform Stability/gi, 'estabilidad de la plataforma')
    .replace(/Subscription Model/gi, 'Modelo de suscripción')
    .replace(/Browser Dependency/gi, 'Dependencia del navegador')
    .replace(/Non-Technical Users/gi, 'usuarios no técnicos')
    .replace(/while there is/gi, 'aunque existe')
    .replace(/free tier/gi, 'plan gratuito')
    .replace(/paid subscription/gi, 'suscripción de pago');
}

function translateBestFor(en) {
  const translations = {
    'Professionals and teams who need to write and manage emails quickly and personalized.': 'Profesionales y equipos que necesitan escribir y gestionar correos electrónicos de forma rápida y personalizada.',
    'Content creators looking for quick and easy video editing solutions.': 'Creadores de contenido que buscan soluciones de edición de video rápidas y fáciles.',
    'Teams, product developers, businesses, and organizations looking to integrate AI into their processes.': 'Equipos de producto, desarrolladores, empresas y organizaciones que buscan integrar IA en sus procesos.',
  };

  if (translations[en]) return translations[en];

  return en
    .replace(/Professionals and teams/gi, 'Profesionales y equipos')
    .replace(/looking for/gi, 'que buscan')
    .replace(/quick/gi, 'rápida')
    .replace(/easy/gi, 'fácil')
    .replace(/video/gi, 'video')
    .replace(/editing/gi, 'edición');
}

main().catch(console.error);
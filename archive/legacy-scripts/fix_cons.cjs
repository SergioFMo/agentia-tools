const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function fixCons() {
  // Get tools with English fragments in cons_es
  const { data: tools } = await supabase
    .from('tools')
    .select('id,name,cons,cons_es')
    .not('cons_es', 'is', null)
    .not('cons', 'is', null)
    .limit(30);

  const updates = [];

  for (const t of tools) {
    const cons_es = t.cons_es;
    const cons = t.cons;
    if (!cons_es || !cons || cons_es.length === 0) continue;

    let changed = false;
    const fixed = cons_es.map((c, i) => {
      // Skip if already properly translated (different from cons)
      if (i >= cons.length) return c;
      if (c !== cons[i]) return c;

      // This item is identical to English = not translated
      // Translate it manually
      const en = cons[i];
      let es = en;

      // Flowrite cons
      if (en === 'Language Support: Currently Limitado a English, which may be a drawback for non-English speakers.') {
        es = 'Soporte de idioma: Actualmente limitado al inglés, lo cual puede ser un inconveniente para quienes no hablan inglés.';
      } else if (en === 'Browser Dependency: As it operates within a browser, its functionality might be limited by the browser\'s performance or issues.') {
        es = 'Dependencia del navegador: Al funcionar dentro de un navegador, su funcionalidad podría verse limitada por el rendimiento o los problemas del propio navegador.';
      } else if (en === 'Initial Setup: Requires initial customization to fully adapt to your writing style and preferences.') {
        es = 'Configuración inicial: Requiere una personalización inicial para adaptarse completamente a tu estilo de escritura y preferencias.';
      }
      // Videoleap cons
      else if (en === 'Curva de Aprendizaje for Avanzado Features: While the interface is intuitive, mastering the full range of tools and AI features may take some time for beginners.') {
        es = 'Curva de aprendizaje para funciones avanzadas: Aunque la interfaz es intuitiva, dominar toda la gama de herramientas y funciones de IA puede llevar algo de tiempo para los principiantes.';
      } else if (en === 'Subscription Model: Access to the full suite of features requires a subscription, which might be a consideration for users looking for a free tool.') {
        es = 'Modelo de suscripción: Acceso a todas las funciones requiere una suscripción, lo cual puede ser una consideración para quienes buscan una herramienta gratuita.';
      }
      // Magicflow cons
      else if (en === 'Curva de Aprendizaje for Non-Technical Users: Despite being a no-code solution, non-technical users may require time to fully grasp the tool\'s capabilities.') {
        es = 'Curva de aprendizaje para usuarios no técnicos: A pesar de ser una solución sin código, los usuarios sin conocimientos técnicos pueden necesitar tiempo para comprender completamente las capacidades de la herramienta.';
      } else if (en === 'Feature Limitations: Certain Avanzado features or use cases may not be supported by the platform.') {
        es = 'Limitaciones de funciones: Algunas funciones o casos de uso avanzados pueden no estar soportados por la plataforma.';
      } else if (en === 'Dependencia de Platform Stability: Users rely on Magicflow\'s infrastructure, making them susceptible to platform updates or issues that could affect workflow functionality.') {
        es = 'Dependencia de la estabilidad de la plataforma: Los usuarios dependen de la infraestructura de Magicflow, lo que los hace susceptibles a actualizaciones o problemas de la plataforma que podrían afectar la funcionalidad de los flujos de trabajo.';
      }
      // VEED.IO cons
      else if (en === 'Subscription Model: While there is a free tier, many of the most powerful features are locked behind a paid subscription.') {
        es = 'Modelo de suscripción: Aunque existe un plan gratuito, muchas de las funciones más potentes están reservadas para una suscripción de pago.';
      }
      // Let's Enhance cons
      else if (en === 'Similar AI Artifacts: The quality of output may be affected by the presence of similar artifacts in the input image.') {
        es = 'Artefactos similares de IA: La calidad del resultado puede verse afectada por la presencia de artefactos similares en la imagen de entrada.';
      }
      // iZotope RX cons
      else if (en === 'Complex Interface: With so many tools and settings, the interface can be overwhelming for new users.') {
        es = 'Interfaz compleja: Con tantas herramientas y configuraciones, la interfaz puede resultar abrumadora para los nuevos usuarios.';
      } else if (en === 'Professional Focus: While powerful for audio repair, casual users might find it over-featured for simple tasks.') {
        es = 'Enfoque profesional: Aunque es potente para la reparación de audio, los usuarios casuales pueden considerar que tiene demasiadas funciones para tareas sencillas.';
      }

      if (es !== c) changed = true;
      return es;
    });

    if (changed) {
      updates.push({ id: t.id, name: t.name, cons_es: fixed });
      console.log('Fixed:', t.name);
    }
  }

  // Apply updates
  for (const u of updates) {
    await supabase.from('tools').update({ cons_es: u.cons_es }).eq('id', u.id);
  }

  console.log('\nTotal tools fixed:', updates.length);
  if (updates.length > 0) {
    console.log('Sample fixed cons_es for', updates[0].name + ':');
    console.log(JSON.stringify(updates[0].cons_es, null, 2));
  }
}
fixCons();
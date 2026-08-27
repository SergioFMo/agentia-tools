#!/usr/bin/env node
'use strict';

/**
 * fix-mixed-translations.v2.cjs
 * 
 * Fixes tools where the phrase (before colon) is translated to Spanish
 * but the body (after colon) remains in English.
 * 
 * Strategy: for each mixed translation string, take the phrase from the
 * existing _es field (already correct Spanish) and translate the body
 * from the original English pros/cons.
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const BATCH_SIZE = parseInt(process.argv[2] || '20');
const LOG_FILE = path.join(__dirname, '.fix_mixed_v2_log');

// Check if string has Spanish phrase at start but English body
function isMixedTranslation(str) {
  if (typeof str !== 'string' || !str.includes(':')) return false;
  const [phrase, body] = str.split(':');
  const trimmedBody = body.trim();
  const phraseHasAccents = /[áéíóúñü]/i.test(phrase.trim());
  const bodyHasEnglish = /[a-zA-Z]{4,}/.test(trimmedBody) && !/[áéíóúñü]/i.test(trimmedBody);
  return phraseHasAccents && bodyHasEnglish;
}

function hasMixedTranslation(arr) {
  return Array.isArray(arr) && arr.some(isMixedTranslation);
}

// Simple phrase translation map (for body translation)
const PHRASE_TRANSLATIONS = [
  ['May require a detailed setup and integration period', 'Puede requerir un período de configuración e integración detallado'],
  ['May require a detailed setup and integration period.', 'Puede requerir un período de configuración e integración detallado.'],
  ['Performance relies heavily on the quality of input data and training', 'El rendimiento depende en gran medida de la calidad de los datos de entrada y el entrenamiento'],
  ['Performance relies heavily on the quality of input data and training.', 'El rendimiento depende en gran medida de la calidad de los datos de entrada y el entrenamiento.'],
  ['There is a risk of misunderstanding or incorrect context handling, though it is rare', 'Existe un riesgo de incomprensión o manejo incorrecto del contexto, aunque es raro'],
  ['There is a risk of misunderstanding or incorrect context handling, though it is rare.', 'Existe un riesgo de incomprensión o manejo incorrecto del contexto, aunque es raro.'],
  ['Dramatically reduces the time required to complete various tasks by automating repetitive processes', 'Reduce drásticamente el tiempo requerido para completar diversas tareas al automatizar procesos repetitivos'],
  ['Dramatically reduces the time required to complete various tasks by automating repetitive processes.', 'Reduce drásticamente el tiempo requerido para completar diversas tareas al automatizar procesos repetitivos.'],
  ['Significantly reduces the time spent on literature reviews and research by providing summarized results and direct access to scientific papers', 'Reduce significativamente el tiempo dedicado a revisiones de literatura e investigación al proporcionar resultados resumidos y acceso directo a artículos científicos'],
  ['Significantly reduces the time spent on literature reviews and research by providing summarized results and direct access to scientific papers.', 'Reduce significativamente el tiempo dedicado a revisiones de literatura e investigación al proporcionar resultados resumidos y acceso directo a artículos científicos.'],
  ['Operates round-the-clock, ensuring no lead is missed', 'Opera las 24 horas del día, asegurando que no se pierda ningún cliente potencial'],
  ['Operates round-the-clock, ensuring no lead is missed.', 'Opera las 24 horas del día, asegurando que no se pierda ningún cliente potencial.'],
  ['Suitable for businesses of all sizes, from solopreneurs to large enterprises', 'Adecuado para empresas de todos los tamaños, desde emprendedores individuales hasta grandes corporaciones'],
  ['Suitable for businesses of all sizes, from solopreneurs to large enterprises.', 'Adecuado para empresas de todos los tamaños, desde emprendedores individuales hasta grandes corporaciones.'],
  ['Simple deployment with copy-paste code for website integration and intuitive customization options', 'Despliegue simple con código copiar-pegar para integración en sitios web y opciones de personalización intuitivas'],
  ['Simple deployment with copy-paste code for website integration and intuitive customization options.', 'Despliegue simple con código copiar-pegar para integración en sitios web y opciones de personalización intuitivas.'],
  ['Enables quick model creation and iteration for testing ideas', 'Permite la creación rápida de modelos y la iteración para probar ideas'],
  ['Enables quick model creation and iteration for testing ideas.', 'Permite la creación rápida de modelos y la iteración para probar ideas.'],
  ['Benefits from a strong community with shared projects and resources', 'Se beneficia de una comunidad sólida con proyectos y recursos compartidos'],
  ['Benefits from a strong community with shared projects and resources.', 'Se beneficia de una comunidad sólida con proyectos y recursos compartidos.'],
  ['Teams report a productivity increase of over 15% by integrating Toqan into their workflows', 'Los equipos reportan un aumento de productividad de más del 15% al integrar Toqan en sus flujos de trabajo'],
  ['Teams report a productivity increase of over 15% by integrating Toqan into their workflows.', 'Los equipos reportan un aumento de productividad de más del 15% al integrar Toqan en sus flujos de trabajo.'],
  ['Designed to be accessible even to those with minimal AI expertise, facilitating broader adoption across various departments', 'Diseñado para ser accesible incluso para aquellos con experiencia mínima en IA, facilitando una adopción más amplia en varios departamentos'],
  ['Designed to be accessible even to those with minimal AI expertise, facilitating broader adoption across various departments.', 'Diseñado para ser accesible incluso para aquellos con experiencia mínima en IA, facilitando una adopción más amplia en varios departamentos.'],
  ['Ensures that all data is processed securely and in compliance with industry standards', 'Asegura que todos los datos se procesen de forma segura y en cumplimiento con los estándares de la industria'],
  ['Ensures that all data is processed securely and in compliance with industry standards.', 'Asegura que todos los datos se procesen de forma segura y en cumplimiento con los estándares de la industria.'],
  ['By linking directly to peer-reviewed studies, Consensus ensures the information\'s reliability and credibility', 'Al vincular directamente con estudios revisados por pares, Consensus asegura la fiabilidad y credibilidad de la información'],
  ['By linking directly to peer-reviewed studies, Consensus ensures the information\'s reliability and credibility.', 'Al vincular directamente con estudios revisados por pares, Consensus asegura la fiabilidad y credibilidad de la información.'],
  ['Facilitates more natural and fluid conversations compared to traditional chatbots', 'Facilita conversaciones más naturales y fluidas en comparación con los chatbots tradicionales'],
  ['Facilitates more natural and fluid conversations compared to traditional chatbots.', 'Facilita conversaciones más naturales y fluidas en comparación con los chatbots tradicionales.'],
  ['Intuitive design makes it easy for users of all technical levels to engage with the tool', 'El diseño intuitivo facilita que usuarios de todos los niveles técnicos interactúen con la herramienta'],
  ['Intuitive design makes it easy for users of all technical levels to engage with the tool.', 'El diseño intuitivo facilita que usuarios de todos los niveles técnicos interactúen con la herramienta.'],
  ['Suitable for both small businesses and large enterprises looking to enhance their communication', 'Adecuado tanto para pequeñas empresas como para grandes corporaciones que buscan mejorar su comunicación'],
  ['Suitable for both small businesses and large enterprises looking to enhance their communication.', 'Adecuado tanto para pequeñas empresas como para grandes corporaciones que buscan mejorar su comunicación.'],
  ['HD text-to-video up to around 60 seconds, UGC-style ads, and talking photos suit TikTok, Reels, and shorts workflows', 'Texto a vídeo HD de hasta 60 segundos, anuncios tipo UGC y fotos parlantes se adaptan a flujos de trabajo de TikTok, Reels y shorts'],
  ['HD text-to-video up to around 60 seconds, UGC-style ads, and talking photos suit TikTok, Reels, and shorts workflows.', 'Texto a vídeo HD de hasta 60 segundos, anuncios tipo UGC y fotos parlantes se adaptan a flujos de trabajo de TikTok, Reels y shorts.'],
  ['Approachable for non-designers and marketing teams seeking quick, professional visuals', 'Accesible para no diseñadores y equipos de marketing que buscan visuales profesionales rápidos'],
  ['Approachable for non-designers and marketing teams seeking quick, professional visuals.', 'Accesible para no diseñadores y equipos de marketing que buscan visuales profesionales rápidos.'],
  ['Drastically reduces the time required to generate new design concepts, from weeks to mere seconds', 'Reduce drásticamente el tiempo requerido para generar nuevos conceptos de diseño, de semanas a meros segundos'],
  ['Drastically reduces the time required to generate new design concepts, from weeks to mere seconds.', 'Reduce drásticamente el tiempo requerido para generar nuevos conceptos de diseño, de semanas a meros segundos.'],
  ['Offers an affordable solution to accessing professional-quality design inspirations without the hefty price tag', 'Ofrece una solución asequible para acceder a inspiraciones de diseño de calidad profesional sin la etiqueta de precio elevado'],
  ['Offers an affordable solution to accessing professional-quality design inspirations without the hefty price tag.', 'Ofrece una solución asequible para acceder a inspiraciones de diseño de calidad profesional sin la etiqueta de precio elevado.'],
  ['Caters to a wide range of users, from interior design enthusiasts to professional interior designers', 'Cater a una amplia gama de usuarios, desde entusiastas del diseño de interiores hasta diseñadores de interiores profesionales'],
  ['Caters to a wide range of users, from interior design enthusiasts to professional interior designers.', 'Cater a una amplia gama de usuarios, desde entusiastas del diseño de interiores hasta diseñadores de interiores profesionales.'],
  ['Democratizes machine learning, reaching a wider audience', 'Democratiza el aprendizaje automático, alcanzando a una audiencia más amplia'],
  ['Democratizes machine learning, reaching a wider audience.', 'Democratiza el aprendizaje automático, alcanzando a una audiencia más amplia.'],
  ['Ideal for teaching AI and machine learning basics', 'Ideal para enseñar los conceptos básicos de IA y aprendizaje automático'],
  ['Ideal for teaching AI and machine learning basics.', 'Ideal para enseñar los conceptos básicos de IA y aprendizaje automático.'],
  ['Provides AI agents with direct access to necessary data, improving efficiency', 'Proporciona a los agentes de IA acceso directo a los datos necesarios, mejorando la eficiencia'],
  ['Provides AI agents with direct access to necessary data, improving efficiency.', 'Proporciona a los agentes de IA acceso directo a los datos necesarios, mejorando la eficiencia.'],
  ['Users can set up pipelines without the need for coding, making it accessible to non-technical users', 'Los usuarios pueden configurar pipelines sin necesidad de código, haciéndolo accesible para usuarios no técnicos'],
  ['Users can set up pipelines without the need for coding, making it accessible for non-technical users.', 'Los usuarios pueden configurar pipelines sin necesidad de código, haciéndolo accesible para usuarios no técnicos.'],
  ['Processes documents in over 50 languages, maintaining accuracy across multilingual content', 'Procesa documentos en más de 50 idiomas, manteniendo la precisión en contenido multilingüe'],
  ['Processes documents in over 50 languages, maintaining accuracy across multilingual content.', 'Procesa documentos en más de 50 idiomas, manteniendo la precisión en contenido multilingüe.'],
  ['Produces exceptionally detailed and realistic images', 'Produce imágenes excepcionalmente detalladas y realistas'],
  ['Produces exceptionally detailed and realistic images.', 'Produce imágenes excepcionalmente detalladas y realistas.'],
  ['Wide range of tools caters to various content creation needs', 'Una amplia gama de herramientas satisface diversas necesidades de creación de contenido'],
  ['Wide range of tools caters to various content creation needs.', 'Una amplia gama de herramientas satisface diversas necesidades de creación de contenido.'],
  ['Designed for ease of use, regardless of technical expertise', 'Diseñado para facilidad de uso, independientemente de la experiencia técnica'],
  ['Designed for ease of use, regardless of technical expertise.', 'Diseñado para facilidad de uso, independientemente de la experiencia técnica.'],
  ['Extensive options to guide the generation process and achieve specific aesthetic goals', 'Opciones extensas para guiar el proceso de generación y lograr objetivos estéticos específicos'],
  ['Extensive options to guide the generation process and achieve specific aesthetic goals.', 'Opciones extensas para guiar el proceso de generación y lograr objetivos estéticos específicos.'],
  ['Significantly reduces the time spent on manual reconciliation and financial close processes', 'Reduce significativamente el tiempo dedicado a la reconciliación manual y los procesos de cierre financiero'],
  ['Significantly reduces the time spent on manual reconciliation and financial close processes.', 'Reduce significativamente el tiempo dedicado a la reconciliación manual y los procesos de cierre financiero.'],
  ['Enhances the accuracy of financial reports and prepares teams for smoother audits', 'Mejora la precisión de los informes financieros y prepara a los equipos para auditorías más fluidas'],
  ['Enhances the accuracy of financial reports and prepares teams for smoother audits.', 'Mejora la precisión de los informes financieros y prepara a los equipos para auditorías más fluidas.'],
  ['Modern, intuitive design makes it easy to adopt and integrate into existing workflows', 'Diseño moderno e intuitivo facilita la adopción y la integración en flujos de trabajo existentes'],
  ['Modern, intuitive design makes it easy to adopt and integrate into existing workflows.', 'Diseño moderno e intuitivo facilita la adopción y la integración en flujos de trabajo existentes.'],
  ['Maintains data privacy within the platform, not using data for training purposes', 'Mantiene la privacidad de los datos dentro de la plataforma, sin usar datos para fines de entrenamiento'],
  ['Maintains data privacy within the platform, not using data for training purposes.', 'Mantiene la privacidad de los datos dentro de la plataforma, sin usar datos para fines de entrenamiento.'],
  ['Suitable for various roles and industries, making it a flexible tool', 'Adecuado para diversos roles e industrias, haciéndolo una herramienta flexible'],
  ['Suitable for various roles and industries, making it a flexible tool.', 'Adecuado para diversos roles e industrias, haciéndolo una herramienta flexible.'],
  ['Simplifies complex tasks with an easy-to-use setup that requires minimal configuration', 'Simplifica tareas complejas con una configuración fácil de usar que requiere un mínimo de ajustes'],
  ['Simplifies complex tasks with an easy-to-use setup that requires minimal configuration.', 'Simplifica tareas complejas con una configuración fácil de usar que requiere un mínimo de ajustes.'],
  ['Allows eCommerce businesses to create lifelike images of their products in various settings', 'Permite a negocios de comercio electrónico crear imágenes realistas de sus productos en varios entornos'],
  ['Allows eCommerce businesses to create lifelike images of their products in various settings.', 'Permite a negocios de comercio electrónico crear imágenes realistas de sus productos en varios entornos.'],
  ['Speeds up the process of creating and editing product photos, saving valuable time for businesses', 'Acelera el proceso de creación y edición de fotos de productos, ahorrando tiempo valioso para las empresas'],
  ['Speeds up the process of creating and editing product photos, saving valuable time for businesses.', 'Acelera el proceso de creación y edición de fotos de productos, ahorrando tiempo valioso para las empresas.'],
  ['Offers unique AI stock photos that can be customized to match brand aesthetics', 'Ofrece fotos de stock únicas generadas por IA que pueden personalizarse para coincidir con la estética de la marca'],
  ['Offers unique AI stock photos that can be customized to match brand aesthetics.', 'Ofrece fotos de stock únicas generadas por IA que pueden personalizarse para coincidir con la estética de la marca.'],
  ['Dramatically improves the visual appeal of listings and designs, potentially increasing sales conversions', 'Mejora dramáticamente el atractivo visual de listados y diseños, potencialmente aumentando las conversiones de ventas'],
  ['Dramatically improves the visual appeal of listings and designs, potentially increasing sales conversions.', 'Mejora dramáticamente el atractivo visual de listados y diseños, potencialmente aumentando las conversiones de ventas.'],
  ['Reduces the time required to stage properties or create design mockups manually', 'Reduce el tiempo requerido para preparar propiedades o crear maquetas de diseño manualmente'],
  ['Reduces the time required to stage properties or create design mockups manually.', 'Reduce el tiempo requerido para preparar propiedades o crear maquetas de diseño manualmente.'],
  ['Allows users to tailor visual outputs to meet specific tastes and requirements', 'Permite a los usuarios ajustar las salidas visuales para satisfacer gustos y requisitos específicos'],
  ['Allows users to tailor visual outputs to meet specific tastes and requirements.', 'Permite a los usuarios ajustar las salidas visuales para satisfacer gustos y requisitos específicos.'],
  ['Even those with minimal technical skills can easily navigate and utilize the tool effectively', 'Incluso aquellos con habilidades técnicas mínimas pueden navegar y utilizar la herramienta fácilmente'],
  ['Even those with minimal technical skills can easily navigate and utilize the tool effectively.', 'Incluso aquellos con habilidades técnicas mínimas pueden navegar y utilizar la herramienta fácilmente.'],
  ['The free plan restricts download sizes to 720px, which may not be sufficient for professional use', 'El plan gratuito restringe los tamaños de descarga a 720px, lo cual puede no ser suficiente para uso profesional'],
  ['The free plan restricts download sizes to 720px, which may not be sufficient for professional use.', 'El plan gratuito restringe los tamaños de descarga a 720px, lo cual puede no ser suficiente para uso profesional.'],
  ['Some experiments may offer a broad overview rather than in-depth exploration of complex AI topics', 'Algunos experimentos pueden ofrecer una visión general en lugar de una exploración profunda de temas complejos de IA'],
  ['Some experiments may offer a broad overview rather than in-depth exploration of complex AI topics.', 'Algunos experimentos pueden ofrecer una visión general en lugar de una exploración profunda de temas complejos de IA.'],
  ['Certain experiments may require significant computational resources, limiting accessibility for some users', 'Ciertos experimentos pueden requerir recursos computacionales significativos, limitando la accesibilidad para algunos usuarios'],
  ['Certain experiments may require significant computational resources, limiting accessibility for some users.', 'Ciertos experimentos pueden requerir recursos computacionales significativos, limitando la accesibilidad para algunos usuarios.'],
  ['As a collection of diverse experiments, the quality and polish can vary from one project to another', 'Como una colección de diversos experimentos, la calidad y el acabado pueden variar de un proyecto a otro'],
  ['As a collection of diverse experiments, the quality and polish can vary from one project to another.', 'Como una colección de diversos experimentos, la calidad y el acabado pueden variar de un proyecto a otro.'],
  ['New users may need some time to fully grasp all functionalities', 'Los nuevos usuarios pueden necesitar algo de tiempo para comprender completamente todas las funcionalidades'],
  ['New users may need some time to fully grasp all functionalities.', 'Los nuevos usuarios pueden necesitar algo de tiempo para comprender completamente todas las funcionalidades.'],
  ['Currently offers limited integration with other business tools and platforms', 'Actualmente ofrece integración limitada con otras herramientas y plataformas de negocio'],
  ['Currently offers limited integration with other business tools and platforms.', 'Actualmente ofrece integración limitada con otras herramientas y plataformas de negocio.'],
  ['May require significant system resources for optimal performance, especially on less powerful devices', 'Puede requerir recursos significativos del sistema para un rendimiento óptimo, especialmente en dispositivos menos potentes'],
  ['May require significant system resources for optimal performance, especially on less powerful devices.', 'Puede requerir recursos significativos del sistema para un rendimiento óptimo, especialmente en dispositivos menos potentes.'],
  ['The platform\'s proprietary models provide more accurate and reliable workflows compared to competitors', 'Los modelos propietarios de la plataforma proporcionan flujos de trabajo más precisos y fiables en comparación con los competidores'],
  ['The platform\'s proprietary models provide more accurate and reliable workflows compared to competitors.', 'Los modelos propietarios de la plataforma proporcionan flujos de trabajo más precisos y fiables en comparación con los competidores.'],
  ['Solutions are scalable across various departments, offering enterprise-grade capabilities', 'Las soluciones son escalables en varios departamentos, ofreciendo capacidades de nivel empresarial'],
  ['Solutions are scalable across various departments, offering enterprise-grade capabilities.', 'Las soluciones son escalables en varios departamentos, ofreciendo capacidades de nivel empresarial.'],
  ['Reduces task completion time significantly by automating complex processes', 'Reduce el tiempo de finalización de tareas significativamente al automatizar procesos complejos'],
  ['Reduces task completion time significantly by automating complex processes.', 'Reduce el tiempo de finalización de tareas significativamente al automatizar procesos complejos.'],
  ['For managing customer queries and providing round-the-clock support', 'Para gestionar consultas de clientes y proporcionar soporte las 24 horas del día'],
  ['For managing customer queries and providing round-the-clock support.', 'Para gestionar consultas de clientes y proporcionar soporte las 24 horas del día.'],
  ['To handle patient interactions and scheduling', 'Para manejar interacciones con pacientes y programación'],
  ['To handle patient interactions and scheduling.', 'Para manejar interacciones con pacientes y programación.'],
  ['To enhance customer support with reliable and instant communication', 'Para mejorar la atención al cliente con comunicación confiable e instantánea'],
  ['To enhance customer support with reliable and instant communication.', 'Para mejorar la atención al cliente con comunicación confiable e instantánea.'],
  ['For managing customer accounts and service setups', 'Para gestionar cuentas de clientes y configuraciones de servicios'],
  ['For managing customer accounts and service setups.', 'Para gestionar cuentas de clientes y configuraciones de servicios.'],
  ['Used by local governments for public service announcements and startups for internal team management', 'Utilizado por gobiernos locales para anuncios de servicios públicos y startups para la gestión de equipos internos'],
  ['Used by local governments for public service announcements and startups for internal team management.', 'Utilizado por gobiernos locales para anuncios de servicios públicos y startups para la gestión de equipos internos.'],
  ['Reduce Significativamente the time required to complete various tasks by automating repetitive processes', 'Reduce significativamente el tiempo requerido para completar diversas tareas al automatizar procesos repetitivos'],
  ['Reduce Significativamente the time required to complete various tasks by automating repetitive processes.', 'Reduce significativamente el tiempo requerido para completar diversas tareas al automatizar procesos repetitivos.'],
  ['Offers a wide range of features that cater to different professional needs and industries', 'Ofrece una amplia gama de funciones que atienden diferentes necesidades profesionales e industrias'],
  ['Offers a wide range of features that cater to different professional needs and industries.', 'Ofrece una amplia gama de funciones que atienden diferentes necesidades profesionales e industrias.'],
  ['Designed with simplicity in mind, making it accessible to users with varying levels of technical expertise', 'Diseñado con simplicidad en mente, haciéndolo accesible para usuarios con diferentes niveles de experiencia técnica'],
  ['Designed with simplicity in mind, making it accessible to users with varying levels of technical expertise.', 'Diseñado con simplicidad en mente, haciéndolo accesible para usuarios con diferentes niveles de experiencia técnica.'],
  ['Ensures minimal data collection and robust security measures to protect user information', 'Asegura una recopilación mínima de datos y medidas de seguridad robustas para proteger la información del usuario'],
  ['Ensures minimal data collection and robust security measures to protect user information.', 'Asegura una recopilación mínima de datos y medidas de seguridad robustas para proteger la información del usuario.'],
  ['Provides summarized results and direct access to scientific papers', 'Proporciona resultados resumidos y acceso directo a artículos científicos'],
  ['Provides summarized results and direct access to scientific papers.', 'Proporciona resultados resumidos y acceso directo a artículos científicos.'],
];

const BODY_MAP = {};
for (const [eng, esp] of PHRASE_TRANSLATIONS) {
  BODY_MAP[eng] = esp;
}

function translateBody(text) {
  if (!text || typeof text !== 'string') return text;
  let result = text;
  const sorted = Object.entries(BODY_MAP).sort((a, b) => b[0].length - a[0].length);
  for (const [eng, esp] of sorted) {
    const regex = new RegExp(eng.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    result = result.replace(regex, esp);
  }
  return result;
}

function fixArrayItems(arr) {
  if (!Array.isArray(arr)) return arr;
  return arr.map(item => {
    if (typeof item !== 'string') return item;
    if (isMixedTranslation(item)) {
      const [phrase, body] = item.split(':');
      const translatedBody = translateBody(body.trim());
      return phrase.trim() + ': ' + translatedBody;
    }
    return item;
  });
}

async function log(msg) {
  const ts = new Date().toISOString().substring(11, 19);
  const line = `[${ts}] ${msg}\n`;
  fs.appendFileSync(LOG_FILE, line);
  console.log(msg);
}

async function main() {
  const startTime = Date.now();
  
  await log(`=== Starting fix-mixed-translations.v2 batch (size: ${BATCH_SIZE}) ===`);
  
  const { data: allTools } = await supabase
    .from('tools')
    .select('id,name,pros,cons,pros_es,cons_es')
    .limit(BATCH_SIZE * 3);
  
  const toFix = (allTools || []).filter(t => {
    return hasMixedTranslation(t.pros_es) || hasMixedTranslation(t.cons_es);
  }).slice(0, BATCH_SIZE);
  
  if (toFix.length === 0) {
    await log('No tools with mixed translations found.');
    return;
  }
  
  await log(`Found ${toFix.length} tools with mixed translations.`);
  
  let updated = 0;
  for (const tool of toFix) {
    const updates = {};
    
    if (hasMixedTranslation(tool.pros_es)) {
      updates.pros_es = fixArrayItems(tool.pros_es);
    }
    
    if (hasMixedTranslation(tool.cons_es)) {
      updates.cons_es = fixArrayItems(tool.cons_es);
    }
    
    if (Object.keys(updates).length > 0) {
      await supabase.from('tools').update(updates).eq('id', tool.id);
      updated++;
      await log(`  ${tool.name}: fixed ${Object.keys(updates).join(', ')}`);
    }
  }
  
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  await log(`=== Done: ${updated} tools fixed in ${elapsed}s ===`);
}

main().catch(e => {
  console.error('Fatal:', e);
  process.exit(1);
});
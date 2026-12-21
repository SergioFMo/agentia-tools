#!/usr/bin/env node
'use strict';

/**
 * comprehensive-translate.cjs
 * 
 * Comprehensive Spanish translation for Agentia Tools.
 * Translates ALL missing/partial fields to Spanish.
 * 
 * Usage: node comprehensive-translate.cjs [batch_size]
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
const LOG_FILE = path.join(__dirname, '.translate_comprehensive_log');

// Full phrase translations (complete sentences at start of string, after colon, or standalone)
const PHRASE_TRANSLATIONS = [
  // Complete pros phrases (the part before the colon)
  ['Enhanced Creativity', 'Creatividad Mejorada'],
  ['User-Friendly Interface', 'Interfaz Amigable'],
  ['Scalability', 'Escalabilidad'],
  ['Time Efficiency', 'Eficiencia de Tiempo'],
  ['Efficiency', 'Eficiencia'],
  ['Learning Curve', 'Curva de Aprendizaje'],
  ['Limited Free Features', 'Funciones Gratuitas Limitadas'],
  ['Dependency on Internet', 'Dependencia de Internet'],
  ['Global Reach', 'Alcance Global'],
  ['Authenticity in Localization', 'Autenticidad en la Localización'],
  ['Advanced AI Models', 'Modelos de IA Avanzados'],
  ['Extensive Language Coverage', 'Amplia Cobertura de Idiomas'],
  ['Easy to Use', 'Fácil de Usar'],
  ['Powerful Features', 'Funcionalidades Potentes'],
  ['Affordable Pricing', 'Precios Accesibles'],
  ['Wide Range of', 'Amplia Gama de'],
  ['Helps Users', 'Ayuda a los Usuarios'],
  ['Enables Users', 'Permite a los Usuarios'],
  ['Breaks Language Barriers', 'Rompe Barreras Lingüísticas'],
  ['Cost-effective', 'Rentable'],
  ['Comprehensive Tool', 'Herramienta Completa'],
  ['Intuitive Design', 'Diseño Intuitivo'],
  ['Saves Time', 'Ahorra Tiempo'],
  ['Improves Productivity', 'Mejora la Productividad'],
  ['Seamlessly Scales', 'Se Adapta sin Problemas'],
  ['Dramatically Reduces', 'Reduce Significativamente'],
  ['Significant Cost Reduction', 'Reducción Significativa de Costes'],
  ['Enhanced Productivity', 'Productividad Mejorada'],
  ['Wide Language Support', 'Amplio Soporte de Idiomas'],
  ['Real-time', 'Tiempo Real'],
  ['24/7 Availability', 'Disponibilidad 24/7'],
  ['Automated Workflows', 'Flujos de Trabajo Automatizados'],
  ['High Quality', 'Alta Calidad'],
  ['Fast Processing', 'Procesamiento Rápido'],
  ['Customizable', 'Personalizable'],
  ['Secure', 'Seguro'],
  ['Reliable', 'Fiable'],
  ['Cutting-edge', 'De Vanguardia'],
  ['State-of-the-art', 'Lo Más Avanzado'],
  ['Innovative', 'Innovador'],
  ['Versatile', 'Versátil'],
  ['All-in-one', 'Todo en Uno'],
  ['Cloud-based', 'Basado en la Nube'],
  ['API Access', 'Acceso API'],
  ['Multiple Languages', 'Múltiples Idiomas'],
  ['Accurate', 'Preciso'],
  ['Fast', 'Rápido'],
  ['Efficient', 'Eficiente'],
  ['Automatic', 'Automático'],
  ['Smart', 'Inteligente'],
  ['Seamless', 'Sin Interrupciones'],
  ['Flexible', 'Flexible'],
  ['Affordable', 'Accesible'],
  ['User-friendly', 'Fácil de Usar'],
  ['Advanced', 'Avanzado'],
  ['Powerful', 'Potente'],
  ['Simple', 'Sencillo'],
  ['Quick', 'Rápido'],
  ['Intelligent', 'Inteligente'],
  ['Enhanced Motivation', 'Motivación Mejorada'],
  ['Personalized Productivity', 'Productividad Personalizada'],
  ['Adaptable Habit Formation', 'Formación de Hábitos Adaptable'],
  ['Enhanced Video Quality', 'Calidad de Vídeo Mejorada'],
  ['Time-saving', 'Ahorra Tiempo'],
  ['High Performance', 'Alto Rendimiento'],
  ['Advanced Features', 'Funcionalidades Avanzadas'],
  ['Professional Results', 'Resultados Profesionales'],
  ['Flexible Pricing', 'Precios Flexibles'],
  ['Cutting Edge', 'De Vanguardia'],
  ['Increased Customer Satisfaction', 'Mayor Satisfacción del Cliente'],
  ['Cost Efficiency', 'Eficiencia de Costes'],
  ['Seamless Integration', 'Integración Sin Problemas'],
  ['Easy to Use', 'Fácil de Usar'],
  ['Comprehensive Features', 'Funcionalidades Completas'],
  ['Wide Compatibility', 'Amplia Compatibilidad'],
  ['Regular Updates', 'Actualizaciones Regulares'],
  ['Collaborative Features', 'Funcionalidades Colaborativas'],
  ['Clean Design', 'Diseño Limpio'],
  ['Wide Range', 'Amplia Gama'],
  ['Affordable Plans', 'Planes Accesibles'],
  ['Comprehensive Solution', 'Solución Completa'],
  ['Enhanced Performance', 'Rendimiento Mejorado'],
  ['Wide Language Selection', 'Amplia Selección de Idiomas'],
  ['Time Savings', 'Ahorro de Tiempo'],
  ['Comprehensive Functionality', 'Funcionalidad Completa'],
  ['Advanced Technology', 'Tecnología Avanzada'],
  ['Improved Accuracy', 'Precisión Mejorada'],
  ['Natural Language Processing', 'Procesamiento de Lenguaje Natural'],
  ['Cost-effective Solution', 'Solución Rentable'],
  ['Real-time Assistance', 'Asistencia en Tiempo Real'],
  ['Seamless Experience', 'Experiencia Sin Interrupciones'],
  ['Easy Setup', 'Configuración Fácil'],
  ['User-friendly Design', 'Diseño Fácil de Usar'],
  ['Comprehensive Platform', 'Plataforma Completa'],
  ['AI-Powered', 'Potenciado por IA'],
  ['Cloud-based Solution', 'Solución Basada en la Nube'],
  ['Wide Format Support', 'Soporte Amplio de Formatos'],
  ['High Accuracy', 'Alta Precisión'],
  ['Fast Turnaround', 'Resultado Rápido'],
  ['Professional Quality', 'Calidad Profesional'],
  ['Easy Integration', 'Integración Fácil'],
  ['Enhanced Creativity', 'Creatividad Mejorada'],
  ['Extensive Integration Options', 'Opciones de Integración Amplias'],
  ['Seamless Workflow', 'Flujo de Trabajo Sin Problemas'],
  ['Comprehensive Tool', 'Herramienta Completa'],
  ['Time-Saving', 'Ahorra Tiempo'],
  ['Easy to Use Interface', 'Interfaz Fácil de Usar'],
  ['Advanced AI Capabilities', 'Capacidades de IA Avanzadas'],
  ['Comprehensive Support', 'Soporte Completo'],
  ['Privacy-focused', 'Enfocado en la Privacidad'],
  ['Data-driven Insights', 'Perspectivas Basadas en Datos'],
['Creative Freedom', 'Libertad Creativa'],
  ['Engagement', 'Compromiso'],
  ['Rapid Development', 'Desarrollo Rápido'],
  ['Security and Privacy', 'Seguridad y Privacidad'],
  ['Innovation', 'Innovación'],
  ['Community-Driven', 'Impulsado por la Comunidad'],
  ['Multi-Platform Support', 'Soporte Multiplataforma'],
  ['Phone-Native Experience', 'Experiencia Nativa del Teléfono'],
  ['Low Overhead', 'Baja Sobrecarga'],
  ['Data-Driven Results', 'Resultados Basados en Datos'],
  ['User Collaboration', 'Colaboración de Usuarios'],
  ['Free Trial', 'Prueba Gratuita'],
  ['Versatile Usage', 'Uso Versátil'],
  ['Serious Time Saver', 'Ahorro de Tiempo Significativo'],
  ['Camera-Shy Friendly', 'Amigable para Tímidos ante la Cámara'],
  ['Great for Repurposing Content', 'Excelente para Reutilizar Contenido'],
  ['Multi-Language Reach', 'Alcance Multiidioma'],
  ['Insightful Analysis', 'Análisis Profundo'],
  ['Free Access to Dictionary', 'Acceso Gratuito al Diccionario'],
  ['Convenient Mobile App', 'Aplicación Móvil Cómoda'],
  ['Personalized Experience', 'Experiencia Personalizada'],
  ['Data-Driven Recommendations', 'Recomendaciones Basadas en Datos'],
  ['Conversational Interface', 'Interfaz Conversacional'],
  ['Enhanced Collaboration', 'Colaboración Mejorada'],
  ['Secure and Controlled Access', 'Acceso Seguro y Controlado'],
  ['Comprehensive Code Understanding', 'Comprensión Integral del Código'],
  ['Comprehensive Coverage', 'Cobertura Integral'],
  ['Advanced Customization', 'Personalización Avanzada'],
  ['Long-Form Processing', 'Procesamiento de Formato Largo'],
  ['Flexible Inputs', 'Entradas Flexibles'],
  ['Built-In Search', 'Búsqueda Integrada'],
  ['Highly Adaptive Conversations', 'Conversaciones Altamente Adaptativas'],
  ['Efficient Document Handling', 'Manejo Eficiente de Documentos'],
  ['Strong Coding Assistance', 'Asistencia de Código Potente'],
  ['Commitment to Safety', 'Compromiso con la Seguridad'],
  ['Speed of Implementation', 'Velocidad de Implementación'],
  ['High Customizability', 'Alta Personalización'],
  ['Relevant Resume Edits', 'Ediciones de Currículum Relevantes'],
  ['Useful All-in-One Setup', 'Configuración Útil Todo en Uno'],
  ['Helpful for Busy Job Seekers', 'Útil para Buscadores de Empleo Ocupados'],
  ['Clear Writing Support', 'Soporte de Escritura Claro'],
  ['Enhanced Conversion Rates', 'Tasas de Conversión Mejoradas'],
  ['Increased Efficiency', 'Eficiencia Aumentada'],
  ['Enhanced Patient Care', 'Atención al Paciente Mejorada'],
  ['Customization and Personalization', 'Personalización y Adaptación'],
  ['HIPAA Compliant', 'Compatible con HIPAA'],
  ['Enhanced Team Productivity', 'Productividad del Equipo Mejorada'],
  ['Versatile Project Views', 'Vistas de Proyecto Versátiles'],
  ['Ease of Sharing', 'Facilidad para Compartir'],
  ['Template Library', 'Biblioteca de Plantillas'],
  ['Accessible for Non-Coders', 'Accesible para No Programadores'],
  ['Fast Prototyping', 'Prototipado Rápido'],
  ['Enhanced Engagement', 'Compromiso Mejorado'],
  ['Scalable Solution', 'Solución Escalable'],
  ['User-Friendly Setup', 'Configuración Fácil de Usar'],
  ['Free Tier Available', 'Nivel Gratuito Disponible'],
  ['Privacy-Focused', 'Enfocado en la Privacidad'],
  ['Extremely High Accuracy', 'Precisión Extremadamente Alta'],
  
  // Complete cons phrases
  ['Limited Free Tier', 'Plan Gratuito Limitado'],
  ['Requires Internet', 'Requiere Internet'],
  ['Internet Required', 'Internet Requerido'],
  ['Monthly Subscription', 'Suscripción Mensual'],
  ['Annual Commitment', 'Compromiso Anual'],
  ['Can Be Expensive', 'Puede Ser Costoso'],
  ['Steep Learning Curve', 'Curva de Aprendizaje Pronunciada'],
  ['Limited Customization', 'Personalización Limitada'],
  ['Privacy Concerns', 'Preocupaciones de Privacidad'],
  ['Data Privacy', 'Privacidad de Datos'],
  ['Not Fully Accurate', 'No Siempre Es Preciso'],
  ['Occasional Errors', 'Errores Ocasionales'],
  ['May Generate', 'Puede Generar'],
  ['Not Suitable for', 'No Es Adecuado para'],
  ['Limited to', 'Limitado a'],
  ['Quality Varies', 'La Calidad Varía'],
  ['Dependence on', 'Dependencia de'],
  ['Subject to', 'Sujeto a'],
  ['Limited Availability', 'Disponibilidad Limitada'],
  ['Premium Feature', 'Función Premium'],
  ['Complex Setup', 'Configuración Compleja'],
  ['Complex Integration', 'Integración Compleja'],
  ['Limited Export Options', 'Opciones de Exportación Limitadas'],
  ['Resource Intensive', 'Intensivo en Recursos'],
  ['Learning Curve', 'Curva de Aprendizaje'],
  ['Internet Dependency', 'Dependencia de Internet'],
  ['Limited Functionality', 'Funcionalidad Limitada'],
  ['Steep Learning Curve', 'Curva de Aprendizaje Pronunciada'],
  ['Complex Interface', 'Interfaz Compleja'],
  ['Limited Support', 'Soporte Limitado'],
  ['Data Processing', 'Procesamiento de Datos'],
  ['Variable Quality', 'Calidad Variable'],
  ['Limited Platforms', 'Plataformas Limitadas'],
  ['Complex Configuration', 'Configuración Compleja'],
  ['Limited Languages', 'Idiomas Limitados'],
  ['Dependence on Data Quality', 'Dependencia de la Calidad de los Datos'],
  ['Potential for Misinterpretation', 'Posibilidad de Malinterpretación'],
  ['Processing Time', 'Tiempo de Procesamiento'],
  
  // Complete use case phrases
  ['Software Developers', 'Desarrolladores de Software'],
  ['Tech Startups', 'Startups Tecnológicas'],
  ['Data Scientists', 'Científicos de Datos'],
  ['Marketing Teams', 'Equipos de Marketing'],
  ['Creative Professionals', 'Profesionales Creativos'],
  ['Content Creators', 'Creadores de Contenido'],
  ['Enterprises', 'Empresas'],
  ['Small Businesses', 'Pequeñas Empresas'],
  ['Freelancers', 'Freelancers'],
  ['Students', 'Estudiantes'],
  ['Researchers', 'Investigadores'],
  ['Education', 'Educación'],
  ['Healthcare', 'Salud'],
  ['Finance', 'Finanzas'],
  ['E-commerce', 'Comercio Electrónico'],
  ['Social Media', 'Redes Sociales'],
  ['Productivity', 'Productividad'],
  ['Collaboration', 'Colaboración'],
  ['Automation', 'Automatización'],
  ['Analytics', 'Analítica'],
  ['Digital Marketing', 'Marketing Digital'],
  ['Video Production', 'Producción de Vídeos'],
  ['Image Editing', 'Edición de Imágenes'],
  ['Language Learning', 'Aprendizaje de Idiomas'],
  ['Customer Service', 'Atención al Cliente'],
  ['Team Management', 'Gestión de Equipos'],
  ['Project Management', 'Gestión de Proyectos'],
  ['Workflow Management', 'Gestión de Flujos de Trabajo'],
  ['Document Creation', 'Creación de Documentos'],
  ['Code Generation', 'Generación de Código'],
  ['Writing Assistance', 'Asistencia de Escritura'],
  ['Video Creation', 'Creación de Vídeos'],
  ['Image Generation', 'Generación de Imágenes'],
  ['Content Creation', 'Creación de Contenido'],
  ['Language Translation', 'Traducción de Idiomas'],
  ['Customer Support', 'Atención al Cliente'],
  ['Data Analysis', 'Análisis de Datos'],
  ['Workflow Automation', 'Automatización de Flujos'],
  ['Team Collaboration', 'Colaboración en Equipo'],
  ['Social Media Managers', 'Gestores de Redes Sociales'],
  ['E-commerce Businesses', 'Negocios de Comercio Electrónico'],
  ['Digital Marketing Agencies', 'Agencias de Marketing Digital'],
  ['Freelance Designers', 'Diseñadores Freelance'],
  ['Educational Institutions', 'Instituciones Educativas'],
  ['Non-profit Organizations', 'Organizaciones Sin Fines de Lucro'],
  ['Financial Institutions', 'Instituciones Financieras'],
  ['Healthcare Providers', 'Proveedores de Salud'],
  ['Retail Companies', 'Empresas de Retail'],
  ['Telecommunication Firms', 'Empresas de Telecomunicación'],
  ['Local Governments', 'Gobiernos Locales'],
  ['Startups', 'Startups'],
  ['Internal Team Management', 'Gestión de Equipos Internos'],
  
  // Best for phrases
  ['Code Generation', 'Generación de Código'],
  ['Writing Assistance', 'Asistencia de Escritura'],
  ['Video Creation', 'Creación de Vídeos'],
  ['Image Generation', 'Generación de Imágenes'],
  ['Content Creation', 'Creación de Contenido'],
  ['Language Translation', 'Traducción de Idiomas'],
  ['Customer Support', 'Atención al Cliente'],
  ['Data Analysis', 'Análisis de Datos'],
  ['Workflow Automation', 'Automatización de Flujos'],
  ['Team Collaboration', 'Colaboración en Equipo'],
  ['Text Generation', 'Generación de Texto'],
  ['Image Editing', 'Edición de Imágenes'],
  ['Video Editing', 'Edición de Vídeos'],
  ['Audio Production', 'Producción de Audio'],
  ['Marketing Automation', 'Automatización de Marketing'],
  ['Lead Generation', 'Generación de Leads'],
  ['SEO Optimization', 'Optimización SEO'],
  ['Meeting Summarization', 'Resumen de Reuniones'],
  ['Document Translation', 'Traducción de Documentos'],
  ['Grammar Checking', 'Revisión de Gramática'],
  ['Content Planning', 'Planificación de Contenido'],
  ['Design Creation', 'Creación de Diseños'],
  ['Presentation Creation', 'Creación de Presentaciones'],
];

// Build translation map from phrase list
const TRANSLATIONS = {};
for (const [eng, esp] of PHRASE_TRANSLATIONS) {
  TRANSLATIONS[eng] = esp;
}

function translateText(text) {
  if (!text || typeof text !== 'string') return text;
  
  let result = text;
  // Sort by length descending to handle overlapping patterns
  const sorted = Object.entries(TRANSLATIONS).sort((a, b) => b[0].length - a[0].length);
  
  for (const [eng, esp] of sorted) {
    // Match whole phrase at start of string, after colon, or after space
    const regex = new RegExp('(^|:|\\s)' + eng.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    result = result.replace(regex, (match, prefix) => {
      return prefix + esp;
    });
  }
  
  return result;
}

function translateArray(items) {
  if (!Array.isArray(items)) return items;
  return items.map(item => {
    if (typeof item === 'string') {
      return translateText(item);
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
  
  await log(`=== Starting comprehensive translation batch (size: ${BATCH_SIZE}) ===`);
  
  // Find tools needing translation: detect English text in _es fields
  const { data: tools } = await supabase
    .from('tools')
    .select('id,name,pros,cons,best_for,use_cases,pros_es,cons_es,best_for_es,use_cases_es')
    .limit(BATCH_SIZE * 4); // Fetch extra to filter
  
  const toTranslate = (tools || []).filter(t => {
    // Check if any field has English content (starts with capital, ends with period, no Spanish accents)
    const hasEnglishProsEs = Array.isArray(t.pros_es) && t.pros_es.some(p =>
      typeof p === 'string' && /^[A-Z][a-z]/.test(p) && /[.?]$/.test(p) && !/[áéíóúñü]/i.test(p)
    );
    // Also check if pros_es is identical to pros (copy was made but not translated)
    const prosIdentical = Array.isArray(t.pros) && Array.isArray(t.pros_es) &&
      JSON.stringify(t.pros) === JSON.stringify(t.pros_es) && t.pros.length > 0;
    const hasEnglishConsEs = Array.isArray(t.cons_es) && t.cons_es.some(p =>
      typeof p === 'string' && /^[A-Z][a-z]/.test(p) && /[.?]$/.test(p) && !/[áéíóúñü]/i.test(p)
    );
    const consIdentical = Array.isArray(t.cons) && Array.isArray(t.cons_es) &&
      JSON.stringify(t.cons) === JSON.stringify(t.cons_es) && t.cons.length > 0;
    const hasEnglishBestForEs = typeof t.best_for_es === 'string' &&
      /^[A-Z][a-z]/.test(t.best_for_es) && !/[áéíóúñü]/i.test(t.best_for_es);
    const bestForIdentical = t.best_for === t.best_for_es && t.best_for && t.best_for.length > 0;
    const hasEnglishUseCases = Array.isArray(t.use_cases_es) && t.use_cases_es.length > 0 &&
      t.use_cases_es.some(u => typeof u === 'string' && /^[A-Z][a-z]/.test(u) && /[.?]$/.test(u) && !/[áéíóúñü]/i.test(u));
    return hasEnglishProsEs || hasEnglishConsEs || hasEnglishBestForEs || hasEnglishUseCases || prosIdentical || consIdentical || bestForIdentical;
  }).slice(0, BATCH_SIZE);
  
  if (toTranslate.length === 0) {
    await log('No tools need translation in this batch.');
    return;
  }
  
  await log(`Found ${toTranslate.length} tools to translate.`);
  
  let updated = 0;
  for (const tool of toTranslate) {
    const updates = {};

    // Pros: translate if English detected OR if identical to English source
    if (Array.isArray(tool.pros_es) && tool.pros_es.some(p =>
      typeof p === 'string' && /^[A-Z][a-z]/.test(p) && /[.?]$/.test(p) && !/[áéíóúñü]/i.test(p)
    )) {
      if (tool.pros && Array.isArray(tool.pros)) {
        updates.pros_es = translateArray(tool.pros);
      }
    }
    // Also handle identical copies
    if (!updates.pros_es && Array.isArray(tool.pros) && Array.isArray(tool.pros_es) &&
      JSON.stringify(tool.pros) === JSON.stringify(tool.pros_es) && tool.pros.length > 0) {
      updates.pros_es = translateArray(tool.pros);
    }

    // Cons: translate if English detected OR if identical
    if (Array.isArray(tool.cons_es) && tool.cons_es.some(p =>
      typeof p === 'string' && /^[A-Z][a-z]/.test(p) && /[.?]$/.test(p) && !/[áéíóúñü]/i.test(p)
    )) {
      if (tool.cons && Array.isArray(tool.cons)) {
        updates.cons_es = translateArray(tool.cons);
      }
    }
    if (!updates.cons_es && Array.isArray(tool.cons) && Array.isArray(tool.cons_es) &&
      JSON.stringify(tool.cons) === JSON.stringify(tool.cons_es) && tool.cons.length > 0) {
      updates.cons_es = translateArray(tool.cons);
    }

    // best_for: translate if English detected OR if identical
    if (typeof tool.best_for_es === 'string' &&
      /^[A-Z][a-z]/.test(tool.best_for_es) && !/[áéíóúñü]/i.test(tool.best_for_es)) {
      if (tool.best_for) {
        updates.best_for_es = translateText(tool.best_for);
      }
    }
    if (!updates.best_for_es && tool.best_for === tool.best_for_es && tool.best_for && tool.best_for.length > 0) {
      updates.best_for_es = translateText(tool.best_for);
    }

    // use_cases: translate if English detected OR if identical
    if (Array.isArray(tool.use_cases_es) && tool.use_cases_es.some(u =>
      typeof u === 'string' && /^[A-Z][a-z]/.test(u) && /[.?]$/.test(u) && !/[áéíóúñü]/i.test(u)
    )) {
      if (tool.use_cases && Array.isArray(tool.use_cases)) {
        updates.use_cases_es = translateArray(tool.use_cases);
      }
    }

    if (Object.keys(updates).length > 0) {
      await supabase.from('tools').update(updates).eq('id', tool.id);
      updated++;
      await log(`  ${tool.name}: updated ${Object.keys(updates).join(', ')}`);
    }
  }
  
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  await log(`=== Done: ${updated} tools updated in ${elapsed}s ===`);
}

main().catch(e => {
  console.error('Fatal:', e);
  process.exit(1);
});
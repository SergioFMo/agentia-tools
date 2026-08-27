#!/usr/bin/env node
'use strict';

/**
 * batch-translate-es.cjs - Fixed version
 * 
 * Translate pros_es, cons_es, best_for_es from English fields for ALL tools
 * where the Spanish fields are identical to English.
 * 
 * Usage: node batch-translate-es.cjs
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function main() {
  // Fetch ALL tools
  const { data: tools } = await supabase
    .from('tools')
    .select('id,name,pros,cons,best_for,pros_es,cons_es,best_for_es');

  if (!tools || tools.length === 0) {
    console.log('No tools found.');
    return;
  }

  // Find tools where pros == pros_es (not translated)
  const toTranslate = tools.filter(t => 
    JSON.stringify(t.pros) === JSON.stringify(t.pros_es) ||
    JSON.stringify(t.cons) === JSON.stringify(t.cons_es) ||
    JSON.stringify(t.best_for) === JSON.stringify(t.best_for_es)
  );

  console.log(`Total tools: ${tools.length}, Untranslated: ${toTranslate.length}`);

  let updated = 0;
  let errors = 0;
  
  for (const tool of toTranslate) {
    const updates = {};

    if (JSON.stringify(tool.pros) === JSON.stringify(tool.pros_es)) {
      updates.pros_es = translateArray(tool.pros);
    }
    if (JSON.stringify(tool.cons) === JSON.stringify(tool.cons_es)) {
      updates.cons_es = translateArray(tool.cons);
    }
    if (JSON.stringify(tool.best_for) === JSON.stringify(tool.best_for_es)) {
      updates.best_for_es = translateText(tool.best_for);
    }

    if (Object.keys(updates).length > 0) {
      const { error } = await supabase.from('tools').update(updates).eq('id', tool.id);
      if (error) {
        console.log(`  ERROR ${tool.name}: ${error.message}`);
        errors++;
      } else {
        updated++;
        console.log(`  ${tool.name}: ${Object.keys(updates).join(', ')}`);
      }
    }
  }

  console.log(`=== Done: ${updated} tools updated, ${errors} errors ===`);
}

function translateText(text) {
  if (!text || typeof text !== 'string') return text;
  
  const phrases = [
    ['Time Efficiency', 'Eficiencia de Tiempo'],
    ['Cost-effective', 'Rentable'],
    ['Easy Integration', 'Integración Fácil'],
    ['User-Friendly Interface', 'Interfaz Amigable'],
    ['Enhanced Creativity', 'Creatividad Mejorada'],
    ['Scalability', 'Escalabilidad'],
    ['Efficiency', 'Eficiencia'],
    ['Learning Curve', 'Curva de Aprendizaje'],
    ['Limited Free Features', 'Funciones Gratuitas Limitadas'],
    ['Dependency on Internet', 'Dependencia de Internet'],
    ['Global Reach', 'Alcance Global'],
    ['Advanced AI Models', 'Modelos de IA Avanzados'],
    ['Extensive Language Coverage', 'Amplia Cobertura de Idiomas'],
    ['Easy to Use', 'Fácil de Usar'],
    ['Powerful Features', 'Funcionalidades Potentes'],
    ['Affordable Pricing', 'Precios Accesibles'],
    ['Wide Range of', 'Amplia Gama de'],
    ['Helps Users', 'Ayuda a los Usuarios'],
    ['Enables Users', 'Permite a los Usuarios'],
    ['Breaks Language Barriers', 'Rompe Barreras Lingüísticas'],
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
    ['Advanced', 'Avanzado'],
    ['Powerful', 'Potente'],
    ['Simple', 'Sencillo'],
    ['Quick', 'Rápido'],
    ['Intelligent', 'Inteligente'],
    ['Enhanced Motivation', 'Motivación Mejorada'],
    ['Personalized Productivity', 'Productividad Personalizada'],
    ['Time-saving', 'Ahorra Tiempo'],
    ['High Performance', 'Alto Rendimiento'],
    ['Advanced Features', 'Funcionalidades Avanzadas'],
    ['Professional Results', 'Resultados Profesionales'],
    ['Flexible Pricing', 'Precios Flexibles'],
    ['Increased Customer Satisfaction', 'Mayor Satisfacción del Cliente'],
    ['Cost Efficiency', 'Eficiencia de Costes'],
    ['Seamless Integration', 'Integración Sin Problemas'],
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
    ['Extensive Integration Options', 'Opciones de Integración Amplias'],
    ['Seamless Workflow', 'Flujo de Trabajo Sin Problemas'],
    ['Time-Saving', 'Ahorra Tiempo'],
    ['Easy to Use Interface', 'Interfaz Fácil de Usar'],
    ['Advanced AI Capabilities', 'Capacidades de IA Avanzadas'],
    ['Comprehensive Support', 'Soporte Completo'],
    ['Privacy-focused', 'Enfocado en la Privacidad'],
    ['Data-driven Insights', 'Perspectivas Basadas en Datos'],
    ['Seamless Collaboration', 'Colaboración Sin Problemas'],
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
    ['Automation', 'Automatización'],
    ['Productivity', 'Productividad'],
    ['Collaboration', 'Colaboración'],
    ['Analytics', 'Analítica'],
    ['Digital Marketing', 'Marketing Digital'],
    ['Video Production', 'Producción de Vídeos'],
    ['Language Learning', 'Aprendizaje de Idiomas'],
    ['Team Management', 'Gestión de Equipos'],
    ['Project Management', 'Gestión de Proyectos'],
    ['Workflow Management', 'Gestión de Flujos de Trabajo'],
    ['Document Creation', 'Creación de Documentos'],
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
    ['Software Developers', 'Desarrolladores de Software'],
    ['Tech Startups', 'Startups Tecnológicas'],
    ['Data Scientists', 'Científicos de Datos'],
  ];

  phrases.sort((a, b) => b[0].length - a[0].length);

  let result = text;
  for (const [eng, esp] of phrases) {
    const regex = new RegExp(eng.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    result = result.replace(regex, esp);
  }
  return result;
}

function translateArray(items) {
  if (!Array.isArray(items)) return items;
  return items.map(item => typeof item === 'string' ? translateText(item) : item);
}

main().catch(e => { console.error('Fatal:', e); process.exit(1); });
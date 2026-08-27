#!/usr/bin/env node
'use strict';

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Translation dictionaries
const PROS_TRANSLATIONS = {
  'Fast and configurable': 'Rápido y configurable',
  'Great for AI and data workflows': 'Excelente para flujos de trabajo de IA y datos',
  'Local-first privacy': 'Privacidad local primero',
  'Dual interface': 'Interfaz dual',
  'SEO-focused out of the box': 'SEO optimizado desde el primer momento',
  'Time Efficiency': 'Eficiencia de Tiempo',
  'Cost-Effective': 'Rentable',
  'Enhanced Decision-Making': 'Toma de Decisiones Mejorada',
  'Accessibility': 'Accesibilidad',
  'High-Quality Upscaling': 'Aumento de Resolución de Alta Calidad',
  'Batch Editing': 'Edición por Lotes',
  'One-Click Presets': 'Ajustes preestablecidos con un clic',
  'Versatile Use Cases': 'Casos de Uso Versátiles',
  'AI‑first partner discovery': 'Descubrimiento de socios basado en IA',
  'Single source of truth for partnerships': 'Fuente única de verdad para alianzas',
  'Revenue visibility': 'Visibilidad de ingresos',
  'Time savings for partner managers': 'Ahorro de tiempo para gestores de socios',
  'Scales with growth': 'Escala con el crecimiento',
  'AI-Powered Visuals': 'Visuales Impulsados por IA',
  'Virtual Model Fitting': 'Ajuste de Modelo Virtual',
  'Cost Savings': 'Ahorro de Costes',
  'Quick Turnaround': 'Resultado Rápido',
  'All‑In‑One Environment': 'Entorno Todo en Uno',
  'Productivity Gains': 'Ganancias de Productividad',
  'AI Assistance For Non‑Experts': 'Asistencia de IA para No Expertos',
  'Good Fit For AI/ML Teams': 'Ideal para Equipos de IA/ML',
  'Points system': 'Sistema de puntos',
  'Strong detection bypass focus': 'Enfoque fuerte en evadir detectores',
  'Better readability than many rivals': 'Mejor legibilidad que muchos competidores',
  'Generous free allowance': 'Allowance gratuito generoso',
  'Clear, word-based limits': 'Límites claros basados en palabras',
  'Good for non-native writers': 'Ideal para escritores no nativos',
  'Enhanced Creativity': 'Creatividad Mejorada',
  'User-Friendly Interface': 'Interfaz Amigable',
  'Scalability': 'Escalabilidad',
  'Learning Curve': 'Curva de Aprendizaje',
  'Limited Free Features': 'Funciones Gratuitas Limitadas',
  'Global Reach': 'Alcance Global',
  'Advanced AI Models': 'Modelos de IA Avanzados',
  'Extensive Language Coverage': 'Amplia Cobertura de Idiomas',
  'Easy to Use': 'Fácil de Usar',
  'Powerful Features': 'Funcionalidades Potentes',
  'Affordable Pricing': 'Precios Accesibles',
  'Wide Range of': 'Amplia Gama de',
  'Helps Users': 'Ayuda a los Usuarios',
  'Enables Users': 'Permite a los Usuarios',
  'Breaks Language Barriers': 'Rompe Barreras Lingüísticas',
  'Intuitive Design': 'Diseño Intuitivo',
  'Saves Time': 'Ahorra Tiempo',
  'Improves Productivity': 'Mejora la Productividad',
  'Significant Cost Reduction': 'Reducción Significativa de Costes',
  'Enhanced Productivity': 'Productividad Mejorada',
  'Wide Language Support': 'Amplio Soporte de Idiomas',
  'Real-time': 'Tiempo Real',
  '24/7 Availability': 'Disponibilidad 24/7',
  'Automated Workflows': 'Flujos de Trabajo Automatizados',
  'High Quality': 'Alta Calidad',
  'Fast Processing': 'Procesamiento Rápido',
  'Customizable': 'Personalizable',
  'Cutting-edge': 'De Vanguardia',
  'State-of-the-art': 'Lo Más Avanzado',
  'Innovative': 'Innovador',
  'Versatile': 'Versátil',
  'Cloud-based': 'Basado en la Nube',
  'API Access': 'Acceso API',
  'Multiple Languages': 'Múltiples Idiomas',
  'Accurate': 'Preciso',
  'Fast': 'Rápido',
  'Automatic': 'Automático',
  'Smart': 'Inteligente',
  'Seamless': 'Sin Interrupciones',
  'Flexible': 'Flexible',
};

const CONS_TRANSLATIONS = {
  'No hosted SaaS version': 'Sin versión SaaS alojada',
  'Limited native integrations': 'Integraciones nativas limitadas',
  'Niche feature set': 'Conjunto de funciones de nicho',
  'Limited Scope': 'Alcance Limitado',
  'Potential Bias': 'Posible Sesgo',
  'Data Overload': 'Sobrecarga de Datos',
  'Learning Curve': 'Curva de Aprendizaje',
  'No Native Mobile App': 'Sin Aplicación Móvil Nativa',
  'Limited Free Credits': 'Créditos Gratuitos Limitados',
  'Enterprise‑oriented setup': 'Configuración orientada a empresas',
  'No transparent self‑serve pricing': 'Sin precios transparentes de autoservicio',
  'Change management required': 'Gestión del cambio requerida',
  'Primarily focused on business and product photography': 'Principalmente enfocado en fotografía de negocios y productos',
  'Monthly Subscription': 'Suscripción Mensual',
  'Annual Commitment': 'Compromiso Anual',
  'Can Be Expensive': 'Puede Ser Costoso',
  'Steep Learning Curve': 'Curva de Aprendizaje Pronunciada',
  'Limited Customization': 'Personalización Limitada',
  'Privacy Concerns': 'Preocupaciones de Privacidad',
  'Data Privacy': 'Privacidad de Datos',
  'Not Fully Accurate': 'No Siempre Es Preciso',
  'Occasional Errors': 'Errores Ocasionales',
  'May Generate': 'Puede Generar',
  'Not Suitable for': 'No Es Adecuado para',
  'Limited to': 'Limitado a',
  'Quality Varies': 'La Calidad Varía',
  'Dependence on': 'Dependencia de',
  'Subject to': 'Sujeto a',
  'Limited Availability': 'Disponibilidad Limitada',
  'Premium Feature': 'Función Premium',
  'Requires Internet': 'Requiere Internet',
  'Internet Required': 'Internet Requerido',
  'Curva de Aprendizaje': 'Curva de Aprendizaje',
  'Limited third party integrations': 'Integraciones de terceros limitadas',
  'Advanced tools can intimidate beginners': 'Las herramientas avanzadas pueden intimidar a los principiantes',
  'Ethical grey zone': 'Zona gris ética',
  'Pricing above budget tools': 'Precios superiores a herramientas económicas',
};

function translatePros(items) {
  if (!Array.isArray(items)) return items;
  return items.map(item => {
    let result = item;
    // Sort by key length descending to handle overlapping patterns
    const sorted = Object.entries(PROS_TRANSLATIONS).sort((a, b) => b[0].length - a[0].length);
    for (const [eng, esp] of sorted) {
      const regex = new RegExp('(^|[:\\s])' + eng.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      result = result.replace(regex, (match, prefix) => {
        return prefix + esp;
      });
    }
    return result;
  });
}

function translateCons(items) {
  if (!Array.isArray(items)) return items;
  return items.map(item => {
    let result = item;
    const sorted = Object.entries(CONS_TRANSLATIONS).sort((a, b) => b[0].length - a[0].length);
    for (const [eng, esp] of sorted) {
      const regex = new RegExp('(^|[:\\s])' + eng.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      result = result.replace(regex, (match, prefix) => {
        return prefix + esp;
      });
    }
    return result;
  });
}

async function main() {
  const { data: tools, error } = await supabase
    .from('tools')
    .select('id,name,pros,cons,pros_es,cons_es')
    .limit(500);

  if (error) { console.error(error); return; }

  let untranslated = [];
  for (const t of tools) {
    const prosSame = JSON.stringify(t.pros) === JSON.stringify(t.pros_es);
    const consSame = JSON.stringify(t.cons) === JSON.stringify(t.cons_es);
    if (prosSame || consSame) {
      untranslated.push({
        id: t.id,
        name: t.name,
        pros: t.pros,
        cons: t.cons,
        needsPros: prosSame,
        needsCons: consSame
      });
    }
  }

  console.log(`Found ${untranslated.length} tools needing translation`);
  
  let updated = 0;
  let updatedPros = 0;
  let updatedCons = 0;

  for (const tool of untranslated) {
    const updates = {};

    if (tool.needsPros && tool.pros) {
      updates.pros_es = translatePros(tool.pros);
      updatedPros++;
    }
    if (tool.needsCons && tool.cons) {
      updates.cons_es = translateCons(tool.cons);
      updatedCons++;
    }

    if (Object.keys(updates).length > 0) {
      const { error: updateError } = await supabase
        .from('tools')
        .update(updates)
        .eq('id', tool.id);
      
      if (updateError) {
        console.error(`Error updating ${tool.name}:`, updateError);
      } else {
        console.log(`✓ ${tool.name} (pros:${tool.needsPros?'✓':'skip'} cons:${tool.needsCons?'✓':'skip'})`);
        updated++;
      }
    }
  }

  console.log(`\n=== SUMMARY ===`);
  console.log(`Total tools: ${updated}`);
  console.log(`Pros translated: ${updatedPros}`);
  console.log(`Cons translated: ${updatedCons}`);
  console.log(`Done!`);
}

main().catch(e => {
  console.error('Fatal:', e);
  process.exit(1);
});
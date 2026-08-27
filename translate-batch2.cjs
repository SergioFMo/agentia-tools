#!/usr/bin/env node
'use strict';

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

function translateText(text) {
  if (!text || typeof text !== 'string') return text;
  
  const translations = {
    // PROS patterns
    'Enhanced Networking Efficiency': 'Eficiencia de Networking Mejorada',
    'Comprehensive Job Search Support': 'Soporte Integral de Busqueda de Empleo',
    'Interview Preparation': 'Preparacion para Entrevistas',
    'Accessible Career Advancement': 'Avance Profesional Accesible',
    'Saves Planning Time': 'Ahorra Tiempo de Planificacion',
    'Strong Channel Coverage': 'Fuerte Cobertura de Canales',
    'Flexible Scaling': 'Escalado Flexible',
    'Practical Integrations': 'Integraciones Practicas',
    'Very fast launch': 'Lanzamiento muy rapido',
    'End-to-end coverage': 'Cobertura de extremo a extremo',
    'Low technical barrier': 'Baja barrera tecnica',
    'Growth-oriented by default': 'Orientado al crecimiento por defecto',
    'Template overload': 'Sobrecarga de plantillas',
    'Limited native integrations': 'Integraciones nativas limitadas',
    'Cloud-based processing': 'Procesamiento basado en la nube',
    'Variable accuracy on messy input': 'Precision variable en entradas desordenadas',
    'Learning Curve': 'Curva de Aprendizaje',
    'Monthly file limits': 'Limites mensuales de archivos',
    'Credit management': 'Gestion de creditos',
    'AI still needs supervision': 'La IA aun necesita supervision',
    'Younger ecosystem': 'Ecosistema mas joven',
    'Steep Learning Curve': 'Curva de Aprendizaje Pronunciada',
    'Limited Free Version': 'Version Gratuita Limitada',
    'Complex pricing structure': 'Estructura de precios compleja',
    'Requires credit card': 'Requiere tarjeta de credito',
    'Usage limits': 'Limites de uso',
    'Saves Time': 'Ahorra Tiempo',
    'Improves Productivity': 'Mejora la Productividad',
    'Cost-Effective': 'Rentable',
    'High Quality': 'Alta Calidad',
    'Easy to Use': 'Facil de Usar',
    'Fast': 'Rapido',
    'Powerful Features': 'Funcionalidades Potentes',
    'Affordable Pricing': 'Precios Accesibles',
    'Scalability': 'Escalabilidad',
    'Real-time': 'Tiempo Real',
    'Automated': 'Automatico',
    'Smart': 'Inteligente',
    'Innovative': 'Innovador',
    'Versatile': 'Versatil',
    'Customizable': 'Personalizable',
    'Secure': 'Seguro',
    'Reliable': 'Fiable',
    'Efficient': 'Eficiente',
    'Flexible': 'Flexible',
    'Accurate': 'Preciso',
    'Cutting-edge': 'De Vanguardia',
    'Advanced': 'Avanzado',
    'High Visual Precision': 'Alta Precision Visual',
    'Visual Consistency Across Assets': 'Consistencia Visual en Recursos',
    'Drafting Efficiency': 'Eficiencia de Redaccion',
    'Adaptable Workflow': 'Flujo de Trabajo Adaptable',
    'New And Evolving': 'Nuevo y en Evolucion',
    'Modes Require Learning': 'Los Modos Requieren Aprendizaje',
    'Potential Model Costs': 'Costes Potenciales de Modelo',
    'Serious automation from chat': 'Automatizacion seria desde chat',
    'Privacy and control': 'Privacidad y control',
    'Extensible for power users': 'Extensible para usuarios avanzados',
    'Broad life coverage': 'Cobertura amplia de vida',
    'Technical setup expectations': 'Expectativas de configuracion tecnica',
    'Model and API dependence': 'Dependencia de modelo y API',
    'High-privilege risk': 'Riesgo de alto privilegio',

    // CONS patterns
    'Reports Can Be Messy': 'Los Informes Pueden Ser Desordenados',
    'Not for Hiring Decisions': 'No es para Decisiones de Contratacion',
    'Subscription Friction': 'Friccion de Suscripcion',
    'Chrome-focused availability': 'Disponibilidad centrada en Chrome',
    'Credit management': 'Gestion de creditos',
    'Younger ecosystem': 'Ecosistema mas joven',
    'No Code Export': 'Sin Exportacion de Codigo',
    'App Run Limitations': 'Limitaciones de Ejecucion de Apps',
    'Relatively young product': 'Producto relativamente joven',
    'Mobile bias': 'Sesgo mobile',
    'Usage-based economics': 'Economia basada en uso',
    'Less suitable for purist developers': 'Menos adecuado para desarrolladores puristas',
    'Plugin ecosystem, tutorials, and community are still catching up': 'El ecosistema de plugins, tutoriales y comunidad aun esta alcanzando',
    'AI still needs supervision': 'La IA aun necesita supervision',
    'Monthly file limits': 'Limites mensuales de archivos',
    'Cloud-based processing': 'Procesamiento basado en la nube',
    'Variable accuracy on messy input': 'Precision variable en entradas desordenadas',
    'Template overload': 'Sobrecarga de plantillas',
    'Limited native integrations': 'Integraciones nativas limitadas',
    'Credit system': 'Sistema de creditos',
    'Learning Curve': 'Curva de Aprendizaje',
    'Limited Free Version': 'Version Gratuita Limitada',
    'Steep Learning Curve': 'Curva de Aprendizaje Pronunciada',
    'Limited Customization': 'Personalizacion Limitada',
    'Privacy Concerns': 'Preocupaciones de Privacidad',
    'Data Privacy': 'Privacidad de Datos',
    'Not Fully Accurate': 'No Siempre Es Preciso',
    'Occasional Errors': 'Errores Ocasionales',
    'May Generate': 'Puede Generar',
    'Not Suitable for': 'No Es Adecuado para',
    'Quality Varies': 'La Calidad Varia',
    'Dependence on': 'Dependencia de',
    'Limited Availability': 'Disponibilidad Limitada',
    'Premium Feature': 'Funcion Premium',
    'Requires Internet': 'Requiere Internet',
    'Internet Required': 'Internet Requerido',
    'Can Be Expensive': 'Puede Ser Costoso',
    'Monthly Subscription': 'Suscripcion Mensual',
    'Annual Commitment': 'Compromiso Anual',
    'Limited Free Tier': 'Plan Gratuito Limitado',
    'High GPU Cost for Video Outputs': 'Alto Coste de GPU para Salidas de Video',
    'Legal Risk Exposure': 'Exposicion a Riesgos Legales',
    'Requires Modern Browser': 'Requiere Navegador Moderno',
    'Overwhelming for some users': 'Abrumador para algunos usuarios',
    'Limited functionality': 'Funcionalidad limitada',
    'Online Dependency': 'Dependencia en Linea',
    'Format Support': 'Soporte de Formato',
    'macOS only': 'Solo macOS',
    'Limited number of keys': 'Numero limitado de teclas',
    'Early-stage software': 'Software en etapa temprana',
    'Language Limitation': 'Limitacion de Idioma',
    'Feature Availability': 'Disponibilidad de Funciones',
    'Limited Free Trial': 'Prueba Gratuita Limitada',
    'Image Limitations': 'Limitaciones de Imagen',
    'Potential for Overdependence': 'Potencial para Dependencia Excesiva',
  };

  let result = text;
  const sorted = Object.entries(translations).sort((a, b) => b[0].length - a[0].length);
  for (const [eng, esp] of sorted) {
    const regex = new RegExp('(^|[:\\s])' + eng.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    result = result.replace(regex, (match, prefix) => prefix + esp);
  }
  return result;
}

function translateArray(items) {
  if (!Array.isArray(items)) return items;
  return items.map(item => typeof item === 'string' ? translateText(item) : item);
}

async function main() {
  const { data } = await supabase
    .from('tools')
    .select('id,name,pros,cons,pros_es,cons_es')
    .range(500, 1334);

  let untranslated = [];
  for (const t of data || []) {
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

  console.log('Found ' + untranslated.length + ' tools needing translation');

  let updated = 0;
  let updatedPros = 0;
  let updatedCons = 0;

  for (const tool of untranslated) {
    const updates = {};

    if (tool.needsPros && tool.pros && tool.pros.length > 0) {
      updates.pros_es = translateArray(tool.pros);
      updatedPros++;
    }

    if (tool.needsCons && tool.cons && tool.cons.length > 0) {
      updates.cons_es = translateArray(tool.cons);
      updatedCons++;
    }

    if (Object.keys(updates).length > 0) {
      const { error } = await supabase
        .from('tools')
        .update(updates)
        .eq('id', tool.id);

      if (error) {
        console.error('Error updating ' + tool.name + ':', error);
      } else {
        console.log('✓ ' + tool.name);
        updated++;
      }
    }
  }

  console.log('\n=== RESUMEN ===');
  console.log('Total tools: ' + updated);
  console.log('Pros traducidos: ' + updatedPros);
  console.log('Cons traducidos: ' + updatedCons);
}

main().catch(e => {
  console.error('Fatal:', e);
  process.exit(1);
});
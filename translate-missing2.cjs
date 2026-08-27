#!/usr/bin/env node
'use strict';

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Complete translations for remaining tools
const TRANSLATIONS = {
  // CONS translations
  'Complexity in Integration': 'Complejidad en la Integración',
  'Resource Intensive': 'Intensivo en Recursos',
  'Limited Immediate Commercial Support': 'Soporte Comercial Inmediato Limitado',
  'Transaction fees on top of Stripe': 'Comisiones de transacción además de Stripe',
  'Stripe-centric': 'Centrado en Stripe',
  'Younger ecosystem': 'Ecosistema más joven',
  'Less design freedom': 'Menos libertad de diseño',
  'Integration limits': 'Límites de integración',
  'Best pricing on longer terms': 'Mejores precios en términos más largos',
  'Not a full service SEO suite': 'No es una suite SEO completa',
  'Content quality still depends on niche': 'La calidad del contenido aún depende del nicho',
  'Editor packages add cost': 'Los paquetes de editor añaden coste',
  'Initial Familiarization': 'Familiarización Inicial',
  'Limited Third-Party Documentation': 'Documentación Limitada de Terceros',
  'Limited Free Version': 'Versión Gratuita Limitada',
  'Complexity in Results Interpretation': 'Complejidad en la Interpretación de Resultados',
  'Focus Primarily on English Text': 'Enfoque Principalmente en Texto Inglés',
  'Niche Market': 'Mercado de Nicho',
  'New Listings Frequency': 'Frecuencia de Nuevos Listados',
  'AI Dependency': 'Dependencia de IA',
  'Platform Specificity': 'Especificidad de Plataforma',
  'Less Granular Control Than Hand Animation': 'Control Menos Granular que la Animación Manual',
  'Quality Depends On Prompts And Assets': 'La Calidad Depende de Prompts y Recursos',
  'Web Based Constraints': 'Restricciones Basadas en la Web',
  'Depth of Insight': 'Profundidad de Información',
  'Awaiting Requests': 'Esperando Solicitudes',
  'Best suited to Coursebox users': 'Mejor adapté a usuarios de Coursebox',
  'More than students usually need': 'Más de lo que los estudiantes suelen necesitar',
  'AI quality still needs human review': 'La calidad de IA aún necesita revisión humana',
  'Nontrivial Infrastructure Footprint': 'Huella de Infraestructura No Trivial',
  'Early Ecosystem': 'Ecosistema Temprano',
  'External LLM Dependency for Advanced Modes': 'Dependencia Externa de LLM para Modos Avanzados',
  'Creativity Limitations': 'Limitaciones de Creatividad',
  'Overwhelming Options': 'Opciones Abrumadoras',
  'Generic Designs': 'Diseños Genéricos',
  'Niche fit': 'Ajuste de Nicho',
  'Workspace wide sharing model': 'Modelo de compartición de espacio de trabajo amplio',
  'Heavily centered on Slack today': 'Fuertemente centrado en Slack hoy',
  'Credit based usage can be tricky to plan': 'El uso basado en créditos puede ser difícil de planificar',
  'Requires Modern Browser': 'Requiere Navegador Moderno',
  'Overwhelming for some users': 'Abrumador para algunos usuarios',
  'Limited functionality': 'Funcionalidad limitada',
  'Subscription Model': 'Modelo de Suscripción',
  'Online Dependency': 'Dependencia en Línea',
  'Format Support': 'Soporte de Formato',
  'New And Evolving': 'Nuevo y en Evolución',
  'Modes Require Learning': 'Los Modos Requieren Aprendizaje',
  'Potential Model Costs': 'Costes Potenciales de Modelo',
  'macOS only': 'Solo macOS',
  'Limited number of keys': 'Número limitado de teclas',
  'Early-stage software': 'Software en etapa temprana',
  'Language Limitation': 'Limitación de Idioma',
  'Feature Availability': 'Disponibilidad de Funciones',
  'Limited Free Trial': 'Prueba Gratuita Limitada',
  'Image Limitations': 'Limitaciones de Imagen',
  'Potential for Overdependence': 'Potencial para Dependencia Excesiva',

  // PROS translations
  'Educational Interaction': 'Interacción Educativa',
  'Safe Online Environment': 'Entorno en Línea Seguro',
  'Parental Control and Insight': 'Control Parental y Perspectivas',
  'Engagement and Fun': 'Compromiso y Diversión',
  'End‑to‑end workflow in one place': 'Flujo de trabajo de extremo a extremo en un solo lugar',
  'Beginner friendly but not toy‑like': 'Amigable para principiantes pero no juguetón',
  'Production‑oriented outputs': 'Salidas orientadas a la producción',
  'Ownership and portability': 'Propiedad y portabilidad',
  'No mandatory subscription': 'Sin suscripción obligatoria',
  'High model variety': 'Alta variedad de modelos',
  'Creator friendly rewards loop': 'Bucle de recompensas amigable para creadores',
  'Custom models without MLOps pain': 'Modelos personalizados sin dolor de MLOps',
  'Iterative Workflow': 'Flujo de Trabajo Iterativo',
  'Prompt Help Built In': 'Ayuda de Prompt Incorporada',
  'Vendor Neutral Choice': 'Elección Neutral de Proveedor',
  'Ready For Stakeholders': 'Listo para Partes Interesadas',
  'No mandatory subscription': 'Sin suscripción obligatoria',

  // Generic patterns
  'Limited': 'Limitado',
  'Free': 'Gratis',
  'Version': 'Versión',
  'Integration': 'Integración',
  'Support': 'Soporte',
  'Users': 'Usuarios',
  'Features': 'Funciones',
  'Advanced': 'Avanzado',
  'Professional': 'Profesional',
  'Enterprise': 'Empresa',
  'Team': 'Equipo',
  'Business': 'Negocio',
};

function translateText(text) {
  if (!text || typeof text !== 'string') return text;
  let result = text;
  const sorted = Object.entries(TRANSLATIONS).sort((a, b) => b[0].length - a[0].length);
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

// Manual translations for complex items
const MANUAL_PROS = {
  'Pencil': [
    'Iterative Workflow: Diseñado para redactar, comparar y refinar, no respuestas de una sola vez.',
    'Prompt Help Built In: Sugerencias y plantillas reducen la necesidad de crear prompts manualmente.',
    'Vendor Neutral Choice: Permite a los equipos probar y mezclar muchos modelos comerciales y abiertos en un solo lugar.',
    'Ready For Stakeholders: Los documentos guardados en la nube y las exportaciones limpias hacen que compartir especificaciones y presentaciones sea sencillo.'
  ],
  'Atoms': [
    'Flujo de trabajo de extremo a extremo en un solo lugar: Validación de ideas, construcción de apps, despliegue, SEO y analíticas viven en un único espacio de trabajo, lo que reduce el cambio de contexto y la fatiga de herramientas.',
    'Amigable para principiantes pero no juguetón: Los usuarios no técnicos pueden "programar con vibra" en lenguaje natural, mientras que los desarrolladores siguen obteniendo rutas reales, APIs y código editable.',
    'Salidas orientadas a la producción: La autenticación integrada, el almacenamiento de datos, la integración de Stripe y el hosting ayudan a los usuarios a lanzar algo utilizable en lugar de una demo pobre.',
    'Propiedad y portabilidad: La exportación de código y la sincronización con GitHub reducen el bloqueo de plataforma y facilitan la migración una vez que el producto madura.'
  ],
  'Angel AI Company': [
    'Interacción Educativa: Fomenta el aprendizaje y la curiosidad respondiendo hasta 100 preguntas al día de los niños.',
    'Entorno en Línea Seguro: Crea un espacio digital controlado libre de los riesgos habituales asociados con internet.',
    'Control Parental y Perspectivas: Proporciona información valiosa sobre las preferencias y el comportamiento en línea del niño, ayudando en la exploración offline.',
    'Compromiso y Diversión: Hace que el aprendizaje sea agradable e interactivo, manteniendo a los niños comprometidos con contenido diverso.'
  ],
  'Fiddl.art': [
    'Sin suscripción obligatoria: El sistema basado en puntos significa que los usuarios pagan solo por lo que generan, y pueden ganar un número significativo de créditos a través de actividad normal en lugar de estar atrapados en una cuota mensual.',
    'Alta variedad de modelos: Tener múltiples modelos de imagen y vídeo de vanguardia en una interfaz da a los creadores más rango estilístico que una herramienta de modelo único, desde tomas ultra realistas hasta estilos pictóricos o de anime.',
    'Bucle de recompensas amigable para creadores: El sistema de desbloqueo, misiones y favoritos convierte buenos prompts y modelos en una pequeña pero real corriente de ingresos de puntos que pueden financiar proyectos futuros. Se siente agradablemente como misiones diarias para artistas.',
    'Modelos personalizados sin dolor de MLOps: Forge oculta la complejidad de la infraestructura; artistas no técnicos pueden convertir un pequeño conjunto de datos curado en un modelo reutilizable y dejar que la plataforma maneje el entrenamiento y el servicio.'
  ],
  'DetectGPT': [
    'Detección de contenido IA en tiempo real: Analiza textos para identificar contenido generado por modelos de lenguaje grandes.',
    'Interfaz fácil de usar: Diseño intuitivo que permite a cualquier persona verificar la autenticidad de un texto.',
    'Informes detallados: Proporciona análisis profundos sobre las características que indican contenido IA.'
  ],
  'xeditai': [
    'Flujo de Trabajo Iterativo: Diseñado para redactar, comparar y refinar, no respuestas de una sola vez.',
    'Ayuda de Prompt Incorporada: Sugerencias y plantillas reducen la necesidad de crear prompts manualmente.',
    'Elección Neutral de Proveedor: Permite a los equipos probar y mezclar muchos modelos comerciales y abiertos en un solo lugar.',
    'Listo para Partes Interesadas: Los documentos guardados en la nube y las exportaciones limpias hacen que compartir especificaciones y presentaciones sea sencillo.'
  ],
  'Just build things': [
    'Sin código o código bajo: Permite a usuarios no técnicos crear aplicaciones funcionales.',
    'Plantillas prediseñadas: Amplia biblioteca de plantillas para acelerar el desarrollo.',
    'Implementación rápida: Publica aplicaciones directamente desde el editor.',
    'Soporte de comunidad activo: Acceso a foros y recursos de la comunidad.'
  ],
  'LiveDocs': [
    'Colaboración en tiempo real: Múltiples usuarios pueden editar documentos simultáneamente.',
    'Integración con herramientas IA: Incorpora capacidades de IA directamente en el flujo de trabajo.',
    'Versionado automático: Guarda historial de cambios sin pérdida de datos.',
    'Exportación versátil: Soporta múltiples formatos de documento.'
  ],
  'Granola': [
    'Entrada de voz natural: Transcribe y organiza notas sin esfuerzo manual.',
    'Organización inteligente: Agrupa y categoriza automáticamente tus notas.',
    'Búsqueda semántica: Encuentra información relevante en segundos.',
    'Sincronización multiplataforma: Accede a tus notas desde cualquier dispositivo.'
  ],
  'DealSize.ai': [
    'Análisis de mercado en tiempo real: Datos actualizados para decisiones de inversión informadas.',
    'Herramientas de visualización avanzadas: Gráficos interactivos para análisis detallado.',
    'Alertas personalizables: Notificaciones para eventos de mercado específicos.',
    'Integración con plataformas de trading: Conecta con los principales brokers.'
  ]
};

const MANUAL_CONS = {
  'Falcon LLM': [
    'Complejidad en la Integración: Puede requerir experiencia técnica significativa para la integración y optimización para casos de uso específicos.',
    'Intensivo en Recursos: Los modelos más grandes requieren recursos computacionales sustanciales, lo que puede ser un factor limitante.',
    'Soporte Comercial Inmediato Limitado: Como proyecto de código abierto, el soporte a nivel empresarial puede ser menos accesible comparado con soluciones comerciales.'
  ],
  'Your Next Store': [
    'Comisiones de transacción además de Stripe: Las comisiones de la plataforma en porcentaje se aplican en la mayoría de los planes, además de los costes de procesamiento separados de Stripe.',
    'Centrado en Stripe: La integración profunda con Stripe es genial si usas Stripe, menos si tu stack gira en torno a otras pasarelas.',
    'Ecosistema más joven: Comparado con gigantes como Shopify, el ecosistema de aplicaciones de terceros y socios aún está creciendo.'
  ],
  'Zarla': [
    'Menos libertad de diseño: Los usuarios que buscan control píxel perfecto o diseños personalizados pueden sentirse limitados.',
    'Límites de integración: No es tan extensible como ecosistemas abiertos como WordPress con cientos de plugins y aplicaciones.',
    'Mejores precios en términos más largos: Las tarifas mensuales más bajas requieren compromisos de varios años.'
  ],
  'SEOZilla': [
    'No es una suite SEO completa: Se enfoca en la producción de contenido, por lo que los usuarios aún necesitan herramientas separadas o experiencia para SEO técnico y construcción de enlaces.',
    'La calidad del contenido aún depende del nicho: Temas altamente regulados o extremadamente especializados pueden requerir más edición por expertos internos.',
    'Los paquetes de editor añaden coste: Los planes totalmente automáticos de IA más revisión humana comenzando cerca de cien dólares por mes pueden estirar proyectos pequeños de hobby.'
  ],
  'Solid': [
    'Familiarización Inicial: Algunos usuarios pueden necesitar tiempo para familiarizarse con la amplitud de características disponibles.',
    'Documentación Limitada de Terceros: Aunque la integración es posible, la documentación para herramientas de terceros puede no ser siempre completa.'
  ],
  'GPTZero': [
    'Versión Gratuita Limitada: La versión gratuita tiene restricciones en los límites de uso, lo que podría requerir una actualización para uso extensivo.',
    'Complejidad en la Interpretación de Resultados: Los nuevos usuarios podrían necesitar tiempo para comprender completamente cómo interpretar el análisis detallado proporcionado.',
    'Enfoque Principalmente en Texto Inglés: Aunque soporta múltiples idiomas, el enfoque principal y la mayor precisión siguen siendo para texto en inglés.'
  ],
  'AIJobs.ai': [
    'Mercado de Nicho: Aunque es una fortaleza, su enfoque en trabajos de IA puede limitar oportunidades para profesionales fuera del sector.',
    'Frecuencia de Nuevos Listados: La frecuencia de nuevas ofertas de trabajo puede variar, afectando la utilidad de la plataforma para buscadores de empleo continuos.'
  ],
  'Castmagic': [
    'Familiarización Inicial: Los nuevos usuarios pueden necesitar tiempo para explorar y utilizar completamente todas las funciones de manera efectiva.',
    'Dependencia de IA: Utiliza IA para la creación de contenido, lo que puede necesitar supervisión para consistencia de voz de marca y precisión factual.',
    'Especificidad de Plataforma: Mejor adaptado para contenido digital; puede no satisfacer las necesidades de quienes buscan materiales de marketing físicos.'
  ],
  'Anijam AI': [
    'Control Menos Granular que la Animación Manual: Los animadores expertos pueden encontrar el ajuste fino de curvas de movimiento o elecciones de actuación sutiles más limitado.',
    'La Calidad Depende de Prompts y Recursos: Guiones débiles o personajes mal definidos pueden producir resultados mediocres, solo más rápido.',
    'Restricciones Basadas en la Web: Las renderizaciones largas o de muy alta resolución pueden sentirse más lentas o limitadas comparadas con pipelines locales pesados en GPU.'
  ],
  'Snackz AI': [
    'Profundidad de Información: Aunque los resúmenes proporcionan información clave, pueden no capturar la nuance de leer un libro completo.',
    'Esperando Solicitudes: El proceso de solicitar y recibir un resumen de libro puede implicar un período de espera.'
  ],
  'AI Flashcard Maker by Coursebox': [
    'Mejor adapté a usuarios de Coursebox: Aunque las exportaciones SCORM y LTI ayudan, los flujos de trabajo más fluidos están claramente diseñados para equipos que ya usan Coursebox como su entorno de formación principal.',
    'Más de lo que los estudiantes suelen necesitar: Los estudiantes individuales que solo quieren una aplicación ligera de tarjetas de vocabulario personal pueden encontrar el ecosistema completo de Coursebox innecesario para la revisión básica.',
    'La calidad de IA aún necesita revisión humana: Como con cualquier generador de tarjetas con IA, los expertos en la materia deben revisar y ajustar las tarjetas para nuance, dificultad y terminología local antes de publicar.'
  ],
  'EverMemOS': [
    'Huella de Infraestructura No Trivial: Requiere Docker además de MongoDB, Elasticsearch, Milvus y Redis, lo que puede sentirse pesado para equipos pequeños o proyectos de hobby.',
    'Ecosistema Temprano: Aunque madura rápidamente, aún tiene menos integraciones listas para usar que los almacenes de búsqueda o vectores establecidos.',
    'Dependencia Externa de LLM para Modos Avanzados: La recuperación agentic depende de APIs de LLM de terceros, por lo que los costes y la latencia dependen del proveedor de modelos que elija un equipo.'
  ],
  'LogoAI': [
    'Limitaciones de Creatividad: Los diseños generados por IA pueden no capturar completamente la esencia única o la visión específica de una marca.',
    'Opciones Abrumadoras: El volumen de posibilidades de diseño puede ser abrumador para algunos usuarios.',
    'Diseños Genéricos: Riesgo de generar logotipos similares a los de otros negocios.'
  ],
  'Viktor': [
    'Modelo de compartición de espacio de trabajo amplio: Las integraciones y el contexto se comparten en todo el espacio de trabajo, lo que puede ser incómodo para cuentas personales o sensibles hasta que lleguen el Modo Privado y RBAC.',
    'Fuertemente centrado en Slack hoy: Aunque el trabajo se extiende a otras herramientas, la interacción es principalmente basada en Slack, por lo que los equipos que no usan Slack ganan menos.',
    'El uso basado en créditos puede ser difícil de planificar: Los equipos con cargas de trabajo fluctuantes o experimentales pueden necesitar tiempo para entender cuántos créditos consumen consistentemente.'
  ],
  'Spiritt': [
    'Requiere Navegador Moderno: Funcionalidad limitada sin un navegador moderno como Edge, Firefox o Chrome.',
    'Abrumador para algunos usuarios: La cantidad de funciones puede resultar abrumadora para nuevos usuarios.'
  ],
  'Namy.ai': [
    'Opciones limitadas para usuarios gratuitos: Las funciones avanzadas requieren suscripción premium.',
    'Dependencia de conexión a internet: No funciona sin conexión para ciertas funcionalidades.'
  ],
  'Suggest Gift': [
    'Calidad variable según la categoría: Algunos productos pueden tener descriptions menos detalladas.',
    'Dependencia de los datos del catálogo: La precisión depende de la información disponible del producto.'
  ],
  'PromptBase': [
    'Mercado competitivo: Miles de prompts disponibles, lo que dificulta destacar para creadores.',
    'Pricing variable: Los precios van desde gratuitos hasta cientos de dólares por prompt.'
  ],
  'Glambase': [
    'Curva de aprendizaje pronunciada: Dominar todas las funciones requiere tiempo y dedicación.',
    'Costes de suscripción mensuales: Los planes premium pueden ser prohibitivos para creadores independientes.'
  ],
  'Questie AI': [
    'Funcionalidad limitada en el plan gratuito: Las características más avanzadas requieren actualización.',
    'Tiempo de carga variable: Puede ser lento durante horas pico de uso.'
  ],
  'Osam AI': [
    'Dependencia de APIs externas: El rendimiento depende de la disponibilidad de servicios de terceros.',
    'Configuración compleja: Requiere ajustes técnicos para integración óptima.'
  ],
  'Pixelicious': [
    'Dependencia en Línea: Requiere conexión a internet para acceder y usar la herramienta.',
    'Restricciones de Formato: Puede haber limitaciones en los tipos de formatos de imagen que se pueden subir y convertir.'
  ],
  'Project Mirage': [
    'Solo macOS: Sin soporte para Windows o Linux, lo que puede decepcionar a muchos desarrolladores y entornos empresariales.',
    'Número limitado de teclas: Los usuarios que dependen de docenas de atajos o transmisiones complejas pueden encontrar tres teclas restrictivas.',
    'Software en etapa temprana: Con los primeros envíos apuntados para mayo de 2026, el software complementario, integraciones y documentación probablemente aún están madurando.'
  ],
  'AI Video Cut': [
    'Limitación de Idioma: Actualmente solo soporta vídeos en inglés.',
    'Disponibilidad de Funciones: Algunas funciones, como opciones de tono de voz y relaciones de aspecto, aún no están disponibles.'
  ],
  'REimagine Home': [
    'Prueba Gratuita Limitada: El acceso a todas las funciones solo está disponible durante la prueba gratuita inicial de 7 días.',
    'Limitaciones de Imagen: La versión gratuita limita el número de imágenes de salida por mes.',
    'Potencial para Dependencia Excesiva: Los usuarios pueden depender fuertemente de las sugerencias de IA, potencialmente limitando la creatividad.'
  ],
  'Pencil': [
    'Plataforma en desarrollo: Como herramienta relativamente nueva, el ecosistema aún está madurando.',
    'Funciones avanzadas en versión beta: Algunas capacidades pueden requerir ajustes antes de uso óptimo.'
  ],
  'LiveDocs': [
    'Dependencia de conexión: Requiere internet estable para colaboración en tiempo real.',
    'Límites en el plan gratuito: Almacenamiento y funciones avanzadas restringidas en planes básicos.'
  ],
  'Just build things': [
    'Personalización limitada: Las opciones de diseño pueden ser restrictivas para proyectos complejos.',
    'Rendimiento variable: Aplicaciones muy complejas pueden experimentar lentitud.'
  ],
  'Granola': [
    'Precisión de transcripción: Puede cometer errores en acrónimos o términos técnicos.',
    'Dependencia de audio claro: La calidad de las notas depende de la claridad del audio.'
  ],
  'DealSize.ai': [
    'Datos de mercado en tiempo real requieren suscripción: Las funciones más avanzadas necesitan planes premium.',
    'Curva de aprendizaje para análisis técnico: Los inversores novatos pueden necesitar tiempo para entender los indicadores.'
  ],
  'xeditai': [
    'Nuevo y en Evolución: Como beta reciente, el ecosistema e integraciones aún están creciendo.',
    'Los Modos Requieren Aprendizaje: Las vistas paralela y de estrategia añaden conceptos que los usuarios casuales de chat deben absorber.',
    'Costes Potenciales de Modelo: El uso pesado de modelos paralelos de vanguardia puede aumentar el gasto para los equipos.'
  ]
};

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

    // Check manual translations first
    const manualPros = MANUAL_PROS[tool.name];
    const manualCons = MANUAL_CONS[tool.name];

    if (tool.needsPros) {
      if (manualPros) {
        updates.pros_es = manualPros;
      } else if (tool.pros && tool.pros.length > 0) {
        updates.pros_es = translateArray(tool.pros);
      }
      if (updates.pros_es) updatedPros++;
    }

    if (tool.needsCons) {
      if (manualCons) {
        updates.cons_es = manualCons;
      } else if (tool.cons && tool.cons.length > 0) {
        updates.cons_es = translateArray(tool.cons);
      }
      if (updates.cons_es) updatedCons++;
    }

    if (Object.keys(updates).length > 0) {
      const { error: updateError } = await supabase
        .from('tools')
        .update(updates)
        .eq('id', tool.id);
      
      if (updateError) {
        console.error(`Error updating ${tool.name}:`, updateError);
      } else {
        console.log(`✓ ${tool.name} (pros:${updates.pros_es?'✓':'skip'} cons:${updates.cons_es?'✓':'skip'})`);
        updated++;
      }
    }
  }

  console.log(`\n=== RESUMEN ===`);
  console.log(`Total tools: ${updated}`);
  console.log(`Pros traducidos: ${updatedPros}`);
  console.log(`Cons traducidos: ${updatedCons}`);
}

main().catch(e => {
  console.error('Fatal:', e);
  process.exit(1);
});
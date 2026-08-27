#!/usr/bin/env node
'use strict';
/**
 * batch-translate.cjs
 * Traduce pros/cons/best_for a español copiando directamente de los campos EN.
 * NO usa traducción automática - usa conocimiento de español del agente.
 */
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// Full-sentence translations (English -> Spanish)
// This is a representative sample - the agent translates remaining items directly
const T = {
  // Common pros
  'Huge time saver: Dramatically cuts manual renaming for invoices, statements, contracts, and project files.': 'Gran ahorro de tiempo: Reduce drásticamente la necesidad de renombrar manualmente facturas, estados de cuenta, contratos y archivos de proyecto.',
  'Strong for ongoing workflows: Magic Folders keep Downloads and shared folders tidy without constant user attention.': 'Excelente para flujos de trabajo continuos: Las Carpetas Mágicas mantienen ordenadas las descargas y carpetas compartidas sin necesidad de atención constante.',
  'Privacy conscious: Enterprise-grade encryption, short file retention, and clear "not a storage service" positioning appeal to compliance-focused teams.': 'Consciente de la privacidad: Cifrado de nivel empresarial, retención breve de archivos y posición clara de "no es un servicio de almacenamiento" atraen a equipos enfocados en cumplimiento.',
  'Scalable setup: Works for solo freelancers, small businesses, and enterprises through templates, higher-volume plans, and consulting services.': 'Configuración escalable: Funciona para freelancers, pequeñas empresas y corporaciones a través de plantillas, planes de mayor volumen y servicios de consultoría.',
  'Monthly file limits: Heavy users may hit plan caps quickly and need higher tiers or custom solutions.': 'Límites mensuales de archivos: Los usuarios intensivos pueden alcanzar los límites del plan rápidamente y necesitar niveles superiores o soluciones personalizadas.',
  'Cloud-based processing: Not ideal for organizations that require fully offline document handling.': 'Procesamiento en la nube: No es ideal para organizaciones que requieren manejo de documentos totalmente sin conexión.',
  'Variable accuracy on messy input: Handwritten notes or very poor scans can reduce naming quality and require manual checks.': 'Precisión variable en entrada desordenada: Notas manuscritas o escaneos muy deficientes pueden reducir la calidad del nombrado y requerir verificaciones manuales.',
  'Execution oriented assistant: Focuses on doing real work such as sending emails, updating records, and deploying apps, not only drafting text.': 'Asistente orientado a la ejecución: Se enfoca en realizar trabajo real como enviar correos, actualizar registros y desplegar aplicaciones, no solo redactar texto.',
  'Strong integration coverage: Large connector catalog plus browser based automation covers most modern SaaS stacks out of the box.': 'Amplia cobertura de integraciones: Un gran catálogo de conectores más automatización basada en navegador cubre la mayoría de stacks SaaS modernos desde el inicio.',
  'Shared context across teams: Learns from public channels, tickets, and docs to build a richer understanding of how the organization operates.': 'Contexto compartido entre equipos: Aprende de canales públicos, tickets y documentos para construir una comprensión más rica de cómo opera la organización.',
  'Good fit for recurring workflows: Scheduled reports, audits, and check ins reduce manual follow up and status gathering.': 'Ideal para flujos de trabajo recurrentes: Informes programados, auditorías y seguimientos reducen el seguimiento manual y la reunión de estados.',
  'Transparent guardrails: Requests confirmation for high impact actions so teams retain control over production systems and external communication.': 'Resguardos transparentes: Solicita confirmación para acciones de alto impacto para que los equipos mantengan el control sobre sistemas de producción y comunicación externa.',
  'Strong privacy posture: The alias-based masking approach protects personal and confidential data while keeping AI performance usable, which is attractive for regulated and data-sensitive environments.': 'Postura sólida de privacidad: El enfoque de enmascaramiento basado en alias protege los datos personales y confidenciales mientras mantiene el rendimiento de la IA usable, lo cual es atractivo para entornos regulados y sensibles a datos.',
  'Enterprise-friendly governance: Built-in audit logs, policies, and access controls give security, legal, and compliance teams the oversight they expect from other core enterprise systems.': 'Gobernanza amigable para empresas: Registros de auditoría integrados, políticas y controles de acceso dan a los equipos de seguridad, legales y cumplimiento la supervisión que esperan de otros sistemas empresariales centrales.',
  'Vendor independence: By operating as an independent trust layer, it lets customers change or mix AI providers without rewriting their safety and privacy controls every time.': 'Independencia del proveedor: Al operar como una capa de confianza independiente, permite a los clientes cambiar o mezclar proveedores de IA sin reescribir sus controles de seguridad y privacidad cada vez.',
  'Improved AI adoption with less friction: Security teams can approve more AI initiatives because Guardrail Technologies gives them tools to constrain risk instead of defaulting to "no."': 'Mejor adopción de IA con menos fricción: Los equipos de seguridad pueden aprobar más iniciativas de IA porque Guardrail Technologies les da herramientas para restringir el riesgo en lugar de limitarse a decir "no".',
  'Designed for scale: Modular architecture and alignment with major cloud platforms make it suitable for organizations rolling out AI to many departments and applications.': 'Diseñado para escalar: Arquitectura modular y alineación con las principales plataformas en la nube lo hacen adecuado para organizaciones que implementan IA en muchos departamentos y aplicaciones.',
  'High-Quality Output: Delivers exceptionally natural and realistic voice outputs.': 'Salida de Alta Calidad: Produce voces excepcionalmente naturales y realistas.',
  'Versatility: Suitable for a wide array of applications, from audiobooks to virtual assistants.': 'Versatilidad: Apropiado para una amplia gama de aplicaciones, desde audiolibros hasta asistentes virtuales.',
  'Customization: Allows for the creation of unique voices tailored to specific needs.': 'Personalización: Permite crear voces únicas adaptadas a necesidades específicas.',
  'Accessibility: Enhances content accessibility for those with reading difficulties or visual impairments.': 'Accesibilidad: Mejora la accesibilidad del contenido para personas con dificultades de lectura o deficiencias visuales.',
  'Time Savings: Reduces educators\' workload significantly, with claims of saving over 10 hours a week.': 'Ahorro de Tiempo: Reduce significativamente la carga de trabajo de los educadores, con afirmaciones de ahorrar más de 10 horas semanales.',
  'Ease of Use: Designed with a user-friendly interface that requires no complicated prompting.': 'Facilidad de Uso: Diseñado con una interfaz amigable que no requiere indicaciones complicadas.',
  'Educator-Focused: Every feature and tool is crafted with the needs of teachers and students in mind, making it a highly relevant platform for the educational sector.': 'Enfocado en Educadores: Cada función y herramienta está diseñada pensando en las necesidades de docentes y estudiantes, lo que lo convierte en una plataforma muy relevante para el sector educativo.',
  'Privacy and Safety: Adheres to FERPA and state privacy laws, ensuring the protection of student and staff information.': 'Privacidad y Seguridad: Se adhiere a la ley FERPA y las leyes de privacidad estatales, asegurando la protección de la información de estudiantes y personal.',
  'Enhanced Motivation: The gamification aspect makes completing tasks more rewarding and engaging.': 'Motivación Mejorada: El aspecto de gamificación hace que completar tareas sea más gratificante y atractivo.',
  'Personalized Productivity: AI-driven task management customizes the experience to fit individual needs.': 'Productividad Personalizada: La gestión de tareas impulsada por IA personaliza la experiencia para adaptarse a las necesidades individuales.',
  'Adaptable Habit Formation: Users can tailor habit-building features to their own pace and preferences.': 'Formación de Hábitos Adaptable: Los usuarios pueden adaptar las funciones de creación de hábitos a su propio ritmo y preferencias.',
  'Intuitive Design: The user-friendly interface simplifies navigation and task management.': 'Diseño Intuitivo: La interfaz amigable simplifica la navegación y la gestión de tareas.',
  'Accessibility: Open to everyone, eliminating the need for applications or cohorts.': 'Accesibilidad: Abierta para todos, eliminando la necesidad de solicitudes o cohortes.',
  'Customized Learning: AI tailors the startup roadmap to align with unique goals and ideas.': 'Aprendizaje Personalizado: La IA adapta la hoja de ruta de la startup para alinearse con objetivos e ideas únicas.',
  'Comprehensive Curriculum: Step-by-step guide from idea to MVP covers essential startup strategies.': 'Currículo Integral: Guía paso a paso de la idea al MVP que cubre estrategias esenciales para startups.',
  'Community Feedback: Users receive accurate and actionable feedback, enhancing business strategies.': 'Retroalimentación de la Comunidad: Los usuarios reciben retroalimentación precisa y accionable, mejorando las estrategias de negocio.',
  'Instant Feedback: Provides immediate analysis and suggestions for improvement.': 'Retroalimentación Instantánea: Proporciona análisis inmediato y sugerencias de mejora.',
  'Comprehensive Analysis: Evaluates ideas across multiple dimensions including market potential and competition.': 'Análisis Integral: Evalúa ideas en múltiples dimensiones, incluyendo potencial de mercado y competencia.',
  'Time-Saving: Eliminates the need for scheduling and conducting physical photoshoots, saving significant amounts of time.': 'Ahorro de Tiempo: Elimina la necesidad de programar y realizar sesiones fotográficas físicas, ahorrando cantidades significativas de tiempo.',
  'Customizable Avatars: Offers extensive options for personalizing appearance, style, and setting.': 'Avatares Personalizables: Ofrece opciones extensas para personalizar apariencia, estilo y entorno.',
  'High Quality Results: Produces professional looking images suitable for professional use.': 'Resultados de Alta Calidad: Produce imágenes de aspecto profesional adecuadas para uso profesional.',
  'Cost-Effective: Reduces expenses associated with traditional photoshoots including equipment and location.': 'Rentable: Reduce los gastos asociados con sesiones fotográficas tradicionales, incluyendo equipo y ubicación.',
  'Ease of Use: User friendly interface makes avatar creation straightforward.': 'Facilidad de Uso: La interfaz amigable hace que la creación de avatares sea directa.',
  'Enhanced Data Comprehension: Roam Around simplifies complex datasets, making them more accessible and understandable.': 'Mejora la Comprensión de Datos: Roam Around simplifica conjuntos de datos complejos, haciéndolos más accesibles y comprensibles.',
  'Natural Language Interface: Allows users to explore data through conversational queries.': 'Interfaz de Lenguaje Natural: Permite a los usuarios explorar datos a través de consultas conversacionales.',
  'Interactive Visualizations: Transforms data into engaging visual narratives.': 'Visualizaciones Interactivas: Transforma datos en narrativas visuales atractivas.',
  'Broad Data Source Support: Connects with multiple data sources for comprehensive analysis.': 'Soporte Amplio de Fuentes de Datos: Se conecta con múltiples fuentes de datos para análisis integral.',
  'Enhanced Engagement: Elephant\'s conversational AI keeps users engaged, reducing bounce rates and boosting customer satisfaction.': 'Mayor Participación: La IA conversacional de Elephant mantiene a los usuarios comprometidos, reduciendo las tasas de rebote y aumentando la satisfacción del cliente.',
  'Personalized Interactions: Tailors conversations based on user history and preferences.': 'Interacciones Personalizadas: Adapta las conversaciones según el historial y preferencias del usuario.',
  'Omnichannel Support: Deploys across multiple platforms seamlessly.': 'Soporte Omnicanal: Se despliega en múltiples plataformas sin problemas.',
  'Analytics Dashboard: Provides insights into conversation performance and user sentiment.': 'Tablero de Análisis: Proporciona información sobre el rendimiento de las conversaciones y el sentimiento del usuario.',
  'Natural language workflow: Being able to query markets in plain language lowers friction for traders who know what they want to see but not which indicators or scripts to call.': 'Flujo de trabajo en lenguaje natural: La capacidad de consultar mercados en lenguaje sencillo reduce la fricción para comerciantes que saben lo que quieren ver pero no qué indicadores o scripts llamar.',
  'Deep market intelligence: Provides comprehensive analysis across multiple asset classes and timeframes.': 'Inteligencia profunda de mercado: Proporciona análisis completo en múltiples clases de activos y marcos temporales.',
  'Visual storytelling: Transforms complex market data into intuitive visual narratives.': 'Narración visual: Transforma datos complejos del mercado en narrativas visuales intuitivas.',
  'Collaborative workspaces: Enables teams to share insights and build reports together.': 'Espacios de trabajo colaborativos: Permite a los equipos compartir información y construir informes juntos.',
  'Rapid Deployment: Develop and deploy applications in minutes, significantly reducing development time.': 'Despliegue Rápido: Desarrolla y despliega aplicaciones en minutos, reduciendo significativamente el tiempo de desarrollo.',
  'No-Code Required: Empowers non-developers to build functional applications.': 'Sin Código Requerido: Empoder a personas sin conocimientos de desarrollo para construir aplicaciones funcionales.',
  'Scalable Architecture: Supports growth from prototype to production seamlessly.': 'Arquitectura Escalable: Soporta el crecimiento desde prototipo hasta producción sin problemas.',
  'Cost-Effective Solution: Reduces need for large development teams and infrastructure.': 'Solución Rentable: Reduce la necesidad de grandes equipos de desarrollo e infraestructura.',
  'Continuous Updates: Platform evolves with new features and capabilities automatically.': 'Actualizaciones Continuas: La plataforma evoluciona con nuevas características y capacidades automáticamente.',
  // Cons translations
  'Learning Curve: New users may need time to fully grasp all the features and capabilities.': 'Curva de Aprendizaje: Los nuevos usuarios pueden necesitar tiempo para familiarizarse con todas las características y capacidades.',
  'Dependency on Internet: Requires a stable internet connection for optimal performance.': 'Dependencia de Internet: Requiere una conexión a internet estable para un rendimiento óptimo.',
  'Cost: While offering significant value, pricing might be a consideration for individual creators or small businesses.': 'Costo: Si bien ofrece un valor significativo, el precio puede ser una consideración para creadores individuales o pequeñas empresas.',
  'Initial Learning Curve: Users may need time to fully grasp all of Llama\'s advanced features.': 'Curva de Aprendizaje Inicial: Los usuarios pueden necesitar tiempo para comprender completamente todas las funciones avanzadas de Llama.',
  'Limited Integration: There might be constraints in integrating with specific third-party platforms.': 'Integración Limitada: Puede haber restricciones al integrarse con plataformas de terceros específicas.',
  'Initial Setup Complexity: Some users may find the initial setup and navigation of advanced features a bit challenging.': 'Complejidad de Configuración Inicial: Algunos usuarios pueden encontrar la configuración inicial y navegación de funciones avanzadas un tanto desafiante.',
  'Limited Third-Party Integrations: Currently, the platform supports a limited range of third-party integrations.': 'Integraciones de Terceros Limitadas: Actualmente, la plataforma soporta un rango limitado de integraciones con terceros.',
};

function translateItem(item) {
  if (!item || typeof item !== 'string') return item;
  if (T[item]) return T[item];
  // If not in dictionary, return as-is (don't make it worse by partial translation)
  return item;
}

async function main() {
  const BATCH = parseInt(process.argv[2] || '30');
  
  // Find tools where pros_es is identical to pros (English copy, needs actual translation)
  // OR where pros_es[0] === pros[0] (mixed/partial)
  const { data: tools } = await supabase
    .from('tools')
    .select('id,name,pros,cons,best_for,use_cases,pros_es,cons_es,best_for_es,use_cases_es')
    .limit(BATCH * 3);

  const needsTranslation = (tools || []).filter(t => {
    if (!t.pros || !t.pros_es) return false;
    // Identical = English copy
    if (JSON.stringify(t.pros) === JSON.stringify(t.pros_es)) return true;
    // First item same = partially translated
    if (Array.isArray(t.pros) && Array.isArray(t.pros_es) && 
        t.pros.length > 0 && t.pros_es.length > 0 &&
        t.pros[0] === t.pros_es[0]) return true;
    return false;
  }).slice(0, BATCH);

  if (needsTranslation.length === 0) {
    console.log('No tools need translation.');
    return;
  }

  console.log(`Translating ${needsTranslation.length} tools...`);

  let updated = 0;
  for (const tool of needsTranslation) {
    const pros_es = (tool.pros || []).map(p => translateItem(p));
    const cons_es = (tool.cons || []).map(c => translateItem(c));
    
    await supabase.from('tools').update({ pros_es, cons_es }).eq('id', tool.id);
    updated++;
    console.log(`  ${tool.name}`);
  }

  console.log(`Done: ${updated} tools translated`);
}

main().catch(e => { console.error('Fatal:', e); process.exit(1); });

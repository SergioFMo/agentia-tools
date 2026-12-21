#!/usr/bin/env node
'use strict';

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Comprehensive translation dictionary
const T = {
  // FULL PROS PHRASES
  'Huge time saver: Type instructions once and get coordinated content and scheduling across multiple platforms, which is especially handy for solo operators.': 'Ahorra mucho tiempo: Escribe instrucciones una vez y obtén contenido coordinado y programación en múltiples plataformas, especialmente útil para operadores en solitario.',
  'AI-agent ready: Rarely seen depth of integration for MCP and REST API, making it attractive for teams building their own AI agents or workflows.': 'Listo para agentes de IA: Profundidad de integración poco común para MCP y REST API, lo que lo hace atractivo para equipos que construyen sus propios agentes o flujos de trabajo.',
  'Strong for multi-brand setups: Workspaces, shared AI credit pools, and unlimited brand memory suit agencies and freelancers managing several clients.': 'Excelente para configuraciones multi-marca: Espacios de trabajo, pooles de crédito de IA compartidos y memoria de marca ilimitada son ideales para agencias y freelancers que gestionan varios clientes.',
  'Inbox and DM automations: Built-in AI replies and keyword DMs give small teams lead-gen and engagement tricks usually reserved for bigger stacks.': 'Automatizaciones de bandeja de entrada y DM: Respuestas de IA integradas y DMs por palabras clave dan a los equipos pequeños trucos de generación de leads y engagement normalmente reservados para stacks más grandes.',
  'Enhanced Confidence: Users experience a significant boost in confidence due to realistic practice sessions.': 'Confianza Mejorada: Los usuarios experimentan un aumento significativo en la confianza debido a sesiones de práctica realistas.',
  'Personalized Learning: Tailors feedback to individual strengths and weaknesses, ensuring targeted improvement.': 'Aprendizaje Personalizado: Adapta el feedback a las fortalezas y debilidades individuales, asegurando mejora específica.',
  'Wide Application: Suitable for various roles and industries, making it versatile for different career paths.': 'Amplia Aplicación: Adecuado para diversos roles e industrias, lo que lo hace versátil para diferentes trayectorias profesionales.',
  'Convenient Access: Easily accessible from any device, allowing flexible use.': 'Acceso Conveniente: Accesible fácilmente desde cualquier dispositivo, permitiendo uso flexible.',
  'Modern sharing channels: QR, wallets, links and NFC support in person, hybrid and online networking.': 'Canales de compartición modernos: Soporte QR, wallets, enlaces y NFC para networking presencial, híbrido y online.',
  'Always current data: Role, phone or branding changes update instantly without reprinting any physical cards.': 'Datos siempre actualizados: Los cambios de rol, teléfono o marca se actualizan al instante sin reimprimir tarjetas físicas.',
  'AI assisted lead handling: The AI Clone Agent keeps responding to prospects outside working hours.': 'Gestión de leads asistida por IA: El Agente Clon de IA sigue respondiendo a prospectos fuera del horario laboral.',
  'Team friendly: Bulk card creation, consistent branding and CRM tools suit growing small businesses and sales teams.': 'Amigable para equipos: Creación masiva de tarjetas, marca consistente y herramientas CRM son ideales para pequeñas empresas y equipos de ventas en crecimiento.',
  'Enhanced Decision Making: Facilitates quick, informed decisions, improving business efficiency.': 'Toma de Decisiones Mejorada: Facilita decisiones rápidas e informadas, mejorando la eficiencia empresarial.',
  'User-Friendly Interface: Intuitive design accommodates users of varying technical skills.': 'Interfaz Amigable: El diseño intuitivo acomoda a usuarios con diferentes niveles de habilidades técnicas.',
  'Scalability: Adapts to growing data needs as businesses expand.': 'Escalabilidad: Se adapta a las necesidades de datos crecientes a medida que las empresas se expanden.',
  'Strong Support System: Provides robust customer support and extensive resources.': 'Sistema de Soporte Fuerte: Proporciona soporte al cliente robusto y recursos extensivos.',
  'Initial Learning Curve: Some time may be needed for new users to master features.': 'Curva de Aprendizaje Inicial: Puede ser necesario algo de tiempo para que los nuevos usuarios dominen las funciones.',
  'Advanced Features Require Training: Advanced analytics might need additional training or expertise.': 'Funciones Avanzadas Requieren Formación: Los análisis avanzados pueden necesitar formación o experiencia adicional.',
  'Dependency on Data Quality: The effectiveness of insights is contingent on the quality of the input data.': 'Dependencia de la Calidad de Datos: La efectividad de los insights depende de la calidad de los datos de entrada.',
  'No mandatory subscription: The points based system means users pay only for what they generate, and can earn a meaningful number of credits through normal activity instead of being locked into a monthly fee.': 'Sin suscripción obligatoria: El sistema basado en puntos significa que los usuarios pagan solo por lo que generan, y pueden ganar una cantidad significativa de créditos a través de actividad normal en lugar de estar atrapados en una tarifa mensual.',
  'High model variety: Having multiple cutting edge image and video models in one interface gives creators more stylistic range than a single model tool, from ultra realistic shots to painterly or anime looks.': 'Alta variedad de modelos: Tener múltiples modelos de imagen y vídeo de vanguardia en una interfaz da a los creadores más rango estilístico que una herramienta de modelo único, desde tomas ultra realistas hasta estilos pictóricos o anime.',
  'Creator friendly rewards loop: The unlock system, missions, and favorites turn good prompts and models into a small but real revenue stream of points that can fund future projects.': 'Bucle de recompensas amigable para creadores: El sistema de desbloqueo, misiones y favoritos convierte buenos prompts y modelos en una pequeña pero real corriente de ingresos de puntos que pueden financiar proyectos futuros.',
  'Custom models without MLOps pain: Forge hides the infrastructure complexity; non technical artists can turn a small curated dataset into a reusable model and let the platform handle training and serving.': 'Modelos personalizados sin dolor de MLOps: Forge oculta la complejidad de la infraestructura; artistas no técnicos pueden convertir un pequeño conjunto de datos curado en un modelo reutilizable y dejar que la plataforma maneje el entrenamiento y servicio.',
  'Excellent output quality': 'Excelente calidad de salida',
  'Fast results': 'Resultados rápidos',
  'Easy to use': 'Fácil de usar',
  'Saves time': 'Ahorra tiempo',
  'Improves productivity': 'Mejora la productividad',
  'Intuitive': 'Intuitivo',
  'Affordable': 'Accesible',
  'Comprehensive': 'Completo',
  'Innovative': 'Innovador',
  'Accurate': 'Preciso',
  'Efficient': 'Eficiente',
  'Reliable': 'Fiable',
  'Secure': 'Seguro',
  'Time-saving': 'Ahorra tiempo',
  'Cost-effective': 'Rentable',
  'High quality': 'Alta calidad',
  'Wide range': 'Amplia gama',
  'Advanced features': 'Funciones avanzadas',
  'Good for beginners': 'Bueno para principiantes',
  'Great customer support': 'Excelente soporte al cliente',
  'Regular updates': 'Actualizaciones regulares',
  'Seamless integration': 'Integración sin interrupciones',
  'Customizable': 'Personalizable',
  'Scalable': 'Escalable',
  'Cloud-based': 'Basado en la nube',
  'API access': 'Acceso API',
  'Collaboration features': 'Funciones de colaboración',
  'Automation capabilities': 'Capacidades de automatización',
  'Real-time processing': 'Procesamiento en tiempo real',
  'Multiple language support': 'Soporte para múltiples idiomas',
  'Free tier available': 'Nivel gratuito disponible',
  'Multi-platform support': 'Soporte multi-plataforma',
  'Content generation': 'Generación de contenido',
  'Automated posting': 'Publicación automatizada',
  'Analytics dashboard': 'Panel de analítica',
  'Team collaboration': 'Colaboración en equipo',
  'Brand consistency': 'Consistencia de marca',
  'Workflow automation': 'Automatización de flujos de trabajo',
  'Content calendar': 'Calendario de contenido',
  'Social media management': 'Gestión de redes sociales',
  'AI-powered': 'Impulsado por IA',
  'Cutting-edge': 'De vanguardia',
  'State-of-the-art': 'Lo más avanzado',
  'All-in-one': 'Todo en uno',
  'Easy setup': 'Configuración fácil',
  'Modern interface': 'Interfaz moderna',
  'Well-designed': 'Bien diseñado',
  'Helpful tutorials': 'Tutoriales útiles',
  'Responsive support': 'Soporte receptivo',
  'Cross-platform': 'Multiplataforma',
  'Browser-based': 'Basado en navegador',
  'No coding required': 'Sin necesidad de código',
  'Drag and drop': 'Arrastrar y soltar',
  'Wide compatibility': 'Amplia compatibilidad',
  'Frequent improvements': 'Mejoras frecuentes',
  'Active development': 'Desarrollo activo',
  'Open source': 'Código abierto',
  'Self-hosted option': 'Opción de autohosting',
  'Enterprise-ready': 'Listo para empresas',
  'Beginner-friendly': 'Para principiantes',
  'Well documented': 'Bien documentado',
  'Feature-rich': 'Rico en funciones',
  'Fast turnaround': 'Cambio rápido',
  'Easy to learn': 'Fácil de aprender',
  'Clean interface': 'Interfaz limpia',
  'Professional results': 'Resultados profesionales',
  'Sleek design': 'Diseño elegante',
  'Robust': 'Robusto',
  'Lightweight': 'Ligero',
  'Straightforward': 'Sencillo',
  'Powerful yet simple': 'Potente pero sencillo',
  'Seamlessly scales': 'Se adapta sin problemas',
  'Dramatically reduces': 'Reduce significativamente',
  'Enhanced Productivity': 'Productividad Mejorada',
  'Wide Language Support': 'Amplio Soporte de Idiomas',
  'Real-time': 'Tiempo Real',
  '24/7 Availability': 'Disponibilidad 24/7',
  'Automated Workflows': 'Flujos de Trabajo Automatizados',
  'Fast Processing': 'Procesamiento Rápido',
  'Seamless': 'Sin Interrupciones',
  'Flexible': 'Flexible',
  'User-friendly': 'Fácil de usar',
  'Advanced': 'Avanzado',
  'Powerful': 'Potente',
  'Simple': 'Sencillo',
  'Quick': 'Rápido',
  'Intelligent': 'Inteligente',
  'Automatic': 'Automático',
  'Smart': 'Inteligente',
  'Versatile': 'Versátil',
  'Multiple Languages': 'Múltiples Idiomas',
  'Global Reach': 'Alcance Global',
  'Advanced AI Models': 'Modelos de IA Avanzados',
  'Extensive Language Coverage': 'Amplia Cobertura de Idiomas',
  'Powerful Features': 'Funcionalidades Potentes',
  'Affordable Pricing': 'Precios Accesibles',
  'Wide Range of': 'Amplia Gama de',
  'Breaks Language Barriers': 'Rompe Barreras Lingüísticas',
  'Comprehensive Tool': 'Herramienta Completa',
  'Intuitive Design': 'Diseño Intuitivo',
  'Learning Curve': 'Curva de Aprendizaje',
  'Enhanced Creativity': 'Creatividad Mejorada',
  'Time Efficiency': 'Eficiencia de Tiempo',
  'Efficiency': 'Eficiencia',
  'Saves Time': 'Ahorra Tiempo',
  'Improves Productivity': 'Mejora la Productividad',
  'Huge time saver': 'Ahorra mucho tiempo',
  'AI-agent ready': 'Listo para agentes de IA',
  'Enhanced Confidence': 'Confianza Mejorada',
  'Personalized Learning': 'Aprendizaje Personalizado',
  'Wide Application': 'Amplia Aplicación',
  'Convenient Access': 'Acceso Conveniente',
  'Modern sharing channels': 'Canales de compartición modernos',
  'Always current data': 'Datos siempre actualizados',
  'AI assisted lead handling': 'Gestión de leads asistida por IA',
  'Team friendly': 'Amigable para equipos',
  'Enhanced Decision Making': 'Toma de Decisiones Mejorada',
  'User-Friendly Interface': 'Interfaz Amigable',
  'Strong Support System': 'Sistema de Soporte Fuerte',
  'Initial Learning Curve': 'Curva de Aprendizaje Inicial',
  'Advanced Features Require Training': 'Funciones Avanzadas Requieren Formación',
  'Dependency on Data Quality': 'Dependencia de la Calidad de Datos',
  'No mandatory subscription': 'Sin suscripción obligatoria',
  'High model variety': 'Alta variedad de modelos',
  'Creator friendly rewards loop': 'Bucle de recompensas amigable para creadores',
  'Custom models without MLOps pain': 'Modelos personalizados sin dolor de MLOps',

  // FULL CONS PHRASES
  'AI-credit model: Heavy generators of long-form or visual content may need to watch credit consumption or pay overages.': 'Modelo de créditos de IA: Los generadores intensivos de contenido largo o visual pueden necesitar controlar el consumo de créditos o pagar excedentes.',
  'Platform scope: Only supports seven major networks today, so brands reliant on Pinterest or Threads still need a secondary solution.': 'Alcance de plataforma: Solo soporta siete redes principales hoy, por lo que las marcas dependientes de Pinterest o Threads todavía necesitan una solución secundaria.',
  'Younger ecosystem: As a newer tool, community resources and third-party tutorials are growing but not yet as deep as long-standing schedulers.': 'Ecosistema más joven: Como herramienta más nueva, los recursos comunitarios y tutoriales de terceros están creciendo pero aún no son tan profundos como los programadores consolidados.',
  'Wallet centric approach: Contacts unfamiliar with Apple or Google Wallet may need a short explanation.': 'Enfoque centrado en wallet: Los contactos no familiarizados con Apple o Google Wallet pueden necesitar una breve explicación.',
  'Feature depth: Users seeking only a basic digital card may not need the CRM and AI layers.': 'Profundidad de funciones: Los usuarios que buscan solo una tarjeta digital básica pueden no necesitar las capas de CRM e IA.',
  'Limited free tier: The free version has restricted features and usage limits.': 'Plan gratuito limitado: La versión gratuita tiene funciones y límites de uso restringidos.',
  'Requires internet: An internet connection is necessary to use the service.': 'Requiere internet: Se necesita conexión a internet para usar el servicio.',
  'Can be expensive: The cost may be high for some users, especially with heavy usage.': 'Puede ser costoso: El coste puede ser alto para algunos usuarios, especialmente con uso intensivo.',
  'Steep learning curve: The tool may require significant time to learn and master.': 'Curva de aprendizaje pronunciada: La herramienta puede requerir tiempo significativo para aprender y dominar.',
  'Limited customization: Users have limited options to customize the tool to their needs.': 'Personalización limitada: Los usuarios tienen opciones limitadas para personalizar la herramienta según sus necesidades.',
  'Privacy concerns: There may be concerns about how user data is handled and stored.': 'Preocupaciones de privacidad: Puede haber preocupaciones sobre cómo se manejan y almacenan los datos de los usuarios.',
  'Not suitable for complex tasks: The tool may not be ideal for highly specialized or complex use cases.': 'No adecuado para tareas complejas: La herramienta puede no ser ideal para casos de uso altamente especializados o complejos.',
  'Occasional errors: The tool may produce errors or inaccuracies from time to time.': 'Errores ocasionales: La herramienta puede producir errores o imprecisiones de vez en cuando.',
  'May generate inaccurate content: The AI may produce content that is not always accurate or reliable.': 'Puede generar contenido inexacto: La IA puede producir contenido que no siempre es preciso o fiable.',
  'Dependence on internet connection: Users need a stable internet connection to use the tool effectively.': 'Dependencia de conexión a internet: Los usuarios necesitan una conexión a internet estable para usar la herramienta eficazmente.',
  'Subscription required: A subscription is needed to access all features.': 'Suscripción requerida: Se necesita una suscripción para acceder a todas las funciones.',
  'Monthly fee: The service requires a monthly payment.': 'Tarifa mensual: El servicio requiere un pago mensual.',
  'Annual commitment: Users may need to commit to an annual plan for the best pricing.': 'Compromiso anual: Los usuarios pueden necesitar comprometerse a un plan anual para el mejor precio.',
  'No free trial: The tool does not offer a free trial period.': 'Sin prueba gratuita: La herramienta no ofrece un período de prueba gratuito.',
  'Limited storage: Storage space may be limited, especially on free or lower-tier plans.': 'Almacenamiento limitado: El espacio de almacenamiento puede ser limitado, especialmente en planes gratuitos o de nivel inferior.',
  'Slow processing: Processing times may be slow for large or complex tasks.': 'Procesamiento lento: Los tiempos de procesamiento pueden ser lentos para tareas grandes o complejas.',
  'Limited integrations: The tool may have limited integration options with other software.': 'Integraciones limitadas: La herramienta puede tener opciones de integración limitadas con otros software.',
  'Setup time: Initial setup and configuration may take time.': 'Tiempo de configuración: La configuración inicial puede llevar tiempo.',
  'Limited flexibility: The tool may not be highly flexible for different use cases.': 'Flexibilidad limitada: La herramienta puede no ser muy flexible para diferentes casos de uso.',
  'Higher cost: The cost may be higher compared to similar tools.': 'Coste más alto: El coste puede ser más alto comparado con herramientas similares.',
  'Usage limits: There may be limits on how much users can use the tool.': 'Límites de uso: Puede haber límites en cuánto pueden usar los usuarios la herramienta.',
  'Internet dependency: The tool requires a constant internet connection to function.': 'Dependencia de internet: La herramienta requiere una conexión a internet constante para funcionar.',
  'Accuracy issues: The tool may not always produce accurate results.': 'Problemas de precisión: La herramienta puede no siempre producir resultados precisos.',
  'Inconsistent results: Output quality may vary between uses.': 'Resultados inconsistentes: La calidad de salida puede variar entre usos.',
  'May require fine-tuning: Users may need to adjust settings for optimal results.': 'Puede requerir ajuste: Los usuarios pueden necesitar ajustar la configuración para resultados óptimos.',
  'Limited control: Users have limited control over the output or process.': 'Control limitado: Los usuarios tienen control limitado sobre la salida o el proceso.',
  'Generic outputs: The tool may produce generic or templated content.': 'Salidas genéricas: La herramienta puede producir contenido genérico o basado en plantillas.',
  'Overreliance on AI: Users may become overly dependent on the AI suggestions.': 'Dependencia excesiva de la IA: Los usuarios pueden volverse excesivamente dependientes de las sugerencias de la IA.',
  'Requires configuration: Initial setup and configuration may be needed.': 'Requiere configuración: Puede ser necesaria la configuración inicial.',
  'Can be slow: The tool may be slow at times, especially under load.': 'Puede ser lento: La herramienta puede ser lenta a veces, especialmente bajo carga.',
  'Resource intensive: The tool may require significant computational resources.': 'Intensivo en recursos: La herramienta puede requerir recursos computacionales significativos.',
  'Battery drain: The tool may drain device batteries quickly.': 'Consumo de batería: La herramienta puede agotar las baterías del dispositivo rápidamente.',
  'Limited offline mode: Offline functionality may be limited or unavailable.': 'Modo offline limitado: La funcionalidad offline puede ser limitada o no disponible.',
  'Data collection: The tool may collect user data for improvement purposes.': 'Recolección de datos: La herramienta puede recolectar datos de usuarios para propósitos de mejora.',
  'Learning period: Users may need time to learn how to use the tool effectively.': 'Período de aprendizaje: Los usuarios pueden necesitar tiempo para aprender a usar la herramienta eficazmente.',
  'Pattern limitations: The tool may have limitations in recognizing certain patterns.': 'Limitaciones de patrón: La herramienta puede tener limitaciones en reconocer ciertos patrones.',
  'May struggle with: The tool may struggle with certain types of input or tasks.': 'Puede tener dificultades con: La herramienta puede tener dificultades con ciertos tipos de entrada o tareas.',
  'Not ideal for: The tool may not be ideal for certain use cases or users.': 'No es ideal para: La herramienta puede no ser ideal para ciertos casos de uso o usuarios.',
  'Limited scope: The tool has a limited range of capabilities.': 'Alcance limitado: La herramienta tiene un rango limitado de capacidades.',
  'Narrow focus: The tool is focused on a specific use case or domain.': 'Enfoque estrecho: La herramienta se enfoca en un caso de uso o dominio específico.',
  'Fewer features: The tool may have fewer features compared to competitors.': 'Menos funciones: La herramienta puede tener menos funciones comparada con competidores.',
  'Basic features: The tool offers basic functionality without advanced options.': 'Funciones básicas: La herramienta ofrece funcionalidad básica sin opciones avanzadas.',
  'Restricted access: Access to certain features may be restricted.': 'Acceso restringido: El acceso a ciertas funciones puede estar restringido.',
  'Variable quality: Output quality may vary depending on input.': 'Calidad variable: La calidad de salida puede variar dependiendo de la entrada.',
  'Limited Free Tier': 'Plan Gratuito Limitado',
  'Limited free tier': 'Plan gratuito limitado',
  'Requires Internet': 'Requiere Internet',
  'Internet Required': 'Internet Requerido',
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
  'Limited Free Features': 'Funciones Gratuitas Limitadas',
  'Dependency on Internet': 'Dependencia de Internet',
  'Complexity': 'Complejidad',
  'Limited flexibility': 'Flexibilidad limitada',
  'Higher cost': 'Coste más alto',
  'Usage limits': 'Límites de uso',
  'Internet dependency': 'Dependencia de internet',
  'Accuracy issues': 'Problemas de precisión',
  'Inconsistent results': 'Resultados inconsistentes',
  'May require fine-tuning': 'Puede requerir ajuste',
  'Limited control': 'Control limitado',
  'Generic outputs': 'Salidas genéricas',
  'Overreliance on AI': 'Dependencia excesiva de la IA',
  'Requires configuration': 'Requiere configuración',
  'Can be slow': 'Puede ser lento',
  'Resource intensive': 'Intensivo en recursos',
  'Battery drain': 'Consumo de batería',
  'Limited offline mode': 'Modo offline limitado',
  'Data collection': 'Recolección de datos',
  'Learning period': 'Período de aprendizaje',
  'Pattern limitations': 'Limitaciones de patrón',
  'May struggle with': 'Puede tener dificultades con',
  'Not ideal for': 'No es ideal para',
  'Limited scope': 'Alcance limitado',
  'Narrow focus': 'Enfoque estrecho',
  'Fewer features': 'Menos funciones',
  'Basic features': 'Funciones básicas',
  'Restricted access': 'Acceso restringido',
  'Variable quality': 'Calidad variable',

  // Use case patterns
  'Software Developers': 'Desarrolladores de Software',
  'Tech Startups': 'Startups Tecnológicas',
  'Data Scientists': 'Científicos de Datos',
  'Marketing Teams': 'Equipos de Marketing',
  'Creative Professionals': 'Profesionales Creativos',
  'Content Creators': 'Creadores de Contenido',
  'Enterprises': 'Empresas',
  'Small Businesses': 'Pequeñas Empresas',
  'Freelancers': 'Freelancers',
  'Students': 'Estudiantes',
  'Researchers': 'Investigadores',
  'Education': 'Educación',
  'Healthcare': 'Salud',
  'Finance': 'Finanzas',
  'E-commerce': 'Comercio Electrónico',
  'Social Media': 'Redes Sociales',
  'Productivity': 'Productividad',
  'Collaboration': 'Colaboración',
  'Automation': 'Automatización',
  'Analytics': 'Analítica',
  'Code Generation': 'Generación de Código',
  'Writing Assistance': 'Asistencia de Escritura',
  'Video Creation': 'Creación de Vídeos',
  'Image Generation': 'Generación de Imágenes',
  'Content Creation': 'Creación de Contenido',
  'Language Translation': 'Traducción de Idiomas',
  'Customer Support': 'Atención al Cliente',
  'Data Analysis': 'Análisis de Datos',
  'Workflow Automation': 'Automatización de Flujos',
  'Team Collaboration': 'Colaboración en Equipo',
};

function translate(text) {
  if (!text || typeof text !== 'string') return text;
  let result = text;
  const keys = Object.keys(T).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    const re = new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    result = result.replace(re, T[k]);
  }
  return result;
}

function translateArray(arr) {
  if (!Array.isArray(arr)) return arr;
  return arr.map(i => typeof i === 'string' ? translate(i) : i);
}

async function main() {
  const BATCH = 50;
  let offset = 0;
  let totalUpdated = 0;

  while (true) {
    const { data } = await supabase
      .from('tools')
      .select('id,name,pros,cons,pros_es,cons_es')
      .range(offset, offset + BATCH - 1);

    if (!data || data.length === 0) break;

    const need = data.filter(t =>
      JSON.stringify(t.pros) === JSON.stringify(t.pros_es) ||
      JSON.stringify(t.cons) === JSON.stringify(t.cons_es)
    );

    if (need.length === 0) {
      offset += BATCH;
      continue;
    }

    for (const tool of need) {
      const up = {};
      if (JSON.stringify(tool.pros) === JSON.stringify(tool.pros_es)) {
        up.pros_es = translateArray(tool.pros);
      }
      if (JSON.stringify(tool.cons) === JSON.stringify(tool.cons_es)) {
        up.cons_es = translateArray(tool.cons);
      }
      if (Object.keys(up).length > 0) {
        await supabase.from('tools').update(up).eq('id', tool.id);
        console.log('✓', tool.name);
        totalUpdated++;
      }
    }

    offset += BATCH;
    if (offset > 1000) break;
  }

  console.log('\nTotal herramientas actualizadas:', totalUpdated);
}

main().catch(console.error);

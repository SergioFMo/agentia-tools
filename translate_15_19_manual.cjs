const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const TOOL_IDS = [
  '7d281ac7-0899-4e43-a074-4e880ac66f8d',  // MagicPost
  '7d2d8420-14fd-468a-b0b3-4644c7b46fa9',  // Profile Picture Maker
  '7d452ebc-9ebc-47ea-9cd3-8af9c76c659a',  // OneReach.ai
  '7d6f0617-7ecd-4155-b6fe-933c467963b6',  // Comment Generator
  '7df4a86b-1323-487b-99f6-39397fe77d22'   // Virtual House Flip
];

async function main() {
  const { data: tools } = await supabase
    .from('tools')
    .select('id, name, description, features')
    .in('id', TOOL_IDS);

  console.log('Found', tools.length, 'tools');
  
  // The translations below are based on the actual tool content
  const translations = {
    '7d281ac7-0899-4e43-a074-4e880ac66f8d': {
      description_es: 'MagicPost es una herramienta de IA de vanguardia diseñada específicamente para optimizar el proceso de creación de publicaciones atractivas en LinkedIn. Ofrece una solución completa para individuos y profesionales que buscan mejorar su presencia en LinkedIn sin las complicaciones de la creación de contenido. Con su interfaz fácil de usar y modelos generativos avanzados, MagicPost simplifica la tarea de escribir publicaciones destacadas, ya seas un experto experimentado en LinkedIn o un novato.',
      features_es: [
        'Generación de Publicaciones con IA: MagicPost utiliza algoritmos de IA avanzados para crear publicaciones de LinkedIn que resuenan con tu audiencia.',
        'Soporte Multiidioma: La herramienta supports content creation in seven languages, incluyendo inglés, francés, español, italiano, alemán, portugués y holandés.',
        'Plantillas Personalizables: Los usuarios pueden crear plantillas personalizadas para establecer el tono y estructura de sus publicaciones, asegurando consistencia y personalización.',
        'Reutilización de Contenido: MagicPost puede transformar contenido de videos de YouTube y blogs en publicaciones pulidas de LinkedIn, ahorrando tiempo y esfuerzo.',
        'Eficiencia de Tiempo: Genera rápidamente publicaciones de LinkedIn de alta calidad, reduciendo drásticamente el tiempo dedicado a la creación de contenido.',
        'Interfaz Fácil de Usar: El diseño intuitivo hace que sea accesible para usuarios de todos los niveles de habilidad.',
        'Tipos de Publicación Versátiles: Ofrece variedad de estilos de publicación, desde accionables hasta promocionales, satisfaciendo diversas necesidades de contenido.',
        'Mayor Compromiso: Ayuda a los usuarios a crear publicaciones que destacan y comprometen efectivamente a su audiencia de LinkedIn.',
        'Limitado a LinkedIn: Principalmente enfocado en contenido de LinkedIn, lo cual podría no adaptarse a usuarios que buscan soluciones multiplaforma.',
        'Configuración Inicial Requerida: Personalizar plantillas y familiarizarse con las funciones puede requerir una inversión inicial de tiempo.'
      ]
    },
    '7d2d8420-14fd-468a-b0b3-4644c7b46fa9': {
      description_es: 'En la era digital actual, una primera impresión se hace frecuentemente en línea, lo que hace que una foto de perfil profesional y llamativa sea más importante que nunca. Presentamos Profile Picture Maker, una herramienta impulsada por IA de pfpmaker.com que promete transformar tu presencia digital. Ya sea que busques un aspecto pulido en LinkedIn, una creatividad para Instagram, o simplemente mejorar tu persona en línea en varias plataformas, Profile Picture Maker ofrece una gama de opciones para crear el avatar perfecto. Con su interfaz fácil de usar y características avanzadas de IA, crear una foto de perfil que refleje tu estilo, confianza y profesionalismo nunca ha sido tan fácil.',
      features_es: [
        'Editor de Retratos con IA: Aprovechando el poder de la inteligencia artificial para perfeccionar y mejorar tus fotos de perfil a la perfección.',
        'Eliminación y Reemplazo de Fondo: Elimina o cambia sin esfuerzo el fondo de tus imágenes para un aspecto más profesional o creativo.',
        'Mejora de Retratos con IA: Ajusta automáticamente tu foto para mostrar tu mejor versión, mejorando iluminación, contraste y otros detalles.',
        'Plantillas Profesionales: Elige entre una amplia selección de plantillas adaptadas para diversas necesidades profesionales y sociales.',
        'Facilidad de Uso: El diseño intuitivo hace que la creación de fotos de perfil sea accesible para todos, independientemente del nivel técnico.',
        'Versatilidad: Adecuado para una amplia gama de usos, desde redes sociales y tarjetas de visita hasta currículums y firmas de email.',
        'Salida de Alta Calidad: Produce fotos de perfil profesionales de alta calidad que pueden aumentar significativamente el compromiso en línea.',
        'Gratis para Usar: Ofrece un conjunto robusto de funciones sin necesidad de tarjeta de crédito, haciéndolo accesible para un público amplio.',
        'Edición Avanzada Limitada: Aunque ofrece varias herramientas de edición, los profesionales podrían encontrar las funciones algo básicas.',
        'Restricción de Tamaño de Archivo: Soporta JPG/PNG hasta 5MB, lo cual puede limitar opciones para usuarios con fotos de mayor resolución.'
      ]
    },
    '7d452ebc-9ebc-47ea-9cd3-8af9c76c659a': {
      description_es: 'OneReach.ai es una plataforma versátil diseñada para optimizar y automatizar la comunicación en varios procesos empresariales utilizando inteligencia artificial. La plataforma se enfoca en crear y gestionar bots impulsados por IA que interactúan con clientes en múltiples canales, buscando mejorar el servicio al cliente, automatizar tareas repetitivas y aumentar la eficiencia operativa general.',
      features_es: [
        'Comunicación Multicanal: Facilita interacción fluida a través de SMS, voz, email y chat, proporcionando una experiencia de cliente cohesiva.',
        'Automatización Impulsada por IA: Utiliza algoritmos avanzados de aprendizaje automático para automatizar flujos de trabajo complejos y procesos de toma de decisiones.',
        'Bots Personalizables: Herramientas para construir bots personalizados capaces de manejar una amplia gama de tareas, desde FAQs simples hasta interacciones sofisticadas con clientes.',
        'Análisis e Informes: Informes detallados y análisis ayudan a las empresas a monitorear el rendimiento, compromiso del cliente y eficiencia operativa.',
        'Mayor Compromiso con el Cliente: Brinda soporte 24/7 a través de bots automatizados, asegurando respuestas rápidas a las consultas de clientes.',
        'Escalabilidad: Escala sin esfuerzo para acomodar demandas empresariales crecientes sin recursos humanos adicionales.',
        'Costo-Eficiente: Reduce costos operativos al automatizar tareas rutinarias y disminuir la necesidad de intervención humana.',
        'Capacidades de Integración: Se integra fácilmente con sistemas y software empresariales existentes, mejorando la continuidad del flujo de trabajo.',
        'Configuración Compleja: Puede presentar una curva de aprendizaje pronunciada para empresas nuevas en IA y desarrollo de bots.',
        'Dependencia del Soporte Técnico: Requiere soporte técnico continuo para mantenimiento y actualizaciones.'
      ]
    },
    '7d6f0617-7ecd-4155-b6fe-933c467963b6': {
      description_es: 'Comment Generator es una extensión de Chrome impulsada por IA de vanguardia diseñada para revolucionar la forma en que interactuamos con contenido en plataformas de redes sociales como Instagram y Threads. Dirigido a individuos y profesionales por igual, esta herramienta simplifica el proceso de crear comentarios genuinos y personalizados, mejorando así el compromiso y fomentando conversaciones significativas en línea. Con su única combinación de funciones fáciles de usar y IA avanzada, Comment Generator se destaca como un activo valioso para cualquiera que busque impulsar su presencia en redes sociales de manera eficiente.',
      features_es: [
        'Diferentes Estilos de Comentarios: Ofrece versatilidad en el compromiso al permitir a los usuarios estar genuinamente de acuerdo, estar en desacuerdo educadamente, actuar sorprendidos o ser graciosos.',
        'Comentarios Únicos para Cada Publicación: Asegura que los comentarios estén adaptados para coincidir con la leyenda de la publicación, proporcionando relevancia y autenticidad.',
        'Revisar Antes de Publicar: Otorga a los usuarios control total al permitirles revisar y editar comentarios antes de hacerlos públicos.',
        'Soporte Multiidioma: Facilita la generación de comentarios en todos los principales idiomas europeos y no europeos, haciéndolo accesible para una audiencia global.',
        'Precios Simple y Directo: Proporciona opciones de precios claras y asequibles, haciéndolo accesible para freelancers, propietarios de startups y empresas que gestionan múltiples cuentas.',
        'Eficiencia de Tiempo: Reduce drásticamente el tiempo dedicado a crear comentarios, permitiendo más enfoque en otras actividades productivas.',
        'Mayor Compromiso: Ayuda a aumentar significativamente las conversaciones significativas, impulsando así el compromiso general en plataformas de redes sociales.',
        'Atrae Nuevos Seguidores: Ayuda a atraer nuevos seguidores al mejorar la calidad y relevancia de los comentarios.',
        'Uso Seguro Sin Banes: Asegura seguridad y cumplimiento con las políticas de la plataforma, minimizando el riesgo de bloqueos de cuenta.',
        'Comentarios Positivos de Usuarios: Ha recibido testimonios positivos de usuarios que elogian su efectividad y facilidad de uso.'
      ]
    },
    '7df4a86b-1323-487b-99f6-39397fe77d22': {
      description_es: 'Virtual House Flip es una herramienta revolucionaria impulsada por IA diseñada para revolucionar la forma en que aproximamos el diseño del hogar y la decoración de espacios. Esta aplicación web innovadora permite a los usuarios rediseñar fácilmente espacios externos e internos con visuales impresionantes que se inspiran en arquitectos de clase mundial y diseñadores de interiores. Ya seas un propietario que busca refrescar su espacio de vida o un profesional inmobiliario que busca presentar el potencial de una propiedad, Virtual House Flip ofrece una plataforma fácil de usar para reimaginar cualquier hogar con solo unos clics.',
      features_es: [
        'Diseño Impulsado por IA: Virtual House Flip utiliza inteligencia artificial avanzada para analizar fotos y generar opciones de diseño de exteriores e interiores inspiradoras.',
        'Renderizaciones Antes y Después: La herramienta proporciona comparaciones visuales impactantes para mostrar el impacto transformador de los rediseños.',
        'Extensión de Zillow y Redfin: Una extensión está disponible para integración perfecta con plataformas inmobiliarias populares, mejorando la experiencia de visualización de propiedades.',
        'Interfaz Fácil de Usar: Con un diseño directo e intuitivo, los usuarios pueden comenzar a visualizar su hogar soñado sin una curva de aprendizaje pronunciada.',
        'Remodelaciones Ilimitadas con Plan Pro: El Plan Pro ofrece remodelaciones ilimitadas, lo que lo hace ideal para proyectos extensos de diseño de hogar o uso profesional.',
        'Creatividad Mejorada: Ofrece una plataforma para que los usuarios exploren varias posibilidades de diseño y desbloqueen la creatividad en remodelaciones de hogar.',
        'Ahorro de Tiempo: Optimiza el proceso de diseño, haciendo más rápido visualizar cambios sin necesidad de alteraciones físicas o consultas.',
        'Costo-Eficiente: Proporciona una forma rentable de experimentar con diferentes diseños antes de comprometerse con renovaciones reales.',
        'Accesibilidad: Hace que el diseño de hogar de nivel profesional sea accesible para una audiencia más amplia, independientemente de su experiencia en diseño.',
        'Curva de Aprendizaje: Los nuevos usuarios pueden requerir algo de tiempo para explorar y utilizar efectivamente todas las funciones.'
      ]
    }
  };

  let count = 0;
  for (const tool of tools) {
    const trans = translations[tool.id];
    if (!trans) continue;

    const { error } = await supabase
      .from('tools')
      .update({
        description_es: trans.description_es,
        features_es: trans.features_es,
        updated_at: new Date().toISOString()
      })
      .eq('id', tool.id);

    if (error) {
      console.log('❌ ' + tool.name + ': ' + error.message);
    } else {
      console.log('✅ ' + tool.name + ' - translated');
      count++;
    }
  }

  console.log('\n🏁 Done! Updated', count, 'tools in DB');
}

main().catch(console.error);

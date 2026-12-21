#!/usr/bin/env node
'use strict';

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// Full translations for tools whose EN doesn't translate via pattern matching
const FULL_TRANSLATIONS = {
  'Aidelly': {
    pros: [
      'Gran ahorrador de tiempo: Escribe instrucciones una vez y obtén contenido coordinada y programación en múltiples plataformas, lo cual es especialmente útil para operadores independientes.',
      'Listo para agentes de IA: Profundidad de integración rara vez vista para MCP y REST API, lo que lo hace atractivo para equipos que construyen sus propios agentes de IA o flujos de trabajo.',
      'Fuerte para configuraciones multi-marca: Workspaces, grupos compartidos de créditos de IA y memoria de marca ilimitada suit agencias y freelancers que gestionan varios clientes.',
      'Automatizaciones de bandeja de entrada y DM: Respuestas de IA integradas y DM por palabras clave dan a equipos pequeños trucos de generación de leads y engagement usualmente reservados para stacks más grandes.'
    ],
    cons: [
      'Curva de Aprendizaje Pronunciada: Puede requerir tiempo para dominar todas las funcionalidades.',
      'Funcionalidades Premium Costosas: Algunas funciones avanzadas requieren suscripciones más altas.',
      'Limitaciones de Integración: No todas las plataformas están soportadas para integración.'
    ],
    use_cases: [
      'Agencias de Marketing Digital: Para gestionar múltiples cuentas de clientes y automatizar publicaciones.',
      'Freelancers: Para ofrecer servicios de gestión de redes sociales a sus clientes.',
      'Pequeñas Empresas: Para mantener presencia activa en redes sociales sin equipo dedicado.',
      'Gestores de Redes Sociales: Para optimizar flujo de trabajo y programación de contenido.',
      'Casos de Uso Poco Comunes: Blogueros de viaje documentando aventuras; emprendedores sociales construyendo marcas personales.'
    ]
  },
  'Collov AI': {
    pros: [
      'Diseño Generado por IA: Crea diseños automáticamente basado en las preferencias del usuario.',
      'Fácil de Usar: Interfaz intuitiva que simplifica el proceso de diseño.',
      'Resultados Rápidos: Genera múltiples opciones de diseño en segundos.',
      'Personalizable: Permite ajustes finos para соответствовать necesidades específicas.'
    ],
    cons: [
      'Calidad Variable: Algunos diseños pueden no cumplir con estándares profesionales.',
      'Plan Gratuito Limitado: Las funcionalidades gratuitas son restringidas.',
      'Dependencia de Internet: Se requiere conexión estable para funcionar.'
    ],
    use_cases: [
      'Profesionales de Marketing: Para crear contenido visual rápidamente.',
      'Pequeñas Empresas: Para diseñar materiales promocionales sin diseñadores.',
      'Creadores de Contenido: Para generar imágenes para redes sociales.',
      'Diseñadores: Para obtener inspiración y acelerar su flujo de trabajo.',
      'Casos de Uso Poco Comunes: Estudiantes creando presentaciones; organizaciones sin fines de lucro diseñando materiales de campaña.'
    ]
  },
  'MaxAI.me': {
    pros: [
      'Asistente de IA Multifunción: Integra múltiples capacidades de IA en una sola plataforma.',
      'Fácil de Usar: Interfaz simple que hace accesible la IA para todos.',
      'Ahorra Tiempo: Automatiza tareas repetitivas y procesos de trabajo.',
      'Rentable: Ofrece planes accesibles para diferentes presupuestos.'
    ],
    cons: [
      'Funcionalidades Limitadas en Plan Gratuito: Las funciones básicas son restringidas.',
      'Precisión Variable: Los resultados pueden requerir revisión humana.',
      'Dependencia de Conexión: Necesita internet estable para funcionar óptimamente.'
    ],
    use_cases: [
      'Profesionales: Para automatizar tareas de productividad.',
      'Estudiantes: Para asistencia con escritura y investigación.',
      'Empresas: Para optimizar procesos de trabajo.',
      'Creativos: Para generación de ideas y contenido.',
      'Casos de Uso Poco Comunes: Investigadores acelerando revisión de literatura; escritores superando el bloqueo creativo.'
    ]
  },
  'AI Experiments': {
    pros: [
      'Innovación de Vanguardia: Acceso a experimentos de IA de última generación.',
      'Exploración Educativa: Oportunidad de aprender y experimentar con nuevas tecnologías.',
      'Interfaz Intuitiva: Fácil de usar para usuarios de todos los niveles.',
      'Actualizaciones Constantes: Nuevas características y experimentos añadidos regularmente.'
    ],
    cons: [
      'Funcionalidad Inestable: Algunos experimentos pueden no funcionar consistentemente.',
      'Documentación Limitada: Puede ser difícil entender cómo usar algunos experimentos.',
      'No Suitable para Producción: Diseñado principalmente para exploración, no para uso en producción.'
    ],
    use_cases: [
      'Investigadores: Para explorar nuevas capacidades de IA.',
      'Entusiastas de Tecnología: Para estar al día con los últimos avances.',
      'Desarrolladores: Para experimentar con nuevas APIs y características.',
      'Educadores: Para enseñar conceptos de IA con ejemplos prácticos.',
      'Casos de Uso Poco Comunes: Artistas explorando nuevas formas de expresión creativa; estudiantes realizando proyectos de investigación.'
    ]
  },
  'Photo Editor AI': {
    pros: [
      'Edición de Fotos Automatizada: Mejora imágenes automáticamente con IA.',
      'Fácil de Usar: Interfaz intuitiva que no requiere habilidades técnicas.',
      'Herramientas Profesionales: Incluye funciones avanzadas para edición detallada.',
      'Resultados Rápidos: Procesa imágenes en segundos.'
    ],
    cons: [
      'Edición Limitada para Casos Complejos: Puede no manejar ediciones muy específicas.',
      'Dependencia de Calidad de Imagen: Los resultados dependen de la calidad de la imagen original.',
      'Funcionalidades Premium: Las herramientas más avanzadas requieren suscripción.'
    ],
    use_cases: [
      'Fotógrafos: Para optimizar flujo de trabajo de edición.',
      'Creadores de Contenido: Para crear imágenes para redes sociales.',
      'E-commerce: Para mejorar imágenes de productos.',
      'Usuarios Ocasionales: Para ediciones rápidas y simples.',
      'Casos de Uso Poco Comunes: Archiveros restaurando fotos históricas; genealogistas mejorando fotos de familia antiguas.'
    ]
  },
  'Microsoft Designer': {
    pros: [
      'Diseño Asistido por IA: Crea diseños profesionales automáticamente.',
      'Integración con Microsoft 365: Seamless integration con otras herramientas de Microsoft.',
      'Amplia Galería de Plantillas: Miles de plantillas para diferentes用途.',
      'Fácil de Usar: Interfaz intuitiva para usuarios de todos los niveles.'
    ],
    cons: [
      'Requiere Suscripción: Algunas funciones avanzadas requieren Microsoft 365.',
      'Dependencia de Internet: Necesita conexión para funciones completas.',
      'Limitado a Ecosistema Microsoft: Mejor integración dentro del ecosistema Microsoft.'
    ],
    use_cases: [
      'Profesionales de Marketing: Para crear contenido visual rápidamente.',
      'Pequeñas Empresas: Para diseñar materiales promocionales sin diseñadores.',
      'Usuarios de Microsoft: Para aprovechar la integración con otras herramientas de Microsoft.',
      'Creadores de Contenido: Para generar imágenes y gráficos para redes sociales.',
      'Casos de Uso Poco Comunes: Profesores creando materiales educativos; organizadores de eventos diseñando invitaciones.'
    ]
  },
  'Duolingo': {
    pros: [
      'Aprendizaje Gamificado: Hace el aprendizaje de idiomas divertido y atractivo.',
      'Lecciones Cortas: Diseñado para sesiones de aprendizaje rápidas y eficientes.',
      'Seguimiento de Progreso: Monitoriza el avance y mantiene motivación.',
      'Variedad de Idiomas: Amplia selección de idiomas para aprender.'
    ],
    cons: [
      'Profundidad Limitada: Puede no ser suficiente para dominar un idioma completamente.',
      'Requiere Consistencia: El éxito requiere práctica regular.',
      'Funcionalidades Premium: Algunas funciones avanzadas requieren suscripción.'
    ],
    use_cases: [
      'Estudiantes: Para complementar aprendizaje de idiomas en la escuela.',
      'Aprendices Independientes: Para empezar a aprender un nuevo idioma.',
      'Viajeros: Para aprender frases básicas para viajes.',
      'Profesionales: Para mejora de habilidades lingüísticas para trabajo.',
      'Casos de Uso Poco Comunes: Personas mayores manteniendo mente activa; refugiados preparando integración en nuevo país.'
    ]
  },
  'Lex Machina': {
    pros: [
      'Análisis de Litigios Basado en IA: Proporciona insights profundos sobre casos legales.',
      'Datos Exhaustivos: Base de datos completa de información legal.',
      'Predicciones de Resultados: Estima probabilidades de éxito en casos.',
      'Interfaz Profesional: Diseñado para profesionales del derecho.'
    ],
    cons: [
      'Costo Elevado: Requiere suscripción significativa.',
      'Enfoque Específico: Diseñado principalmente para abogados.',
      'Dependencia de Datos: Los resultados dependen de la calidad de los datos disponibles.'
    ],
    use_cases: [
      'Abogados: Para investigación de casos y estrategia legal.',
      'Departamentos Legales: Para análisis de riesgos y oportunidades.',
      'Consultores Legales: Para 提供 comprehensive legal insights.',
      'Estudiantes de Derecho: Para aprendizaje y investigación académica.',
      'Casos de Uso Poco Comunes: Periodistas investigando historias judiciales; inversores analizando riesgos legales de empresas.'
    ]
  },
  'MagicForm AI': {
    pros: [
      'Creación de Formularios con IA: Genera formularios automáticamente.',
      'Fácil de Usar: Interfaz intuitiva para crear formularios sin conocimientos técnicos.',
      'Plantillas Inteligentes: Ofrece plantillas optimizadas por IA.',
      'Resultados Rápidos: Crea formularios en minutos.'
    ],
    cons: [
      'Funcionalidades Avanzadas Limitadas: Puede no cubrir necesidades complejas.',
      'Dependencia de Internet: Se requiere conexión estable.',
      'Personalización Limitada: Algunas opciones de personalización pueden ser restrictivas.'
    ],
    use_cases: [
      'Empresas: Para crear formularios de contacto y encuestas.',
      'Marketers: Para generar leads y recopilar información de clientes.',
      'Educadores: Para crear evaluaciones y encuestas.',
      'Organizaciones: Para recopilar datos de forma eficiente.',
      'Casos de Uso Poco Comunes: Investigadores de mercado realizando estudios rápidos; organizaciones sin fines de lucro recopilando información de voluntarios.'
    ]
  },
  'AI2sql': {
    pros: [
      'Conversión Natural a SQL: Traduce preguntas en lenguaje natural a queries SQL.',
      'Fácil de Usar: No requiere conocimientos de SQL para consultar bases de datos.',
      'Ahorra Tiempo: Elimina la necesidad de escribir SQL manualmente.',
      'Soporte Multi-base de Datos: Compatible con múltiples sistemas de bases de datos.'
    ],
    cons: [
      'Consultas Complejas Limitadas: Puede tener dificultades con queries muy complejos.',
      'Dependencia de Estructura de Datos: Los resultados dependen de cómo esté estructurada la base de datos.',
      'Precisión Variable: Puede generar SQL no óptimo en algunos casos.'
    ],
    use_cases: [
      'Analistas de Datos: Para consultar bases de datos sin conocimientos de SQL.',
      'Gerentes: Para obtener insights de datos sin depender de equipos técnicos.',
      'Desarrolladores: Para acelerar el desarrollo de queries.',
      'Equipos No Técnicos: Para acceder a datos sin ayuda de TI.',
      'Casos de Uso Poco Comunes: Periodistas analizando datos públicos; académicos realizando investigaciones sin conocimientos de base de datos.'
    ]
  },
  'AfterSession': {
    pros: [
      'Resumen de Sesiones con IA: Genera resúmenes automáticos de sesiones.',
      'Organización Eficiente: Mantiene orden de información de sesiones.',
      'Compartición Fácil: Permite compartir resúmenes con equipos.',
      'Búsqueda Inteligente: Encuentra información rápidamente.'
    ],
    cons: [
      'Funcionalidades Limitadas fuera de Sesiones: Enfocado principalmente en resumen de sesiones.',
      'Dependencia de Integración: Puede requerir integración con otras herramientas.',
      'Precio: Algunas funciones avanzadas pueden ser costosas.'
    ],
    use_cases: [
      'Profesionales: Para mantener seguimiento de reuniones y sesiones.',
      'Equipos: Para compartir información de sesiones con equipos.',
      'Educadores: Para resumir clases y sesiones de tutoring.',
      'Venta: Para seguimiento de conversaciones con clientes.',
      'Casos de Uso Poco Comunes: Therapists manteniendo notas de sesión; consultores generando reportes para clientes.'
    ]
  },
  'Trading Literacy': {
    pros: [
      'Educación Financiera: Proporciona recursos para aprender sobre trading.',
      'Contenido Accessible: Información complicada explicada de forma sencilla.',
      'Actualizaciones de Mercado: Mantiene informados sobre tendencias actuales.',
      'Simulador de Trading: Permite practicar sin riesgo real.'
    ],
    cons: [
      'No es Asesoramiento Financiero: No proporciona consejos de inversión personalizados.',
      'Información Retrasada: Puede haber delay en datos de mercado.',
      'Simplificación Excesiva: Algunos conceptos complejos pueden estar muy simplificados.'
    ],
    use_cases: [
      'Principiantes: Para aprender los conceptos básicos del trading.',
      'Inversores Intermedios: Para mejorar su comprensión del mercado.',
      'Educadores: Para enseñar conceptos financieros.',
      'Autodidactas: Para aprender trading de forma independiente.',
      'Casos de Uso Poco Comunes: Profesores enseñando finanzas personales; jubilados explorando nuevas oportunidades de inversión.'
    ]
  }
};

async function main() {
  let totalUpdated = 0;
  
  for (const [toolName, translations] of Object.entries(FULL_TRANSLATIONS)) {
    const { data } = await supabase
      .from('tools')
      .select('id')
      .eq('name', toolName)
      .single();
    
    if (!data) {
      console.log(`Herramienta no encontrada: ${toolName}`);
      continue;
    }
    
    const updates = {
      pros_es: translations.pros,
      cons_es: translations.cons,
      use_cases_es: translations.use_cases
    };
    
    await supabase.from('tools').update(updates).eq('id', data.id);
    console.log(`Traducida: ${toolName}`);
    totalUpdated++;
  }
  
  console.log(`\nTotal herramientas traducidas: ${totalUpdated}`);
}

main().catch(console.error);
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const translations = {
  "Guardrail Technologies": {
    pros_es: [
      "Postura de privacidad sólida: El enfoque de enmascaramiento basado en alias protege los datos personales y confidenciales mientras mantiene el rendimiento de la IA utilizable, lo que resulta atractivo para entornos regulados y sensibles a los datos.",
      "Gobernanza amigable para empresas: Los registros de auditoría, políticas y controles de acceso integrados dan a los equipos de seguridad, legales y de cumplimiento la supervisión que esperan de otros sistemas empresariales principales.",
      "Independencia del proveedor: Al operar como una capa de confianza independiente, permite a los clientes cambiar o mezclar proveedores de IA sin reescribir sus controles de seguridad y privacidad cada vez.",
      "Mayor adopción de IA con menos fricción: Los equipos de seguridad pueden aprobar más iniciativas de IA porque Guardrail Technologies les da herramientas para restringir el riesgo en lugar de responder \"no\" por defecto.",
      "Diseñado para escalar: La arquitectura modular y la alineación con las principales plataformas en la nube lo hacen adecuado para organizaciones que implementan IA en muchos departamentos y aplicaciones."
    ],
    cons_es: [
      "Enfoque empresarial sobre PyMEs: El posicionamiento y la implementación están claramente dirigidos a empresas medianas y grandes, por lo que equipos más pequeños que buscan una opción de autoservicio rápida pueden encontrarlo inalcanzable.",
      "Esfuerzo inicial en la implementación: Capturar políticas, roles y flujos de trabajo dentro de la plataforma requiere planificación entre equipos de seguridad, TI y unidades de negocio, lo que puede ralentizar las primeras implementaciones.",
      "Sin precios públicos transparentes: La falta de niveles de planes publicados o precios unitarios hace que el presupuesto inicial sea más difícil y obliga a los equipos interesados a pasar por un proceso de ventas antes de poder estimar el costo total."
    ]
  },
  "Alpine": {
    pros_es: [
      "Reducción del cambio de contexto: Tener IA, documentos, chat y tareas juntos significa menos pestañas y menos búsqueda en herramientas separadas para encontrar contexto faltante.",
      "IA que ve todo el espacio de trabajo: Los agentes y la búsqueda de IA operan sobre contexto compartido, lo que generalmente produce resúmenes, respuestas y sugerencias más relevantes que los chatbots aislados.",
      "Control inteligente del ruido: El feed personalizado, el foro centrado en hilos y el diseño de bandeja de entrada empujen colectivamente las actualizaciones importantes hacia arriba y mantienen las conversaciones incidentales fuera del camino.",
      "Ingeniería orientada al rendimiento: Latencias de p99 bajo 500 ms y un enfoque en evitar los spinners de carga hacen que la aplicación se sienta ágil, incluso con mayores volúmenes de datos."
    ],
    cons_es: [
      "Producto en etapas tempranas: Alpine aún es joven; las reseñas externas y los datos de confiabilidad a largo plazo son limitados, y el ecosistema alrededor de él apenas se está formando.",
      "Integraciones aún emergentes: El equipo planea integraciones amplias con correo electrónico, tomadores de notas de reuniones y otras herramientas de IA, pero muchas de ellas siguen en la hoja de ruta en lugar de estar completamente entregadas.",
      "Preparación empresarial en progreso: El pedigree de seguridad es fuerte, sin embargo SOC 2 aparece como \"próximamente\", lo que puede ralentizar la adopción en sectores altamente regulados."
    ]
  },
  "Pandada AI": {
    pros_es: [
      "Amigable para roles no técnicos: Operadores, fundadores y gerentes pueden subir archivos familiares y obtener narrativas en lenguaje claro sin aprender SQL o herramientas de BI.",
      "Salida de primer borrador fuerte: Genera rápidamente informes y contenido listo para presentaciones que analistas o líderes pueden refinar en lugar de partir de una página en blanco.",
      "Bueno para datos reales y desordenados: Diseñado con hojas de cálculo imperfectas, exportaciones inconsistentes y capturas de pantalla en mente, lo que encaja con cómo muchos equipos pequeños almacenan datos realmente.",
      "Orientación clara hacia la decisión: El enfoque del producto alrededor de la \"riqueza de datos\" empuja a los usuarios hacia decisiones de negocio y narrativas, no solo estadísticas descriptivas."
    ],
    cons_es: [
      "Detalles públicos limitados sobre gobernanza: La información sobre controles de acceso, estándares de cumplimiento y residencia de datos no es prominente, lo que puede ralentizar la adopción empresarial.",
      "Modelo centrado en cargas de archivos: Más adecuado para flujos de trabajo basados en archivos; organizaciones que dependen de almacenes de datos en vivo pueden querer conexiones nativas más profundas de las que actualmente son visibles.",
      "Sensibilidad a los prompts: Obtener exactamente el tono, profundidad y mezcla de gráficos deseados probablemente requerirá algo de iteración y experimentación con prompts."
    ]
  },
  "Softr": {
    pros_es: [
      "Camino rápido de la idea a la aplicación funcionando: El andamiaje de IA más las plantillas permiten a los equipos entregar herramientas funcionales en horas en lugar de semanas.",
      "Enfoque en operaciones empresariales: El producto está claramente orientado hacia portales, CRMs, ERPs y herramientas internas, no solo sitios de marketing.",
      "Precios planos predecibles: Los planes se-priced por nivel, no por asiento, lo que suits equipos en crecimiento que no quieren facturas sorpresa.",
      "Historia de integración sólida: Conexiones directas con herramientas SaaS populares y bases de datos reducen la necesidad de código de pegamento personalizado.",
      "Seguridad lista para empresas: Cumplimiento, permisos auditables y opciones de SSO lo hacen adecuado para entornos regulados."
    ],
    cons_es: [
      "Aplicaciones complejas aún requieren modelado cuidadoso: Flujos de trabajo o estructuras de datos muy intrincados pueden tomar una configuración pensada a pesar de la asistencia de IA.",
      "Limitado para UIs altamente personalizadas: Equipos que necesitan frontends pixel-perfect y completamente personalizados pueden eventualmente encontrar límites de la plataforma.",
      "El constructor de IA no es completamente automático: Los prompts buenos ayudan, pero los usuarios aún necesitan refinar lógica, roles y casos edge manualmente."
    ]
  },
  "Dream Decoder": {
    pros_es: [
      "Personalización profunda: Ofrece interpretaciones que consideran tu perfil personal, asegurando que los conocimientos estén adaptados específicamente a ti.",
      "Tecnología de IA avanzada: El uso de GPT-4 asegura que las interpretaciones no solo sean precisas sino profundamente perspicaces.",
      "Privacidad del usuario: Prioriza la confidencialidad del usuario, permitiendo un espacio seguro para explorar y discutir los sueños.",
      "Análisis de sueños integral: Más allá de interpretaciones individuales, ofrece una visión holística conectando los sueños con momentos de la vida y ofreciendo recomendaciones de crecimiento personal."
    ],
    cons_es: [
      "Límite en el uso gratuito: El acceso gratuito limita a los usuarios a un sueño por semana, lo que podría ser restrictivo para los entusiastas de los sueños.",
      "Subjetividad en las interpretaciones: Como con cualquier herramienta de interpretación de sueños, el análisis puede ser subjetivo y varía mucho entre individuos.",
      "Limitaciones de idioma: Si bien admite varios idiomas, puede haber casos raros donde el reconocimiento de idioma podría mejorar."
    ]
  },
  "Paxton AI": {
    pros_es: [
      "Eficiencia en la redacción de documentos: Acelera el proceso de redacción de documentos integrando precedentes legales y plantillas personales.",
      "Precisión de las citas: Asegura que cada afirmación esté citada, reduciendo el tiempo dedicado a la verificación de hechos.",
      "Investigación amigable para el usuario: Simplifica la investigación legal permitiendo a los usuarios consultar en lenguaje natural.",
      "Aprendizaje mejorado: Auxilia en el desarrollo profesional de equipos legales presentando conceptos legales complejos en un formato comprensible."
    ],
    cons_es: [
      "Curva de aprendizaje: Los nuevos usuarios pueden requerir tiempo para adaptarse completamente a las funcionalidades de la IA y optimizar su uso en sus prácticas legales.",
      "Riesgo de dependencia excesiva: Puede haber un riesgo de dependencia excesiva de la IA para razonamiento legal complejo que requiere experiencia humana.",
      "Limitado a la industria legal: Su naturaleza especializada significa que no es adecuado para profesionales no legales."
    ]
  },
  "Ask Layla": {
    pros_es: [
      "Experiencia fácil de usar: Layla AI presume de una interfaz intuitiva que hace que la planificación de viajes sea accesible para todos.",
      "Ahorro de tiempo: Genera rápidamente planes de viaje e itinerarios, ahorrando a los usuarios horas de investigación y comparación.",
      "Costo-efectivo: Ofrece soluciones de viaje económicas y alternativas que pueden ayudar a los usuarios a ahorrar dinero.",
      "Altamente personalizable: Se adapta a varias entradas del usuario, permitiendo ajustes basados en preferencias o necesidades cambiantes."
    ],
    cons_es: [
      "Dependencia de internet: Requiere una conexión a internet estable para interactuar y utilizar efectivamente.",
      "Capacidades offline limitadas: Aunque excelente en línea, sus características y funcionalidades están restringidas offline.",
      "Posible abrumación: Los usuarios por primera vez podrían sentirse abrumados por la gran cantidad de opciones y datos disponibles."
    ]
  },
  "SightsAI": {
    pros_es: [
      "Ciclos de información rápidos: Transforma lo que serían días de reclutamiento, campo y análisis en simulaciones que se completan en minutos.",
      "Menor gasto en investigación: Se claims que funciona a una fracción del costo de encuestas tradicionales, sondeos y grupos focales, especialmente para pruebas de alta frecuencia.",
      "Protección contra rechazo y confianza: Explícitamente puntúa el riesgo de confusión, daño a la reputación o rechazo, lo que importa para política, industrias reguladas y temas sensibles.",
      "Mejor tasa de acierto creativo: Ayuda a reducir cientos de conceptos a una lista corta de candidatos fuertes antes de pagar por pruebas A/B o paneles.",
      "Listo para gobernanza de LLM: Encaja perfectamente en tuberías de productos de IA, dando a los equipos una forma estructurada de validar y refinar salidas generadas por IA."
    ],
    cons_es: [
      "Sintético, noRespondientes humanos: Incluso con un terreno sólido, las simulaciones aún se benefitician de validación de seguimiento con usuarios reales para decisiones finales.",
      "Requiere configuración pensada: Obtener lo máximo de audiencias personalizadas y modelado de narrativas asume que los equipos tienen claridad sobre segmentos, objetivos y métricas de éxito.",
      "Barrera de precio para equipos más pequeños: Los niveles Pro y Enterprise están en un nivel que puede ser desafiante para startups en etapas tempranas u operadores individuales."
    ]
  },
  "ElevenLabs": {
    pros_es: [
      "Salida de alta calidad: Entrega salidas de voz excepcionalmente naturales y realistas.",
      "Versatilidad: Adecuado para una amplia gama de aplicaciones, desde audiolibros hasta asistentes virtuales.",
      "Personalización: Permite la creación de voces únicas adaptadas a necesidades específicas.",
      "Accesibilidad: Mejora la accesibilidad del contenido para personas con dificultades de lectura o discapacidades visuales."
    ],
    cons_es: [
      "Curva de aprendizaje: Los nuevos usuarios pueden necesitar tiempo para comprender completamente todas las características y capacidades.",
      "Dependencia de internet: Requiere una conexión a internet estable para un rendimiento óptimo.",
      "Costo: Si bien ofrece un valor significativo, el precio puede ser una consideración para creadores individuales o pequeñas empresas."
    ]
  },
  "GPTforWork": {
    pros_es: [
      "Construido para escala seria: Maneja cargas de trabajo masivas que a menudo ahogan herramientas nativas, desde catálogos de comercio electrónico de cientos de miles de filas hasta registros largos de comentarios.",
      "Ajuste fuerte para casos de uso comerciales: Las plantillas y ejemplos se dirigen squarely a tareas vinculadas a ingresos como SEO, anuncios pagados y ventas, no solo generación de texto genérica.",
      "Flexibilidad de modelo y control de costos: Los equipos pueden combinar paquetes de crédito prepaid con sus propias claves de API o endpoints personalizados para mantener los costos de IA predecibles mientras acceden a modelos de primer nivel.",
      "Experiencia de usuario centrada en hojas de cálculo: Todo funciona dentro de paneles laterales de Sheets o Excel y fórmulas, por lo que analistas y operadores se stay en las herramientas que ya conocen.",
      "Soporte humano que los usuarios realmente praise: Respuestas rápidas, puntuaciones de satisfacción altas y personas reales al otro lado le dan una reputación de ayuda confiable en lugar de limbo de tickets."
    ],
    cons_es: [
      "Más adecuado para flujos de trabajo centrados en hojas de cálculo: Equipos que no pasan mucho tiempo en Sheets o Excel verán menos valor comparado con asistentes centrados en chat.",
      "El modelo de créditos y tokens puede sentirse opaco: Créditos prepaid, precios de tokens por modelo y claves de API externas opcionales añaden una curva de aprendizaje para equipos de finanzas o adquisiciones.",
      "Los detalles de precios empresariales no son completamente transparentes: Despliegues grandes a menudo requieren contacto directo y cotizaciones personalizadas, lo que ralentiza comparaciones rápidas de presupuesto."
    ]
  }
};

async function main() {
  const { data } = await supabase
    .from('tools')
    .select('id,name,pros_es,cons_es')
    .in('name', Object.keys(translations));

  let updated = 0, errors = 0;
  for (const t of data || []) {
    const trans = translations[t.name];
    if (!trans) { console.log('Sin traducción para:', t.name); continue; }
    const { error } = await supabase
      .from('tools')
      .update({ pros_es: trans.pros_es, cons_es: trans.cons_es })
      .eq('id', t.id);
    if (error) { console.log('Error:', t.name, error.message); errors++; }
    else {
      console.log('✓', t.name);
      updated++;
    }
  }
  console.log('\nActualizadas:', updated, '| Errores:', errors);
}

main().catch(e => { console.error(e); process.exit(1); });
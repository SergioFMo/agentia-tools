const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const translations = {
  "MemeGen AI": {
    pros_es: [
      "Fácil de usar: Comandos simples en Discord hacen que la creación de memes sea accesible para todos.",
      "Acceso gratuito: No hay costo por usar la herramienta en Discord, lo que la hace económica.",
      "Impulsor de engagement: Aumenta la interacción del público con contenido entretenido y relatable.",
      "Aplicación versátil: Adecuada tanto para uso personal como para estrategias de marketing profesional."
    ],
    cons_es: [
      "Limitación de plataforma: Diseñado principalmente para uso en Discord, lo que puede no adaptarse a usuarios que buscan aplicaciones independientes.",
      "Calidad de imagen: Dependiendo de la foto original, la calidad de los memes generados puede variar."
    ]
  },
  "RewarxStudio": {
    pros_es: [
      "Producción de activos más rápida: Ayuda a los equipos a crear conjuntos de listados y variantes de anuncios en mucho menos tiempo que un flujo de trabajo tradicional.",
      "Visuales de catálogo más consistentes: Las plantillas y presets de iluminación reducen el problema de \"cada SKU se ve diferente\".",
      "Salidas centradas en comercio: Construido alrededor de necesidades prácticas como mercados, páginas de productos y creativos para anuncios de formato corto.",
      "Reducción de dependencia de sesiones fotográficas: Puede disminuir la necesidad de nuevas sesiones y coordinación de estudio físico."
    ],
    cons_es: [
      "La calidad de entrada aún importa: Iluminación pobre, borrosidad o ángulos extremos en la foto original pueden limitar los resultados.",
      "El uso basado en créditos requiere planificación: Pruebas de alto volumen o variaciones constantes pueden agotar rápidamente los créditos mensuales.",
      "Las mejores características pueden requerir niveles superiores: Acceso de equipo, flujos de trabajo por lotes y opciones a nivel de API típicamente están vinculados a planes superiores."
    ]
  },
  "Grok": {
    pros_es: [
      "Precisión extremadamente alta: Grok 4 se puntúa entre los mejores en benchmarks de razonamiento académico y visual.",
      "Procesamiento de texto largo: Digiere fácilmente entradas complejas y extensas sin requerir fragmentación o resumen externo.",
      "Entradas flexibles: La capacidad de mezclar texto, voz y visuales lo hace muy adaptable para tareas diversas.",
      "Búsqueda integrada: Elimina la necesidad de alternar entre herramientas; los usuarios obtienen datos actuales dentro de la misma interfaz."
    ],
    cons_es: [
      "Moderación de contenido: Versiones anteriores tuvieron problemas generando respuestas inapropiadas; se han hecho actualizaciones, pero la vigilancia aún es necesaria.",
      "Costo premium alto: La versión de nivel superior requiere una inversión elevada, lo que puede limitar la accesibilidad para individuos o equipos más pequeños."
    ]
  },
  "Clera": {
    pros_es: [
      "Reducción masiva del trabajo de solicitudes: Una sola intake conversacional desbloquea introducciones curadas a varias startups, eliminando decenas o cientos de solicitudes separadas.",
      "Camino rápido a entrevistas: Estadísticas públicas como un promedio de aproximadamente ocho días hasta la primera entrevista muestran que el sistema está ajustado para velocidad en lugar de embudos opacos lentos.",
      "Experiencia con sensación humana a escala: El agente de IA se comporta más como un reclutador personal que como un tablero de empleo, desde capturar requisitos absolutos como \"sin cripto\" hasta evitar que se desaparezca.",
      "Gratis para candidatos: El talento nunca paga una tarifa. Las empresas pagan a Clera cuando contratan, lo que mantiene el servicio atractivo para los buscadores de empleo.",
      "Acceso a startups de alta calidad: Las relaciones con fundadores y gerentes de contratación en startups financiadas dan a los candidatos la oportunidad de roles que quizás nunca aparezcan en sitios de empleo genéricos."
    ],
    cons_es: [
      "Nicho centrado en startups: Candidatos que buscan roles corporativos grandes, gubernamentales o no tecnológicos encontrarán la oferta menos relevante.",
      "Enfoque geográfico: Muchos roles destacados son remotos dentro de Estados Unidos o centrados en zonas horarias amigables con EE.UU., lo que puede limitar postulantes globales.",
      "Ecosistema e integraciones tempranas: Como un producto joven, integraciones más profundas con ATS o tableros de control de reclutador avanzados para empresas pueden estar evolucionando."
    ]
  },
  "Prophet Security": {
    pros_es: [
      "Velocidad y eficiencia: Reduce el tiempo necesario para responder a alertas hasta diez veces, reduciendo significativamente el Tiempo Medio de Respuesta (MTTR).",
      "Enfoque en alertas de alta prioridad: Ayuda a los equipos a concentrarse en los problemas más críticos, mejorando la postura general de seguridad.",
      "Reducción de tareas manuales: Minimiza las tareas tediosas y repetitivas, permitiendo a los analistas concentrarse en preocupaciones estratégicas de seguridad.",
      "ROI mejorado: Maximiza la utilidad de las herramientas de seguridad existentes, asegurando mejores retornos sobre la inversión."
    ],
    cons_es: [
      "Configuración inicial compleja: Puede requerir un proceso de configuración detallado para integrarse completamente con los sistemas existentes.",
      "Curva de aprendizaje: Los nuevos usuarios pueden necesitar tiempo para comprender completamente las funcionalidades y mejores prácticas para usar la IA.",
      "Dependencia de la calidad de los datos: La efectividad de la IA depende altamente de la calidad y consistencia de los datos entrantes."
    ]
  },
  "AppDeploy": {
    pros_es: [
      "Reduce radicalmente la fricción de despliegue: Elimina proveedores de hosting, configuración de CI/CD y decisiones de infraestructura, para que los constructores se mantengan enfocados en el prompt y el producto en lugar de la fontanería.",
      "Accesible para no programadores: Dado que la IA escribe código a partir de descripciones en lenguaje natural, pensadores de productos y expertos de dominio pueden experimentar con aplicaciones sin experiencia profunda en programación.",
      "Excelente para prototipado rápido: Enviar una URL activa directamente desde el chat lo hace ideal para probar ideas con usuarios reales, stakeholders o clientes en horas en lugar de semanas.",
      "Funcionalidades pensadas para producción: QA integrada, rollbacks, logs y autenticación lo mueven más allá del territorio de \"demo de juguete\" hacia algo en lo que los equipos pueden iterar para uso serio.",
      "Fuerte soporte para flujos de trabajo iterativos: Redeployar mientras la IA refina el código en el chat se siente natural para equipos que ya usan LLMs como compañeros de código."
    ],
    cons_es: [
      "Abstracción de infraestructura: Usuarios de DevOps profundos pueden encontrar la falta de control de bajo nivel limitante para cargas de trabajo de producción muy complejas o con mucha auditoría.",
      "Dependencia de plataforma: Las aplicaciones están vinculadas a la infraestructura de hosting de AppDeploy, por lo que migrar después podría requerir un despliegue manual en otro lugar.",
      "Requisitos de conectores: Algunas plataformas soportadas, como ChatGPT o Claude con ciertos conectores, pueden requerir planes pagados de esos proveedores."
    ]
  },
  "YouWare": {
    pros_es: [
      "Baja barrera para crear: Los no programadores pueden enviar herramientas sorprendentemente capaces con prompts en lugar de codificación manual.",
      "Velocidad de la idea a la URL: Los proyectos pueden generarse, hospedarse y compartirse vía enlace en minutos.",
      "Rewind de créditos cuidadoso: Los usuarios pueden deshacer errores sin quemar créditos permanentemente, lo que suaviza los riesgos de experimentación.",
      "Experiencia mobile-first: Las apps de iOS y Android soportan construir y editar en movimiento con entrada de voz."
    ],
    cons_es: [
      "Menos control para usuarios avanzados: Flujos de trabajo muy opinionados pueden sentirse restrictivos para ingenieros senior que prefieren control full-stack.",
      "Niveles de precios opacos desde fuera: Los detalles de suscripción no son completamente visibles sin profundizar en el área de precios dedicada.",
      "Dependencia de la nube: Los proyectos y la lógica viven en el entorno de YouWare, lo que puede no adaptarse a equipos que necesitan configuraciones on-premise."
    ]
  },
  "Whacka": {
    pros_es: [
      "Accesible para no programadores: Diseñado para que personas con cero fondo de desarrollo puedan obtener una aplicación funcional a partir de una descripción corta.",
      "Prototipado rápido: Ideal para probar ideas rápidamente, proyectos paralelos o herramientas personales sin comprometerse con una pila no-code completa.",
      "Experiencia nativa del teléfono: Crear en el mismo dispositivo donde vivirá la app anima la experimentación casual y la iteración rápida.",
      "Sobrecarga baja: Enfocarse en utilidades pequeñas en lugar de productos grandes mantiene el alcance manejable y reduce la posibilidad de quedarse atascado en configuración compleja."
    ],
    cons_es: [
      "Complejidad limitada: No مناسب para aplicaciones grandes, con muchos datos o empresariales que necesitan integraciones y flujos de trabajo avanzados.",
      "Edición solo en móvil: Usuarios que prefieren diseñar en una pantalla más grande o hacer trabajo de layout detallado en escritorio pueden encontrar la experiencia restrictiva.",
      "Ecosistema en etapa temprana: Como una herramienta más nueva, probablemente tiene menos documentación, contenido comunitario y profundidad de integración que plataformas no-code maduras."
    ]
  },
  "Your Next Store": {
    pros_es: [
      "Configuración muy rápida: Las tiendas pueden estar activas en aproximadamente 30 minutos para catálogos simples, lo cual es rápido incluso por estándares SaaS.",
      "Combina IA y no-code: La generación en lenguaje natural más un editor visual soporta tanto flujos de trabajo de \"descríbelo\" como de \"ajústalo\".",
      "Enfocado en rendimiento: CDN de Vercel, cache inteligente y renderizado estático mantienen las tiendas extremadamente rápidas para los compradores.",
      "Escotilla amigable para desarrolladores: Template de código abierto y SDK permiten a equipos técnicos extender mucho más allá de un constructor de páginas típico."
    ],
    cons_es: [
      "Comisiones sobre Stripe: Las comisiones de plataforma en porcentaje aplican en la mayoría de los planes, además de los costos de procesamiento separados de Stripe.",
      "Centrado en Stripe: La integración profunda con Stripe es excelente si usas Stripe, menos útil si tu pila gira en torno a otros procesadores.",
      "Ecosistema más joven: Comparado con gigantes como Shopify, el ecosistema de apps de terceros y socios aún está creciendo."
    ]
  },
  "AI Flashcard Maker by Coursebox": {
    pros_es: [
      "Ahorro masivo de tiempo para equipos con mucho contenido: Los proveedores de formación pueden convertir presentaciones largas, manuales o sesiones grabadas en flashcards listas para estudiar en menos de un minuto en lugar de escribir cada tarjeta a mano.",
      "Conexión estrecha con cursos completos: Porque la herramienta vive dentro de Coursebox, las flashcards coexisten junto a cuestionarios, videos de IA y chatbots, lo que suits trayectorias de aprendizaje estructuradas en lugar de conjuntos de estudio aislados.",
      "Soporte fuerte para marca profesional: Colores personalizados, imágenes y diseños consistentes ayudan a las organizaciones a enviar flashcards que realmente se ven como su contenido de aprendizaje, no como una app de estudio genérica.",
      "Activos de aprendizaje listos para global: Poder generar y traducir flashcards a más de 100 idiomas es valioso para universidades internacionales, franquicias y fuerzas de trabajo distribuidas."
    ],
    cons_es: [
      "Más adequado para usuarios de Coursebox: Aunque los exports SCORM y LTI ayudan, los flujos más fluidos claramente están diseñados para equipos que ya usan Coursebox como su entorno principal de formación.",
      "Más de lo que los estudiantes usualmente necesitan: Estudiantes individuales que solo quieren una app de flashcards ligera para revisión básica pueden encontrar el ecosistema completo de Coursebox innecesario.",
      "La calidad de la IA aún necesita revisión humana: Como con cualquier generador de flashcards con IA, los expertos en la materia deben revisar y ajustar las tarjetas para matiz, dificultad y terminología local antes de publicar."
    ]
  },
  "Adobe Photoshop": {
    pros_es: [
      "Capacidad de edición inigualable: Ofrece un control incomparable sobre la manipulación y mejora de imágenes.",
      "Interfaz altamente personalizable: Adaptable tanto a proyectos simples como complejos.",
      "Actualizaciones regulares: Mejorado continuamente con los últimos avances tecnológicos.",
      "Comunidad y soporte fuertes: Beneficio de una vasta red de usuarios y recursos de aprendizaje integrales."
    ],
    cons_es: [
      "Curva de aprendizaje pronunciada: Los nuevos usuarios pueden encontrar la interfaz y las numerosas características abrumadoras.",
      "Modelo de suscripción: Requiere una suscripción mensual, lo que puede no appeals a todos los usuarios.",
      "Intensivo en recursos: Demanda recursos significativos del sistema, lo que puede afectar el rendimiento en máquinas más antiguas."
    ]
  },
  "Univerbal": {
    pros_es: [
      "Opciones de idiomas versátiles: Ofrece una amplia gama de idiomas para adaptarse a diversas necesidades de usuarios.",
      "Aprendizaje interactivo: Misiones atractivas y aplicaciones del mundo real hacen que el aprendizaje sea más agradable.",
      "Personalización: Enfocarse en temas o necesidades específicas para mejorar la experiencia de aprendizaje.",
      "Accesibilidad: La app móvil permite aprender en cualquier momento y lugar.",
      "Comunidad de apoyo: Acceso a una comunidad a través de Discord para práctica adicional y comentarios."
    ],
    cons_es: [
      "Dependencia de internet: Requiere una conexión a internet estable para acceder.",
      "Profundidad de idiomas: Puede no cubrir todos los dialectos o variaciones regionales en profundidad.",
      "Configuración inicial: Algunos usuarios pueden necesitar tiempo para acostumbrarse a las funcionalidades y la interfaz de la app."
    ]
  },
  "FuseAI": {
    pros_es: [
      "Conversaciones de mayor calidad: Las señales impulsadas por intención y la puntuación ayudan a los equipos a hablar con prospectos que ya muestran interés en lugar de listas frías y estáticas.",
      "Ahorro serio de tiempo: Automatiza gran parte del trabajo de investigación, enriquecimiento y secuenciación, liberando reps para concentrarse en respuestas y cierres.",
      "Consolidación de herramientas: Reemplaza múltiples suscripciones para datos, intención, secuencias, flujos de LinkedIn y marcadores con una plataforma nativa de IA.",
      "Modelo orientado a ROI: Promesa clara de resultados medibles en aproximadamente 90 días, con acceso continuo hasta que los equipos vean ese impacto.",
      "Amigable para fundadores: El plan de lanzamiento permite a fundadores individuales o equipos pequeños ejecutar un movimiento outbound profesional sin contratar un escuadrón completo de SDR."
    ],
    cons_es: [
      "Modelo de uso basado en créditos: Rastrear créditos a través de enriquecimiento, mensajes de IA, señales y minutos de marcador puede sentirse complejo para algunos equipos.",
      "Enfoque outbound-first: Organizaciones impulsadas mayormente por inbound o motions lead por producto pueden no aprovechar completamente la profundidad de la plataforma.",
      "Ecosistema más joven: Como una plataforma de ventas con IA más nueva, algunas empresas pueden querer más revisiones de seguridad documentadas y referencias a largo plazo antes de estandarizar."
    ]
  },
  "DreamGift": {
    pros_es: [
      "Conveniencia: Elimina la molestia de navegar por múltiples tiendas o sitios web.",
      "Personalización: Ofrece sugerencias de regalos adaptadas a las preferencias e intereses específicos del destinatario.",
      "Ahorro de tiempo: Genera rápidamente ideas de regalos basadas en las respuestas del usuario.",
      "Amplia selección: Acceso a una amplia gama de opciones de regalos para cualquier demografía y ocasión."
    ],
    cons_es: [
      "Dependencia de la entrada del usuario: La precisión de las sugerencias de regalos depende fuertemente de la información proporcionada sobre el destinatario.",
      "Interacción física limitada: Los usuarios no pueden inspeccionar físicamente los artículos antes de la compra.",
      "Posibilidad de sugerencias genéricas: Existe la posibilidad de recibir ideas de regalos comunes o estereotipadas si no se proporciona suficiente entrada detallada."
    ]
  },
  "QOVES": {
    pros_es: [
      "Perspectivas integrales: Proporciona análisis profundos, ayudando a los usuarios a entender mejor su estructura facial.",
      "Recomendaciones personalizadas: Ofrece planes de transformación personalizados, haciéndolo muy relevante para necesidades individuales.",
      "Atractivo visual: La característica de visualización mejora el compromiso del usuario al mostrar resultados potenciales.",
      "Accesibilidad: La herramienta es fácil de usar y no requiere conocimiento previo de estética facial para navegar."
    ],
    cons_es: [
      "Curva de aprendizaje inicial: Los usuarios pueden necesitar algo de tiempo para entender y utilizar completamente todas las funcionalidades.",
      "Integración limitada: Actualmente, la herramienta no soporta integración con plataformas de belleza o cosméticas de terceros."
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
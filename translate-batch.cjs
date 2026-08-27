const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const translations = {
  "Liberate": {
    pros_es: [
      "Mejor Experiencia del Cliente: Proporciona soluciones digitales de extremo a extremo que mejoran las interacciones y la satisfacción del cliente.",
      "Eficiencia Operacional: Reduce significativamente los procesos manuales, lo que genera menores costos operativos y tiempos de respuesta más rápidos.",
      "Escalabilidad: Se adapta a diversas líneas de productos de seguros y tamaños de empresa, lo que lo hace versátil para diferentes necesidades empresariales.",
      "Insights Basados en Datos: Ofrece herramientas analíticas potentes que ayudan a tomar decisiones informadas basadas en datos precisos y en tiempo real."
    ],
    cons_es: [
      "Complejidad en la Configuración Inicial: El proceso de integración puede ser complejo y requerir una configuración y personalización inicial sustancial.",
      "Requisito de Capacitación: Los nuevos usuarios requieren formación para aprovechar plenamente todas las características y capacidades de la plataforma.",
      "Dependencia de Plataformas de Terceros: Si bien la integración es una fortaleza, también crea dependencia de otros sistemas para la funcionalidad completa."
    ],
    best_for_es: "Compañías de seguros que buscan transformar digitalmente sus operaciones y mejorar la experiencia del cliente."
  },
  "EducatorLab": {
    pros_es: [
      "Ganancia en Eficiencia: Reduce drásticamente el tiempo necesario para crear planes de lecciones y evaluaciones detallados y conformes.",
      "Contenido Personalizable: Permite a los educadores adaptar los planes de lecciones y materiales a las necesidades únicas de sus estudiantes.",
      "Plataforma Rica en Recursos: Proporciona acceso a una amplia gama de recursos educativos y contenidos, mejorando la calidad y el compromiso de las lecciones.",
      "Reducción del Estrés: Minimiza la abrumadora carga de planificación de lecciones y evaluaciones, permitiendo a los educadores enfocarse más en la enseñanza.",
      "Oportunidades de Colaboración: Ofrece herramientas para compartir y colaborar, fomentando una comunidad de educadores de apoyo mutuo."
    ],
    cons_es: [
      "Curva de Aprendizaje: Los nuevos usuarios pueden requerir tiempo para comprender completamente todas las funciones y maximizar el potencial de la plataforma.",
      "Dependencia de Internet: Al ser una plataforma SaaS, requiere una conexión a internet estable para un uso óptimo.",
      "Modelo de Suscripción: Aunque ofrece un inicio gratuito, el acceso continuado depende de la compra de suscripciones o créditos, lo que puede ser una barrera para algunos usuarios."
    ],
    best_for_es: "Educadores y administradores escolares que necesitan crear planes de lecciones, evaluaciones y materiales didácticos de manera eficiente."
  },
  "Speechify Studio - AI Voice Generator": {
    pros_es: [
      "Funciones de Accesibilidad: Excelente herramienta para personas con dislexia, TDAH o discapacidades visuales, mejorando su capacidad de lectura y comprensión.",
      "Productividad Mejorada: Permite realizar múltiples tareas escuchando lecturas mientras se realizan otras actividades, ahorrando tiempo significativamente.",
      "Fácil de Usar: La interfaz intuitiva permite a los usuarios convertir rápidamente texto a voz sin una curva de aprendizaje pronunciada.",
      "Personalización: Ofrece experiencias de escucha personalizadas mediante ajustes de voz y velocidad."
    ],
    cons_es: [
      "Modelo de Suscripción: Algunas funciones premium requieren una suscripción, lo que puede no ser factible para todos los usuarios.",
      "Consumo de Datos: Transmitir contenido de audio puede consumir cantidades significativas de datos cuando no está conectado a Wi-Fi.",
      "Versión Gratuita Limitada: La versión gratuita tiene restricciones que podrían limitar la utilidad general para algunos usuarios."
    ],
    best_for_es: "Personas con discapacidades de lectura, profesionales que necesitan convertir documentos a audio, y usuarios que desean consumir contenido textual mientras realizan múltiples tareas."
  },
  "Mem0": {
    pros_es: [
      "Personalización Mejorada: Mem0 recuerda las preferencias del usuario, permitiendo que los sistemas de IA proporcionen experiencias adaptadas.",
      "Ahorro de Tiempo: Reduce la necesidad de entrada repetitiva al recordar interacciones pasadas, acelerando los tiempos de respuesta.",
      "Escalabilidad: Ofrece opciones gestionadas y de código abierto, proporcionando flexibilidad para diferentes necesidades empresariales.",
      "Amigable para Desarrolladores: Fácil de integrar y configurar, con documentación y soporte completos."
    ],
    cons_es: [
      "Complejidad Inicial de Configuración: Si bien la integración está optimizada, comprender todas las capacidades puede requerir un período de aprendizaje.",
      "Integraciones Limitadas de Terceros: El soporte inicial se enfoca principalmente en unas pocas plataformas de IA principales."
    ],
    best_for_es: "Desarrolladores que construyen aplicaciones de IA con memoria persistente y personalización por usuario."
  },
  "Powder": {
    pros_es: [
      "Ahorro de Tiempo: Afirma ahorrar a los creadores de contenido más de 10 horas por semana al automatizar el proceso de creación de clips.",
      "Búsqueda Intuitiva: Cuenta con un 'CTRL+F' para video, permitiendo a los usuarios localizar y exportar rápidamente momentos memorables.",
      "Personalización: Proporciona plantillas para editar clips y adaptarlos a varios requisitos de redes sociales.",
      "Potencial de Crecimiento: Ayuda a los gamers a hacer crecer su presencia en línea al permitir compartir contenido frecuente y dirigido."
    ],
    cons_es: [
      "Curva de Aprendizaje: Los nuevos usuarios podrían necesitar tiempo para acostumbrarse a las funciones y mejores prácticas para la creación óptima de clips.",
      "Limitaciones de Exportación: El plan gratuito tiene un límite en el número de exportaciones mensuales de clips, lo que podría restringir a streamers frecuentes.",
      "Restricciones de Soporte: El soporte limitado en el plan gratuito podría ser una desventaja para usuarios que requieren más asistencia."
    ],
    best_for_es: "Creadores de contenido de gaming y streamers que desean crear clips cortos y compartibles de sus transmisiones para redes sociales."
  },
  "Cleo Comply": {
    pros_es: [
      "Cobertura regulatoria masiva: Rastrea aproximadamente 25.000 regulaciones y 19.000 autoridades en 106 países, ideal para marcas que venden en muchos mercados.",
      "Enorme ahorro de tiempo: Tareas que antes tomaban semanas a consultores pueden reducirse a minutos, liberando equipos para la toma de decisiones real.",
      "IA Centrada en el Humano: Los resultados son explicables, manteniendo a los humanos en el circuito en lugar de reemplazarlos, lo que suits a equipos de cumplimiento aversos al riesgo.",
      "Integración con Flujos de Trabajo: La integración con Slack, exportaciones y funciones de colaboración en equipo permiten que la información de cumplimiento llegue a legal, producto y operaciones sin fricción adicional."
    ],
    cons_es: [
      "Precios más adecuados para equipos serios: Marcas muy pequeñas o comerciantes tempranos pueden encontrar el nivel Pro más de lo que necesitan.",
      "Alcance estrecho por diseño: Se enfoca en inteligencia regulatoria y cumplimiento a nivel de producto, no en servir como un sistema completo de GRC o gestión de políticas.",
      "Configuración inicial y aprendizaje: Para obtener resultados precisos, las organizaciones aún necesitan aclarar estructuras de productos y propiedad interna, lo que puede requerir esfuerzo."
    ],
    best_for_es: "Marcas globales que necesitan rastrear regulaciones en múltiples mercados y simplificar el cumplimiento con inteligencia regulatoria para equipos de producto y legal."
  },
  "Dex": {
    pros_es: [
      "Entorno Todo en Uno: Reduce la necesidad de gestionar herramientas separadas para ingestión, ETL, orquestación y monitoreo.",
      "Ganancias de Productividad: Los clientes han informado grandes reducciones en el tiempo de entrega de pipelines y sobrecarga de mantenimiento de la plataforma de datos.",
      "Asistencia de IA para No Expertos: Permite a analistas con poca formación en ingeniería enviar pipelines de mayor calidad con menos errores de código.",
      "Ideal para Equipos de IA/ML: Diseñado para servir a BI, ML y ciencia de datos desde los mismos pipelines curados y conjuntos de datos gobernados."
    ],
    cons_es: [
      "Futuro Incierto del Producto: Con el equipo ahora en Nubank y la plataforma pública programada para cerrarse, el acceso a largo plazo es una preocupación para nuevos usuarios.",
      "Esfuerzo de Migración: Los pipelines y flujos de trabajo se expresan en los patrones de Dex, por lo que salir probablemente implica reimplementar la lógica en otro lugar.",
      "Requiere Almacén de Datos Moderno: Mejor suited para organizaciones ya invertidas en almacenes de datos en la nube e infraestructura central de datos."
    ],
    best_for_es: "Equipos de datos y ML que buscan una plataforma unificada para pipelines, ETL y monitoreo."
  },
  "AssemblyAI": {
    pros_es: [
      "Perfecto para crear aplicaciones de voz con IA: AssemblyAI proporciona modelos de aprendizaje profundo ricos en datos centrados en voz.",
      "Capaz de manejar varios tipos de medios y conversiones de archivos: Destaca en el procesamiento de diferentes tipos de medios y ofrece conversiones de archivos sin interrupciones.",
      "Alta precisión en ambientes ruidosos: AssemblyAI mantiene alta precisión incluso en ambientes ruidosos.",
      "Garantiza seguridad de datos con cumplimiento SOC 2 Tipo 2: Prioriza la seguridad de datos y cumple con los estándares SOC 2 Tipo 2."
    ],
    cons_es: [
      "Accesible principalmente a través de una API, requiere habilidades de programación: AssemblyAI se accede principalmente a través de una API, lo que puede requerir habilidades de programación.",
      "No es la opción más amigable para principiantes: Puede haber mejores opciones para principiantes debido a su curva de aprendizaje."
    ],
    best_for_es: "Desarrolladores que construyen aplicaciones de voz, transcripción y análisis de audio con alta precisión."
  },
  "Undetectable AI Pro": {
    pros_es: [
      "Acceso sin fricción: No se requiere registro, inicio de sesión ni tarjeta de crédito para comenzar a reescribir texto generado por IA.",
      "Completamente gratis en el punto de uso: La página de inicio indica repetidamente que el humanizador es gratuito y sin restricciones.",
      "Procesamiento muy rápido: Convertir salida de IA en una variante 'humanizada' generalmente solo toma unos segundos, lo que suits al borrador de alto volumen.",
      "Postura ética clara sobre el papel: La página de ética da a educadores y profesionales algo a lo que referirse al discutir el uso aceptable."
    ],
    cons_es: [
      "Sin garantía de éxito con detectores: Los detectores de IA y los paráfrasis cambian frecuentemente, por lo que cualquier afirmación de evadir 'todos' los detectores debe tratarse como marketing, no como una garantía sólida."
    ],
    best_for_es: "Profesionales, educadores y creadores que necesitan humanizar texto generado por IA para que parezca más natural."
  },
  "Boomy": {
    pros_es: [
      "Accesibilidad para el Usuario: Boomy es fácil de usar, permitiendo que cualquiera cree música sin necesidad de formación musical.",
      "Proceso de Creación Rápido: Los usuarios pueden producir una canción en solo unos clics, ahorrando tiempo y esfuerzo.",
      "Innovación en Música: Boomy empuja los límites de la creación musical tradicional incorporando IA en el proceso creativo.",
      "Comunidad y Colaboración: La plataforma fomenta una comunidad donde los usuarios pueden colaborar y compartir sus creaciones musicales."
    ],
    cons_es: [
      "Limitaciones Creativas: Algunos usuarios pueden encontrar que la música generada por IA carece del toque personal de la composición humana.",
      "Dependencia de la Tecnología: La reliance de Boomy en la IA puede no appeals a aquellos que prefieren métodos tradicionales de composición de canciones.",
      "Variedad de Resultados: Si bien la IA está mejorando, puede haber repetición o previsibilidad en la música producida."
    ],
    best_for_es: "Creadores musicales y artistas que quieren explorar música generada por IA sin formación técnica."
  },
  "AI Commerce Visibility": {
    pros_es: [
      "Construido para equipos de comercio electrónico: Refleja cómo piensan los mercaderes, usando categorías de productos, atributos, mercados y competidores en lugar de listas de palabras clave abstractas.",
      "Conecta marketing y operaciones: Vincula el contenido, el rendimiento de entrega, las devoluciones y la claridad de políticas directamente con la fuerza de recomendación de IA.",
      "Configuración inicial rápida: Escanea el sitio de un comerciante para auto-detectar categorías, atributos, mercados y competidores, reduciendo el trabajo manual de prompts y taxonomía.",
      "Modelo de uso transparente: Facturación basada en créditos enfocada en prompts ejecutados, con acceso a todas las plataformas y regiones de IA soportadas desde el primer día."
    ],
    cons_es: [
      "Mejor para marcas ricas en datos: Vendedores más pequeños con departamentos de productos limitados pueden encontrar que falta profundidad.",
      "Dependencia de la calidad de los datos del sitio: Los resultados son tan buenos como la estructura del sitio web y los datos del producto del comerciante."
    ],
    best_for_es: "Equipos de comercio electrónico que buscan optimizar su visibilidad en motores de búsqueda de IA y comparar con competidores."
  },
  "Dema.ai": {
    pros_es: [
      "Automatización del flujo de trabajo de diseño: Convierte automáticamente el trabajo de diseño en código limpio listo para producción.",
      "Reducción de errores: Minimiza los errores humanos en el proceso de implementación, mejorando la calidad del código.",
      "Mejora de la productividad: Permite a los diseñadores y desarrolladores trabajar más eficientemente juntos.",
      "Integración con herramientas existentes: Se conecta sin problemas con los flujos de trabajo de desarrollo más comunes."
    ],
    cons_es: [
      "Curva de aprendizaje inicial: Los equipos pueden necesitar tiempo para adaptarse al nuevo flujo de trabajo.",
      "Dependencia de la calidad del diseño original: La salida depende de la calidad del diseño de entrada."
    ],
    best_for_es: "Equipos de diseño y desarrollo que buscan automatizar la conversión de diseños a código."
  },
  "FleetWorks": {
    pros_es: [
      "Mayor Eficiencia: Automatiza tareas rutinarias, permitiendo al personal enfocarse en actividades estratégicas.",
      "Reducción de Costos: Puede reducir los costos operativos hasta en un 80% en comparación con operaciones de corretaje tradicionales.",
      "Escalabilidad: Se adapta fácilmente para satisfacer las necesidades crecientes de tu negocio sin requerir recursos humanos adicionales.",
      "Interfaz Fácil de Usar: Diseñada para facilitar su uso, garantizando una adopción rápida y una formación mínima."
    ],
    cons_es: [
      "Dependencia de la Tecnología: Depende heavily de infraestructura digital, lo que puede ser una limitación en áreas con internet inestable.",
      "Complejidad en la Configuración Inicial: Puede requerir asistencia técnica inicial para integrarse completamente con sistemas existentes.",
      "Interacción Humana Limitada: La IA puede no replicar completamente el toque personal que algunos clientes prefieren."
    ],
    best_for_es: "Corretajes y agencias que buscan automatizar operaciones y reducir costos hasta un 80%."
  },
  "FaceCheck ID": {
    pros_es: [
      "Seguridad Mejorada: Ofrece una herramienta potente para garantizar la seguridad personal y familiar al identificar amenazas potenciales.",
      "Amplia Gama de Aplicaciones: Apta tanto para uso personal como profesional, incluyendo aplicación de la ley y firmas de seguridad.",
      "Interfaz Fácil de Usar: Fácil de navegar, incluso para aquellos con experiencia técnica mínima.",
      "Altas Tasas de Precisión: Proporciona una puntuación de confianza para cada coincidencia, ayudando a los usuarios a evaluar la confiabilidad de los resultados."
    ],
    cons_es: [
      "Escepticismo Inicial: Los usuarios pueden necesitar tiempo para confiar en la precisión de la tecnología de reconocimiento facial.",
      "Contexto Limitado: Si bien ofrece coincidencias, la herramienta puede no proporcionar suficiente información contextual sobre la persona.",
      "Preocupaciones Potenciales de Privacidad: A pesar de las assurances, algunos usuarios pueden ser cautelosos al subir fotos personales."
    ],
    best_for_es: "Profesionales de seguridad, agencias de aplicación de la ley y usuarios personales que necesitan verificación de identidad y búsqueda de personas."
  },
  "Omnia": {
    pros_es: [
      "Orientado a la Acción: Va más allá de los dashboards al producir un plan de visibilidad de IA paso a paso que indica a los equipos qué crear, actualizar o publicar primero.",
      "Basado en Comportamiento Real de Asistentes: El enfoque en experiencias de búsqueda de IA y prompts reales da una visión realista de lo que realmente ven los compradores.",
      "Retroalimentación Rápida vs SEO Clásico: El seguimiento diario y los ciclos cortos de retroalimentación significan que algunas marcas reportan impacto visible en aproximadamente una semana.",
      "Ideal para Equipos de Marketing: Conceptos alrededor de prompts, citas y brechas de contenido son accesibles para comerciantes de rendimiento, líderes de crecimiento y fundadores."
    ],
    cons_es: [
      "Conjunto de Motores Deliberadamente Estrecho: Se concentra en un puñado de motores de IA principales, por lo que marcas que se preocupan por modelos de nicho o regionales pueden necesitar monitoreo suplementario.",
      "Nuevas Métricas a Interpretar: Equipos acostumbrados solo a rankings y tráfico deben aprender ideas como cobertura de prompts, participación de citas de IA y señales de autoridad dentro de asistentes."
    ],
    best_for_es: "Equipos de marketing y SEO que buscan optimizar su visibilidad en motores de búsqueda de IA."
  },
  "Qodo": {
    pros_es: [
      "Eficiencia de Tiempo: Qodo reduce significativamente el tiempo de desarrollo, permitiendo a los desarrolladores enfocarse en tareas más creativas y críticas.",
      "Generación Completa de Pruebas: Genera automáticamente pruebas detalladas que cubren una amplia gama de escenarios, mejorando la fiabilidad del código.",
      "Soporte Multiidioma: Soporta virtualmente todos los lenguajes de programación, haciéndolo una opción versátil para diversas necesidades de desarrollo.",
      "Gratis para Desarrolladores Individuales: Ofrece un plan gratuito con funcionalidades extensas, haciéndolo accesible para desarrolladores individuales y equipos pequeños."
    ],
    cons_es: [
      "Curva de Aprendizaje Inicial: Los usuarios podrían necesitar tiempo para familiarizarse con las funciones avanzadas e integraciones.",
      "Funciones Empresariales: Algunas funciones avanzadas están limitadas a planes empresariales, lo que puede no ser factible para equipos más pequeños o desarrolladores individuales."
    ],
    best_for_es: "Desarrolladores que buscan automatizar la generación de pruebas y revisión de código."
  },
  "CARPL.ai": {
    pros_es: [
      "Precisión Diagnóstica Mejorada: Al integrar IA, CARPL.ai ayuda a mejorar la precisión de los diagnósticos.",
      "Eficiencia de Tiempo: Optimiza los flujos de trabajo radiológicos, reduciendo significativamente el tiempo desde la imagen hasta el diagnóstico.",
      "Rentable: Reduce la necesidad de múltiples integraciones y simplifica los procesos de adquisición, disminuyendo los costos operativos.",
      "Soluciones Escalables: Ofrece infraestructura escalable que crece con las necesidades de la institución, asegurando usabilidad a largo plazo."
    ],
    cons_es: [
      "Complejidad en la Configuración Inicial: Las instituciones pueden enfrentar desafíos durante la fase de integración inicial debido a la naturaleza sofisticada de la tecnología.",
      "Dependencia del Soporte Técnico: Los usuarios pueden depender heavily del equipo de soporte de CARPL.ai para solución de problemas y optimizaciones.",
      "Curva de Aprendizaje: Hay una curva de aprendizaje asociada con aprovechar todas las capacidades de la plataforma."
    ],
    best_for_es: "Instituciones médicas y radiólogos que buscan mejorar la precisión diagnóstica y eficiencia en flujos de trabajo radiológicos."
  },
  "Mirror": {
    pros_es: [
      "Autoconocimiento Mejorado: Ofrece una comprensión más profunda de uno mismo, lo que puede llevar al crecimiento personal y relaciones mejoradas.",
      "Insights de Relaciones: Proporciona insights procesables sobre cómo mejorar la comunicación y conexión con otros.",
      "Interfaz Fácil de Usar: Diseñada para ser intuitiva, haciéndola accesible incluso para aquellos que no son expertos en tecnología.",
      "Guía Diaria: Entrega insights y sugerencias ongoing para apoyar el desarrollo personal continuo."
    ],
    cons_es: [
      "Limitación de iOS: Actualmente disponible solo en iOS, limitando la accesibilidad para usuarios de Android.",
      "Abrumador Inicial: La profundidad de información proporcionada puede ser abrumadora para nuevos usuarios al principio."
    ],
    best_for_es: "Individuos que buscan desarrollo personal y mejoras en relaciones a través de insights basados en IA."
  },
  "Google Cloud Vision AI": {
    pros_es: [
      "Escalabilidad: Capaz de procesar desde unas pocas imágenes hasta millones, gracias a la infraestructura robusta de Google Cloud.",
      "Facilidad de Uso: Interfaces fáciles de usar y una API REST simple lo hacen accesible para desarrolladores de todos los niveles.",
      "Versatilidad: Apto para varias industrias y casos de uso, desde retail y medios hasta atención médica y más.",
      "Mejora Continua: Se beneficia de la inversión continua de Google en IA y aprendizaje automático, asegurando capacidades de vanguardia."
    ],
    cons_es: [
      "Costos a Escala: Si bien hay un nivel gratuito disponible, el uso extensivo puede resultar en costos significativos, lo que podría ser una barrera para negocios pequeños o startups.",
      "Complejidad para Modelos Personalizados: Entrenar modelos personalizados puede requerir una curva de aprendizaje pronunciada, particularmente para usuarios sin formación en aprendizaje automático.",
      "Dependencia de Conectividad a Internet: Al ser un servicio basado en la nube, requiere una conexión a internet estable, lo que podría ser desafiante en áreas remotas."
    ],
    best_for_es: "Desarrolladores y empresas que necesitan análisis de imágenes a escala, desde detección de objetos hasta OCR y clasificación."
  },
  "Jupid": {
    pros_es: [
      "Memoria Persistente Verdadera: Mantiene contexto financiero a largo plazo, previniendo la deriva de categoría que a menudo aparece al usar chatbots genéricos para contabilidad.",
      "Cobertura de Extremo a Extremo: Combina contabilidad, formación de LLC y preparación de impuestos, reduciendo la necesidad de múltiples herramientas o complementos.",
      "Flujo de Trabajo Amigable con Móvil: Interacciones rápidas de 'tap to confirm' a través de apps de mensajería encajan naturalmente en cómo los operadores individuales ya trabajan.",
      "Salidas Amigables para Contadores: Produce datos limpios y estructurados e informes listos para impuestos que hacen la vida más fácil para contadores existentes y a menudo reducen horas facturables."
    ],
    cons_es: [
      "Enfoque Centrado en EE.UU.: Énfasis fuerte en bancos estadounidenses y Schedule C del IRS significa valor limitado para negocios fuera de EE.UU.",
      "La IA Aún Necesita Supervisión: Incluso con alta precisión de categorización se requiere revisión periódica, especialmente para casos límite y gastos personales o de negocios mezclados.",
      "Menos Apto para Entidades Complejas: Empresas más grandes con consolidaciones multi-entidad o flujos de trabajo GAAP de nicho pueden encontrar que el conjunto de características está inclinado hacia configuraciones de negocios más simples."
    ],
    best_for_es: "Operadores individuales y pequeños negocios en EE.UU. que buscan gestión financiera simplificada con IA."
  },
  "Elai.io": {
    pros_es: [
      "Eficiencia en Producción: Optimiza el proceso de creación de video, reduciendo significativamente el tiempo de concepto a finalización.",
      "Rentable: Elimina la necesidad de configuraciones de producción de video costosas o contratación de altavoces profesionales.",
      "No Requiere Habilidades Técnicas: Interfaz fácil de usar que cualquiera puede usar para crear videos profesionales.",
      "Soporte Multilingüe: Ofrece una amplia gama de idiomas, haciéndolo ideal para negocios globales para alcanzar una audiencia más amplia."
    ],
    cons_es: [
      "Control Creativo Limitado: Si bien las plantillas y avatares proporcionan facilidad de uso, pueden limitar la libertad creativa en comparación con la producción de video tradicional.",
      "Dependencia de Internet: Requiere una conexión a internet estable para acceder a todas las funciones y funcionalidades.",
      "Naturalidad de Voz: Si bien es avanzada, el motor de texto a voz puede no replicar completamente los matices de una voz humana."
    ],
    best_for_es: "Creación de contenido educativo, corporativo y de marketing con avatares de IA y video."
  },
  "Finch 3D": {
    pros_es: [
      "Creatividad Mejorada: Facilita la exploración de diversas opciones de diseño, inspirando a los arquitectos a empujar los límites creativos.",
      "Eficiencia de Tiempo: Reduce dramáticamente el tiempo requerido para iteraciones de diseño, permitiendo a los arquitectos producir diseños optimizados más rápido.",
      "Diseño Centrado en el Usuario: Ofrece una interfaz simple e intuitiva que es más fácil que papel y lápiz, manteniendo a los arquitectos en su flujo creativo.",
      "Integración Comprensiva: Soporta una amplia gama de herramientas de diseño existentes, eliminando barreras de entrada para usuarios."
    ],
    cons_es: [
      "Acceso por Invitación: Actualmente, Finch está disponible solo por invitación, lo que puede limitar el acceso inmediato para todos los usuarios interesados.",
      "Curva de Aprendizaje: Si bien es intuitivo, dominar el potencial completo de las funciones avanzadas de la herramienta puede requerir algo de aprendizaje inicial."
    ],
    best_for_es: "Arquitectos y diseñadores que buscan explorar opciones de diseño y optimizar sus flujos de trabajo de planificación."
  },
  "Regie": {
    pros_es: [
      "Mayor Generación de Leads: Automatiza procesos de descubrimiento y compromiso, aumentando la generación de leads.",
      "Eficiencia de Tiempo: Ahorra tiempo al automatizar tareas como redacción de emails y seguimientos.",
      "Personalización Mejorada: Genera contenido altamente personalizado que mejora las tasas de respuesta.",
      "Insights Basados en Datos: Usa analítica para refinar estrategias y priorizar leads de alta intención."
    ],
    cons_es: [
      "Configuración Compleja: Requiere configuración detallada para integrarse con sistemas existentes.",
      "Curva de Aprendizaje: Los nuevos usuarios pueden necesitar tiempo para familiarizarse con todas las funciones.",
      "Dependencia de la Calidad de Datos: La efectividad del contenido generado por IA depende de la calidad de los datos."
    ],
    best_for_es: "Equipos de ventas y marketing que buscan automatizar la generación de leads y personalización de outreach."
  },
  "iMean AI": {
    pros_es: [
      "Planificación Todo en Uno: Combina vuelos, hoteles e itinerarios en una interfaz de chat, reduciendo la sobrecarga de pestañas.",
      "Valor Fuerte: Acceso diario gratuito más un nivel premium económico suits tanto viajeros ocasionales como usuarios avanzados.",
      "Velocidad: Genera sugerencias personalizadas en segundos, lo cual es ideal para viajes de última hora o ideas rápidas de fin de semana.",
      "Personalización: Se ajusta al presupuesto, acompañantes y estilo de viaje, desde mochilero solo hasta lunas de miel de lujo.",
      "Amigable con Móvil: La experiencia web totalmente responsive significa que planificar en teléfonos, tablets o escritorio se siente natural."
    ],
    cons_es: [
      "Fragmentación del Flujo de Reservas: Los viajeros aún pueden necesitar completar reservaciones a través de sitios de terceros, creando pasos adicionales.",
      "Experiencia Primero en Web: La falta de una app móvil nativa dedicada puede disuadir a usuarios enfocados en apps.",
      "Limitaciones de IA: Las sugerencias dependen de la calidad de los datos, por lo que los usuarios aún necesitan verificar detalles como precios y disponibilidad."
    ],
    best_for_es: "Viajeros que buscan planificar viajes de manera integral combinando vuelos, hoteles e itinerarios en una sola interfaz conversacional."
  },
  "TradeOS AI": {
    pros_es: [
      "Automatización sin código para no programmers: La creación de estrategias a través de lenguaje natural reduce la barrera para traders que no programan.",
      "Escala el 'edge' personal a través de mercados: Permite que la lógica de un trader monitoree listas grandes y múltiples clases de activos simultáneamente.",
      "Acceso a datos profesional: Las integraciones de Mercado Abierto dan a traders individuales acceso a datos y señales estilo institucional.",
      "Ideal tanto para traders como para proveedores: Sirve a traders, pero también da a vendedores de datos y quants un canal de distribución y monetización."
    ],
    cons_es: [
      "Complejidad para principiantes: Traders verdaderamente nuevos pueden encontrar el diseño de agentes y la configuración de riesgo abrumadores a pesar de la interfaz sin código."
    ],
    best_for_es: "Traders independientes que quieren automatizar estrategias sin código y acceder a datos institucionales."
  },
  "Hear": {
    pros_es: [
      "Eficiencia Aumentada: Reduce el tiempo dedicado al análisis manual de llamadas, permitiendo más enfoque en actividades estratégicas.",
      "Reducción de Costos: Reduce los costos operativos al automatizar procesos complejos.",
      "Satisfacción del Cliente Mejorada: Mejora la calidad del servicio, llevando a mayores puntuaciones de satisfacción del cliente.",
      "Decisiones Basadas en Datos: Ofrece datos concretos para apoyar decisiones operativas, mejorando el rendimiento general."
    ],
    cons_es: [
      "Curva de Aprendizaje Inicial: Los nuevos usuarios pueden necesitar tiempo para adaptarse a las funciones y capacidades extensas.",
      "Dependencia de la Tecnología: Depende de la integración tecnológica, lo que puede ser desafiante para usuarios menos expertos en tecnología.",
      "Datos Históricos Limitados: Los nuevos usuarios pueden encontrar insights inmediatos limitados de datos históricos hasta que el sistema esté completamente operacional."
    ],
    best_for_es: "Equipos de soporte y operaciones que buscan analizar llamadas, mejorar servicio al cliente y tomar decisiones basadas en datos."
  },
  "Soroco": {
    pros_es: [
      "ROI Mejorado: Mejora la eficiencia del uso de software, llevando a mejor retorno de inversión.",
      "Mejora de la Experiencia de Usuario y Cliente: Contribuye a interacciones de usuario más efectivas y mayor satisfacción del cliente.",
      "IA Lider en la Industria: Aplica técnicas de aprendizaje profundo adaptadas a más de 20 industrias, con parámetros de datos extensos.",
      "Reconocimiento Premiado: Reconocido por analistas de la industria como Gartner y Forrester por excelencia en minería de procesos."
    ],
    cons_es: [
      "Complejidad en la Configuración Inicial: Puede requerir un proceso de implementación estructurado para la integración completa con sistemas existentes.",
      "Curva de Aprendizaje de Funciones Avanzadas: Los usuarios pueden necesitar tiempo para familiarizarse con las funciones analíticas comprensivas.",
      "Intensidad de Recursos: Las capacidades de procesamiento de datos de la herramienta pueden exigir recursos computacionales sustanciales."
    ],
    best_for_es: "Análisis de datos, inteligencia empresarial y analítica predictiva para optimización de procesos."
  },
  "Stylar": {
    pros_es: [
      "Experiencia de Usuario Intuitiva: Interfaz fácil de usar accesible para diseñadores de todos los niveles de habilidad.",
      "Control de Composición Avanzado: Capas de arrastrar y soltar intuitivas para diseños complejos.",
      "Capacidades de Diseño Versátiles: Desde estilos predefinidos hasta herramientas de boceto, Stylar atiende diversas necesidades de diseño.",
      "Integración Sin Interruptos: Se integra sin esfuerzo con flujos de trabajo de diseño existentes, mejorando la productividad."
    ],
    cons_es: [
      "Limitaciones de la Fase Beta: Puede encontrar errores ocasionales o funciones incompletas durante la beta.",
      "Curva de Aprendizaje: Dominar el rango completo de funciones puede tomar tiempo a pesar del diseño amigable.",
      "Integraciones de Terceros Limitadas: Aún no integrado con todas las plataformas de terceros."
    ],
    best_for_es: "Diseñadores que buscan una herramienta de diseño asisten por IA con composición avanzada y herramientas de boceto."
  },
  "Blend AI": {
    pros_es: [
      "Facilidad de Uso: Simplifica la gestión de anuncios, haciéndola accesible incluso para aquellos con experiencia limitada en publicidad.",
      "Eficiencia de Costos: Reduce la necesidad de tarifas costosas de agencia, permitiendo que más de su presupuesto vaya directamente a su gasto en anuncios.",
      "Segmentación Efectiva: Utiliza IA avanzada para segmentar y re-segmentar anuncios, aumentando la probabilidad de alcanzar a las audiencias más receptivas.",
      "Soluciones Escalables: Apto para negocios de varios tamaños, desde startups pequeñas hasta empresas grandes que buscan gastar más de $15,000 mensuales en anuncios."
    ],
    cons_es: [
      "Cobertura de Plataforma Limitada: Si bien soporta plataformas principales como Google y Facebook, plataformas emergentes como TikTok están etiquetadas como 'próximamente'.",
      "Enfoque Geográfico: Principalmente adaptado para usuarios en EE.UU. y Australia, lo que podría limitar la funcionalidad para usuarios en otras regiones.",
      "Funciones Complejas: Algunas funciones pueden requerir una curva de aprendizaje para usuarios completamente nuevos en publicidad digital."
    ],
    best_for_es: "Negocios que buscan gestionar y optimizar campañas publicitarias en múltiples plataformas con IA."
  },
  "Osum": {
    pros_es: [
      "Investigación de mercado detallada: Proporciona acceso a análisis profundos de negocios, competidores y tendencias del mercado.",
      "Toma de decisiones basada en datos: Ayuda a los usuarios a tomar decisiones informadas con datos verificables y fuentes confiables.",
      "Ahorro de tiempo: Automatiza la recopilación de datos que de otra manera requeriría investigación manual extensa.",
      "Interfaz fácil de usar: Diseñada para ser accesible para usuarios sin experiencia técnica."
    ],
    cons_es: [
      "Datos pueden requerir verificación: Como cualquier fuente de datos, se recomienda verificar información crítica.",
      "Cobertura geográfica limitada: Puede no tener datos tan profundos para todos los mercados y regiones."
    ],
    best_for_es: "Empresas, investigadores y analistas que necesitan información de mercado detallada y análisis de competencia."
  }
};

async function main() {
  const { data } = await supabase
    .from("tools")
    .select("id,name,pros_es,cons_es,best_for_es")
    .limit(30);

  let updated = 0;
  let errors = 0;

  for (const t of data || []) {
    const trans = translations[t.name];
    if (!trans) {
      console.log("No translation for:", t.name);
      continue;
    }

    const { error } = await supabase
      .from("tools")
      .update({
        pros_es: trans.pros_es,
        cons_es: trans.cons_es,
        best_for_es: trans.best_for_es
      })
      .eq("id", t.id);

    if (error) {
      console.log("Error updating", t.name, ":", error.message);
      errors++;
    } else {
      updated++;
    }
  }

  console.log("=== RESULTADOS ===");
  console.log("Herramientas actualizadas:", updated);
  console.log("Errores:", errors);
}

main().catch(e => { console.error(e); process.exit(1); });
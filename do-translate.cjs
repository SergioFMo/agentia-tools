#!/usr/bin/env node
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '/Volumes/Synaptia Storage/synaptia-projects-smb/agentia-tools/frontend/.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const translations = [
  {
    "id": "69240ce3-6751-4117-8488-ebd827e15dcc",
    "description_es": "Ascend.io es una plataforma de ingeniería de datos nativos de IA de vanguardia que simplifica el complejo mundo de la gestión de datos. Con sus agentes impulsados por IA, Ascend.io permite a los equipos de datos construir, automatizar y monitorear pipelines de datos de manera eficiente. La plataforma está diseñada para ingenieros y analistas de datos que buscan optimizar sus flujos de trabajo manteniendo una gobernanza y observabilidad de datos de alta calidad.",
    "features_es": [
      "Ingeniería de Datos Nativos de IA: Utiliza agentes de IA para asistir en codificación, documentación y resolución de problemas, haciendo que las tareas de ingeniería de datos sean más rápidas y eficientes.",
      "Ingesta y Transformación de Datos: Se conecta a cualquier fuente de datos y utiliza SQL o Python para dar forma a los datos según sea necesario.",
      "Orquestación y Automatización: Automatiza flujos de trabajo complejos con déclencheur basados en eventos, asegurando que los pipelines de datos sean eficientes y responsivos.",
      "Observabilidad de Datos: Proporciona información en tiempo real e histórica sobre los pipelines de datos, ayudando a los equipos a monitorear y optimizar el rendimiento sin problemas.",
      "Productividad Mejorada: Los usuarios reportan hasta un aumento de 7 veces en la productividad del equipo debido a la automatización y asistencia de IA.",
      "Reducción de Costos: Reduce significativamente los costos de procesamiento de datos, con algunos usuarios experimentando una reducción del 83%.",
      "Incorporación Rápida: Los equipos pueden comenzar a ejecutar pipelines de producción en menos de una semana, gracias a la incorporación guiada y la configuración impulsada por IA.",
      "Escalable y Flexible: Adecuado tanto para startups como para grandes empresas, ofreciendo escalabilidad y adaptabilidad a diversas necesidades empresariales.",
      "Curva de Aprendizaje Inicial: Aunque la plataforma es intuitiva, los usuarios pueden necesitar tiempo para aprovechar plenamente sus funciones avanzadas.",
      "Complejidad de Precios: El modelo de precios basado en créditos puede resultar confuso para nuevos usuarios que no estén familiarizados con esta estructura."
    ]
  },
  {
    "id": "694cfa15-b7b3-467d-9191-fba192872322",
    "description_es": "TradeOS AI se centra en convertir la propia lógica e intuición de un trader en agentes autónomos disponibles 24/7 que vigilan los mercados, analizan señales y actúan según reglas descritas en lenguaje natural. En lugar de codificar estrategias manualmente, los traders describen patrones, condiciones y preferencias de riesgo en inglés sencillo, y los modelos de IA del sistema los traducen en motores de decisión ejecutables. Al funcionar sobre datos e infraestructura de grado profesional, busca proporcionar a traders minoristas y profesionales automatización estilo institucional y flujos de trabajo \"agénticos\" sin escribir código.",
    "features_es": [
      "Constructor de Estrategias en Lenguaje Natural: Describe patrones de gráficos, señales y condiciones en lenguaje cotidiano que la IA convierte en agentes de trading ejecutables.",
      "Análisis Técnico Multimodal: Utiliza IA para interpretar estructuras de velas, tendencias y formaciones de gráficos en acciones, forex, materias primas y cripto.",
      "Agentes Autónomos 24/7: Los agentes escanean continuamente miles de activos, monitorean condiciones y pueden activar alertas o lógica de ejecución las 24 horas.",
      "Mercado Abierto Unificado para Datos: Integra feeds de datos profesionales, modelos cuantitativos y servicios de terceros a través de la infraestructura de mercado abierto de TradeOS.",
      "Protección de Riesgo y Controles de Ejecución: Protecciones incorporadas ante cambios de volatilidad y regímenes de mercado, además de un mecanismo de Prueba de Entrega para reducir preocupaciones de riesgo de proveedor y modelo.",
      "Automatización Sin Código para No Programadores: La creación de estrategias mediante lenguaje natural reduce la barrera para traders que no saben programar.",
      "Escala el \"Edge\" Personal en Mercados: Permite que la lógica de un trader monitoree listas de seguimiento grandes y múltiples clases de activos simultáneamente.",
      "Acceso a Datos Profesionales: Las integraciones del Mercado Abierto dan a traders individuales acceso a datos y señales estilo institucional.",
      "Ideal para Traders y Proveedores: Sirve a traders, pero también ofrece a vendedores de datos y quants un canal de distribución y monetización.",
      "Complejidad para Principiantes: Los traders realmente nuevos pueden encontrar el diseño de agentes y la configuración de riesgo abrumadores a pesar de la interfaz sin código."
    ]
  },
  {
    "id": "699f547e-8128-418d-824f-e7f1a6bcc80a",
    "description_es": "Moonbeam es un asistente de escritura con IA de vanguardia que ha sido diseñado con un enfoque específico en la creación de contenido de formato largo. A diferencia de otras herramientas de IA que pueden perder coherencia en textos extendidos, Moonbeam está diseñado para mantener narrativas significativas, asegurando que ensayos, historias, artículos, blogs y otros escritos de formato largo no solo sean coherentes sino también atractivos y relevantes. Se destaca en el espacio de escritura con IA por su capacidad de transformar ideas en bruto en esquemas estructurados y luego en párrafos pulidos, lo que lo convierte en una herramienta indispensable para escritores que luchan con la organización o sufren del temido bloqueo del escritor.",
    "features_es": [
      "Chat Inteligente con Integración de GPT-4: Ofrece retroalimentación en tiempo real y edición de precisión durante el proceso de escritura.",
      "Creación de Clusters de Contenido: Genera múltiples ideas y esquemas de contenido a partir de una única indicación o palabra clave.",
      "Editor de Texto Avanzado: Incluye funciones como parafraseo, integración de medios ricos y compartir borradores públicos.",
      "Modo de Colaboración: Permite trabajo en equipo fluido en documentos, mejorando la experiencia de escritura colaborativa.",
      "Generador de Estilos Personalizados: Permite escribir en varios estilos, imitando a autores famosos, comediantes o incluso raperos.",
      "Escritura Mejorada de Formato Largo: Diseñado específicamente para contenido extendido, Moonbeam asegura que tus narrativas largas se mantengan en camino.",
      "Eficiencia: El Chat Inteligente y los Clusters de Contenido reducen significativamente el tiempo dedicado a llover ideas y organizar conceptos.",
      "Fácil de Usar: El editor de texto avanzado es intuitivo, facilitando su uso tanto para escritores novatos como experimentados.",
      "Versatilidad: El Generador de Estilos Personalizados despierta la creatividad, permitiendo una gama diversa de estilos de escritura.",
      "Curva de Aprendizaje: Los nuevos usuarios pueden necesitar tiempo para explorar y utilizar plenamente todas las funciones avanzadas."
    ]
  },
  {
    "id": "69b90fbb-be4b-4490-a998-0785e0362c16",
    "description_es": "GPTConsole es una herramienta de IA de vanguardia diseñada para revolucionar la forma en que los desarrolladores interactúan con la inteligencia artificial. Esta plataforma está dedicada a crear, compartir y monetizar agentes de IA, ofreciendo trabajadores de IA especializados que no solo proporcionan información sino que también realizan tareas durante períodos prolongados. Con su enfoque en simplificar procesos complejos de desarrollo de agentes de IA —como encadenamiento de eventos, gestión del ciclo de vida y manejo de memoria— GPTConsole permite a los desarrolladores concentrarse en establecer objetivos de los agentes. Esta herramienta está particularmente adaptada para desarrolladores que buscan generar aplicaciones listas para producción, construir funciones para aplicaciones existentes e incluso crear dibujos animados animados.",
    "features_es": [
      "Agentes de IA para Tareas Prácticas: GPTConsole proporciona agentes de IA especializados como Pixie, Chip y Doodle, cada uno diseñado para manejar tareas específicas y automatizadas como construir aplicaciones web, revisar código y generar imágenes animadas.",
      "Plataforma Enfocada en Desarrolladores: Construida por desarrolladores para desarrolladores, GPTConsole ofrece una herramienta CLI accesible a través de npm o yarn, permitiendo integración fluida y acceso directo por línea de comandos a los agentes de IA.",
      "Herramientas Completas de SDK y API: La plataforma incluye un SDK y API para gestionar las complejidades del desarrollo de agentes de IA, permitiendo a los desarrolladores concentrarse en los objetivos de los agentes sin preocuparse por las complejidades del backend.",
      "Infraestructura de Datos Flexible: La infraestructura de datos de GPTConsole soporta una gestión eficiente del ciclo de vida de los agentes de IA, asegurando que los agentes puedan realizar tareas de forma continua y efectiva.",
      "Soluciones de IA Personalizables: Los desarrolladores pueden adaptar los agentes de IA a necesidades empresariales específicas, mejorando la productividad e innovación.",
      "Integración Sin Fisuras: Se integra fácilmente con bases de código y flujos de trabajo de desarrolladores existentes, particularmente a través de herramientas como Chip que interactúan con repositorios de GitHub.",
      "Precios Económico: Ofrece un modelo de precios flexible, incluyendo créditos gratuitos al registrarse y opciones de pago por uso, haciéndolo accesible para diversos presupuestos.",
      "Comunidad y Soporte: Respaldada por una comunidad de más de 5000 desarrolladores, GPTConsole proporciona soporte robusto y recursos para los usuarios.",
      "Curva de Aprendizaje Inicial: Los nuevos usuarios pueden necesitar tiempo para familiarizarse con todas las capacidades de la herramienta y las opciones de integración.",
      "Limitado a Uso para Desarrolladores: Diseñado principalmente para desarrolladores, lo cual puede no ser adecuado para usuarios de perfiles no técnicos."
    ]
  },
  {
    "id": "69cdb390-8041-436a-b9ff-f56b1fc1fe4f",
    "description_es": "Pitch Monster es un software de capacitación de juegos de rol de ventas impulsado por IA de vanguardia diseñado para mejorar el rendimiento de los equipos de ventas. Al simular escenarios de ventas de la vida real, Pitch Monster permite a los representantes de ventas practicar y perfeccionar sus técnicas de venta en un entorno controlado rico en retroalimentación. Esta herramienta es particularmente beneficiosa para organizaciones que buscan aumentar el cierre de negocios, mejorar la preparación para ventas y acelerar el proceso de incorporación de nuevo personal de ventas.",
    "features_es": [
      "Juegos de Rol Impulsados por IA: Simula varios escenarios de ventas incluyendo llamadas en frío, reuniones de descubrimiento y demos de productos, adaptados para reflejar interacciones de la vida real.",
      "Retroalimentación Personalizada: Utiliza IA para proporcionar retroalimentación instantánea y personalizada sobre pitches de ventas, ayudando a los representantes a mejorar sus habilidades de comunicación y tácticas de venta.",
      "Escenarios de Juegos de Rol Personalizables: Ofrece una biblioteca de escenarios de juegos de rol listos para usar y la capacidad de crear escenarios personalizados que coincidan con necesidades empresariales específicas.",
      "Tarjetas de Puntuación con IA Integradas: Evalúa automáticamente los desempeños usando tarjetas de puntuación generadas por IA, facilitando que los gerentes evalúen y guíen a sus equipos.",
      "Rendimiento de Ventas Mejorado: Demostrado aumentar el rendimiento del equipo de ventas en un promedio del 37%.",
      "Incorporación Más Rápida: Reduce el tiempo de incorporación de nuevos representantes de ventas hasta en un 30%, permitiéndoles contribuir a los objetivos del equipo más pronto.",
      "Capacitación Escalable: Ya sea 10 o 10,000 juegos de rol, la plataforma escala sin problemas, proporcionando retroalimentación consistente en todas las sesiones.",
      "Mayor Compromiso: Funciones como tableros de líderes y competencia entre representantes aumentan el compromiso y la motivación dentro de los equipos de ventas.",
      "Curva de Aprendizaje: Los nuevos usuarios pueden requerir algo de tiempo para familiarizarse con las funciones y capacidades del sistema.",
      "Dependencia de la Tecnología: Como plataforma impulsada por tecnología, su efectividad depende de la configuración tecnológica y la conectividad del usuario.",
      "Funcionalidad Offline Limitada: Principalmente una herramienta en línea, lo cual podría limitar la accesibilidad para usuarios sin acceso constante a internet.",
      "Empresas SaaS B2B de Mercado Medio: Utilizando la herramienta para capacitar representantes de ventas e integrar con stacks tecnológicos de ventas existentes.",
      "Equipos de Ventas Grandes: Más de 100 SDRs usan Pitch Monster para realizar juegos de rol remotos y mejorar las tasas de reserva.",
      "Líderes de Habilitación de Ventas: Emplean la plataforma para incorporación eficiente y capacitación de ventas continua.",
      "Programas de Capacitación Corporativa: Incorporan juegos de rol impulsados por IA en su currículo para proporcionar experiencias de aprendizaje prácticas."
    ]
  },
  {
    "id": "69d73f31-8fa2-438c-8bd9-f5eb317f2d3c",
    "description_es": "El Generador de Sitio Web con IA de HubSpot es una herramienta de vanguardia diseñada para transformar la forma en que las empresas construyen su presencia en línea. Utiliza inteligencia artificial para simplificar el proceso de crear un sitio web de una sola página mediante indicaciones intuitivas. Esta herramienta es particularmente beneficiosa para startups y pequeñas empresas que buscan establecer su huella digital sin necesidad de conocimientos extensos de programación. Al automatizar los aspectos intensivos en trabajo del diseño web, el Generador de Sitio Web con IA de HubSpot permite a los usuarios concentrarse en lo que realmente importa—hacer crecer su negocio.",
    "features_es": [
      "Diseño Impulsado por IA: Genera un sitio web personalizado basado en las entradas del usuario, reduciendo la necesidad de codificación manual.",
      "Herramientas de Edición Sin Código: Ofrece funcionalidad de arrastrar y soltar para una personalización fácil del sitio web.",
      "Integración con la Plataforma HubSpot: Se conecta sin problemas con el conjunto de herramientas de marketing, ventas y servicio al cliente de HubSpot.",
      "Conexión de Dominio Personalizado: Permite a los usuarios conectar su propio dominio sin costo adicional.",
      "Configuración Rápida: Los usuarios pueden crear un sitio web en minutos respondiendo a algunas indicaciones simples.",
      "Económico: La herramienta está disponible gratis, haciéndola accesible para empresas con presupuestos limitados.",
      "Fácil de Usar: La interfaz sin código es ideal para usuarios con poca o ninguna experiencia técnica.",
      "Escalabilidad: Escala y mejora fácilmente tu sitio web a medida que tu negocio crece.",
      "Soporte de Idiomas Limitado: Disponible solo en inglés, lo cual podría restringir a usuarios que no hablan inglés.",
      "Propietarios de Pequeños Negocios: Construyendo su primera presencia en línea con facilidad."
    ]
  },
  {
    "id": "6a52ad1e-3edb-425f-8a25-4f03ddfa25d8",
    "description_es": "Trickle es una herramienta de IA innovadora diseñada para revolucionar la forma en que se construyen sitios web, aplicaciones de IA y formularios. Al optimizar el proceso de creación, permite a los usuarios construir activos digitales impresionantes con notable facilidad. Diseñado tanto para creadores novatos como para desarrolladores experimentados, Trickle simplifica tareas complejas con sus innovadoras funcionalidades impulsadas por IA, haciéndolo una solución ideal para cualquiera que busque mejorar su presencia digital de manera eficiente.",
    "features_es": [
      "Creación de Web Impulsada por IA: Trickle ofrece una solución todo en uno para construir sitios web impulsados por IA con capacidades incorporadas, eliminando la necesidad de integraciones adicionales.",
      "Gestión Seamless de Datos: Incluye una base de datos incorporada para el almacenamiento y gestión sin esfuerzo de datos recopilados de sitios web, optimizando los procesos de adquisición de clientes.",
      "Flexibilidad de Diseño: Los usuarios pueden cambiar fácilmente entre varios temas de UI y UX, elevando la calidad estética de sus proyectos con mínimo esfuerzo.",
      "Gestión Simplificada de Hosting: Trickle permite la gestión fácil del hosting de sitios web y dominios personalizados desde una sola plataforma, eliminando la necesidad de servicios de terceros.",
      "Eficiencia de Tiempo: Reduce significativamente el tiempo requerido para crear y desplegar proyectos web.",
      "Interfaz Fácil de Usar: El diseño intuitivo lo hace accesible para usuarios de todos los niveles de habilidad.",
      "Costo-Efectivo: Al consolidar múltiples funcionalidades en una sola herramienta, reduce la necesidad de servicios adicionales.",
      "Integración Innovadora de IA: Ofrece capacidades avanzadas de IA directamente integradas, mejorando la funcionalidad de los proyectos sin configuración adicional.",
      "Curva de Aprendizaje Inicial: Los usuarios pueden necesitar algo de tiempo para explorar y utilizar plenamente todas las funciones.",
      "Personalización Limitada para Usuarios Avanzados: Aunque versátil, desarrolladores muy experimentados podrían encontrar las opciones de personalización algo limitadas."
    ]
  },
  {
    "id": "6a6d492b-0946-4791-80aa-af3ace9e9144",
    "description_es": "Audioread es una herramienta de IA innovadora diseñada para transformar contenido escrito en formato de audio, haciéndola accesible para usuarios que prefieren escuchar en lugar de leer. Ya sean artículos, PDFs o correos electrónicos, Audioread te permite escuchar contenido directamente en tu navegador o a través de tu aplicación de podcast favorita. Esta herramienta es perfecta para personas que quieren optimizar su tiempo consumiendo contenido escrito de manera audible, ya sea通勤, haciendo ejercicio o multitarea.",
    "features_es": [
      "Conversión de Texto a Voz: Audioread convierte varios formatos de texto, incluyendo artículos, PDFs y correos electrónicos, en audio de alta calidad.",
      "Integración con Navegador y Podcasts: Los usuarios pueden escuchar contenido sin problemas en su navegador o a través de aplicaciones de podcasts populares.",
      "Voces Personalizables: Ofrece una selección de voces para personalizar la experiencia de escucha.",
      "Soporte Multiplataforma: Compatible con múltiples dispositivos, permitiendo a los usuarios acceder a su contenido de audio en cualquier lugar.",
      "Eficiencia de Tiempo: Permite a los usuarios absorber contenido durante actividades como通勤 o ejercicio.",
      "Interfaz Fácil de Usar: El diseño intuitivo facilita convertir y escuchar contenido.",
      "Compatibilidad con Contenido Diverso: Soporta una amplia gama de formatos de texto, mejorando su versatilidad.",
      "Opciones de Escucha Flexibles: Proporciona escucha basada en navegador y en aplicaciones de podcasts, catering a diferentes preferencias.",
      "Configuración Inicial Requerida: Los usuarios necesitan configurar ajustes e integraciones inicialmente.",
      "Funciones Gratuitas Limitadas: Algunas funciones avanzadas pueden requerir una suscripción de pago."
    ]
  },
  {
    "id": "6aec196f-dfd7-45ad-958d-e4abae4d7764",
    "description_es": "Mumble Note es tu tomada de notas de voz con IA de referencia, diseñada para transformar palabras habladas en notas estructuradas, tareas y resultados al instante. Ya sea capturando detalles de reuniones, lluvia de ideas o tomando notas rápidas, Mumble Note simplifica el proceso, haciéndolo ideal para profesionales y creativos que prosperan con eficiencia e innovación.",
    "features_es": [
      "Transcripciones Impulsadas por IA: Convierte grabaciones de voz en resúmenes de texto completos, con elementos de acción y seguimientos incluidos.",
      "Automatización de Tareas: Identifica y organiza automáticamente las tareas pendientes de tus pensamientos hablados.",
      "Captura de Notas Multi-Formato: Integra sin problemas texto, imágenes y entradas de voz en una sola nota.",
      "Soporte de Idiomas: Transcribe o traduce notas en más de 40 idiomas, expandiendo su utilidad entre equipos globales.",
      "Toma de Notas Instantánea: Captura y convierte voz a texto rápidamente, reduciendo el tiempo de toma de notas manual.",
      "Productividad Mejorada: Los resúmenes y listas de tareas automáticamente generados optimizan la gestión del flujo de trabajo.",
      "Diseño con Privacidad Primero: Asegura que todas las notas se procesen de forma segura con encriptación, salvaguardando información sensible.",
      "Disponibilidad Multiplataforma: Accede a Mumble Note a través de iOS y Apple Watch para tomar notas en movimiento.",
      "Limitación de Plataforma: Actualmente disponible solo en iOS, limitando la accesibilidad para usuarios de Android.",
      "Configuración Inicial: Puede requerir algo de tiempo para personalizar y enseñarle a Mumble Note jerga o términos específicos.",
      "Ejecutivos de Negocios: Confiando en Mumble Note para resúmenes eficientes de reuniones y gestión de tareas.",
      "Creadores de Contenido: Utilizando la herramienta para captura rápida de ideas y planificación de contenido.",
      "Estudiantes y Educadores: Empleando Mumble Note para notas de conferencias e insights educativos.",
      "Startups Tech: Adoptándola para sesiones de lluvia de ideas y planificación de proyectos.",
      "Casos de Uso No Comunes: Usada por podcasters para transcribir episodios; Empleada por padres ocupados para capturar historias familiares."
    ]
  },
  {
    "id": "6b39e199-1937-479a-81c0-af1031921774",
    "description_es": "En el panorama en constante evolución de la narrativa digital, Talefy emerge como un faro para entusiastas de las historias y creadores por igual. En su esencia, Talefy está dedicada a revolucionar la forma en que se cuentan y experimentan las historias en línea. Con un enfoque en narrativas interactivas que abarcan géneros desde romance hasta ciencia ficción, esta plataforma ofrece una combinación única de narración de historias y compromiso del usuario. Diseñado para escritores, lectores y soñadores, Talefy simplifica el viaje desde la concepción hasta el consumo, haciendo de cada historia una aventura tanto inmersiva como cautivadora.",
    "features_es": [
      "Selección Diversa de Géneros: Catering a una amplia gama de preferencias con historias en romance, slice of life, thriller, fantasía, ciencia ficción y acción.",
      "Narrativa Interactiva: Involucra a los usuarios con modos de \"Jugar Historia\", permitiendo elecciones personalizadas que dan forma a la dirección de la narrativa.",
      "Funcionalidad de Ilustración de Historias: Mejora la experiencia de lectura con elementos visuales, dando vida a los relatos.",
      "Compromiso Comunitario: Ofrece una comunidad de Discord para que los usuarios se conecten, compartan y descubran nuevas historias juntos.",
      "Programa de Afiliados: Proporciona una oportunidad para que los usuarios obtengan recompensas financieras al compartir la magia de Talefy y hacer crecer su comunidad.",
      "Compromiso a Través de la Elección: Da a los lectores control sobre los resultados de las historias, aumentando el compromiso y la inversión.",
      "Apelación Visual: Las ilustraciones de historias añaden profundidad y atractivo, enriqueciendo la experiencia narrativa.",
      "Variedad de Géneros: Asegura que hay algo para todos, desde aventuras llenas de acción hasta romances conmovedores.",
      "Soporte Comunitario: La comunidad de Discord fomenta conexiones entre usuarios, mejorando la experiencia general con insights y descubrimientos compartidos.",
      "Limitaciones de Beta: Al estar en beta, algunas funciones pueden estar en desarrollo, afectando la experiencia del usuario."
    ]
  },
  {
    "id": "6b884cee-a28f-4907-8af3-0f20763c246f",
    "description_es": "SEOWriting AI es una herramienta innovadora diseñada para revolucionar la creación de contenido, particularmente en el ámbito de artículos optimizados para SEO. Esta herramienta impulsada por IA atiende a blogueros, profesionales de marketing y empresas que buscan mejorar su presencia en línea con mínimo esfuerzo. Al ofrecer funcionalidades como la creación de publicaciones de blog con un clic y generación de contenido de afiliados, SEOWriting AI simplifica el proceso de producir contenido de alta calidad y optimizado para SEO en múltiples idiomas.",
    "features_es": [
      "Generación de artículos con 1 clic: Genera rápidamente artículos optimizados para SEO, publicaciones de blog y copias de marketing con un solo clic, simplificando el proceso de creación de contenido.",
      "Soporte multilingüe: Crea contenido en 48 idiomas, lo que lo hace ideal para una audiencia global.",
      "Generación de imágenes con IA: Genera automáticamente imágenes relevantes para acompañar tus artículos, mejorando el atractivo visual.",
      "Integración con WordPress: Publica automáticamente contenido en tu sitio WordPress sin complicaciones, ahorrando tiempo y esfuerzo en la gestión de tu blog.",
      "Eficiencia de tiempo: Genera más de 1000 artículos en horas, reduciendo significativamente el tiempo dedicado a la creación de contenido.",
      "Alta conversión: Adapta el contenido para que sea no solo único sino también altamente convertidor, ayudando en el éxito del marketing.",
      "Optimización SEO: Las herramientas SEO integradas ayudan a posicionar el contenido para palabras clave valiosas, aumentando la visibilidad.",
      "Interfaz amigable: El diseño simple permite una navegación fácil y creación de contenido sin conocimientos técnicos extensos.",
      "Curva de aprendizaje: Los nuevos usuarios pueden necesitar tiempo para aprovechar completamente las funciones avanzadas, a pesar de su diseño fácil de usar.",
      "Personalización limitada: Si bien es efectiva, las opciones de personalización para el estilo y tono del contenido pueden ser limitadas en comparación con la escritura manual."
    ]
  },
  {
    "id": "6ba88fdf-8f82-4404-b771-44f85eb586e7",
    "description_es": "Respan se enfoca en ingeniería de LLM, proporcionando a los equipos una puerta de enlace central y una capa de trazado para aplicaciones de IA. Dirige el tráfico hacia proveedores como OpenAI, Anthropic, Google Gemini, AI21 Labs y AssemblyAI, y luego rastrea tokens, costos, latencia y tasas de error en una sola vista. Al combinar el registro basado en puerta de enlace con un SDK de trazado OpenTelemetry, permite a los ingenieros inspeccionar flujos de trabajo completos de agentes, desde tareas de alto nivel hasta llamadas individuales de modelos.",
    "features_es": [
      "Puerta de enlace LLM unificada: Dirige solicitudes a través de una URL base mientras elige modelos entre múltiples proveedores y herramientas de IA.",
      "Análisis de tokens, costos y latencia: Los paneles muestran el uso de tokens, costo por solicitud, distribuciones de latencia y tasas de error en todas las llamadas.",
      "SDK de trazado con decoradores: El SDK basado en OpenTelemetry para Python y JavaScript utiliza decoradores como @workflow y @task para capturar trazados de extremo a extremo, adjuntando automáticamente llamadas LLM.",
      "Metadatos de atribución ricos: Atributos como customer_identifier, trace_group_identifier y metadatos personalizados ayudan a los equipos a segmentar métricas por usuario, proyecto, experimento o entorno.",
      "Modos de registro flexibles: Los equipos pueden redirigir el tráfico a través de la puerta de enlace cambiando la URL base o registrar solicitudes de forma asíncrona a través de un endpoint de registro dedicado.",
      "Observabilidad sólida de LLM: Los análisis detallados facilitan enormemente la comprensión de dónde se gastan los tokens, el tiempo y los errores.",
      "Rutas de integración rápidas: Muchas pilas solo necesitan un cambio de URL base o algunos decoradores para comenzar a emitir trazados.",
      "Flexibilidad de proveedores: El soporte para varios proveedores de modelos y APIs de speech-to-text se adapta a equipos que les gusta experimentar.",
      "Modelo de trazado amigable para agentes: Conceptos como flujos de trabajo, tareas, agentes y herramientas se alinean bien con arquitecturas de agentes modernas.",
      "Requiere cambios de enrutamiento: Las aplicaciones deben adoptar la puerta de enlace o el SDK, lo que puede resultar pesado para prototipos muy simples."
    ]
  },
  {
    "id": "6baa8c27-5519-418d-82cd-9ac38b279736",
    "description_es": "Taja AI emerge como una plataforma innovadora diseñada para impulsar la presencia de los creadores de contenido en YouTube. Es una herramienta sofisticada de IA que se especializa en optimizar metadatos de video para canales de YouTube, asegurando que los videos sean amigables con el algoritmo y tengan mayores posibilidades de lograr engagement orgánico. La plataforma ofrece un conjunto de funciones, incluyendo generación de títulos, optimización SEO, creación de capítulos y más, diseñadas para ahorrar tiempo a los creadores y mejorar su audiencia.",
    "features_es": [
      "Creación de títulos instantáneos: Genera títulos atractivos que se alinean con el algoritmo de YouTube, potencialmente ahorrando horas de trabajo.",
      "Optimización SEO: Maneja la investigación de SEO y genera descripciones y etiquetas ricas en palabras clave para una mejor visibilidad.",
      "Generación de capítulos y miniaturas: Segmenta automáticamente los videos en capítulos y sugiere imágenes en miniatura.",
      "Analíticas en tiempo real: Proporciona consejos continuos y análisis de rendimiento para mejorar continuamente el engagement del video.",
      "Soporte multilingüe: Accomoda una amplia gama de idiomas, ampliando el alcance de los creadores de contenido a nivel global.",
      "Ahorro de tiempo: Automatiza varios aspectos de la publicación de videos, ahorrando a los creadores un promedio de 43 minutos por video.",
      "Mayor alcance: Optimiza metadatos para un mejor posicionamiento en el algoritmo, lo que lleva a un aumento reportado del 87% en el alcance orgánico.",
      "Interfaz amigable: Diseño intuitivo que simplifica el proceso de optimización para los creadores.",
      "Mejora continua: Ofrece sugerencias para actualizar videos antiguos y planificar contenido futuro.",
      "Limitaciones de nicho: Actualmente sirve mejor a canales con comentarios; puede no ser ideal para canales de música o gaming con poca o ninguna transcripción."
    ]
  },
  {
    "id": "6bb60964-6bb0-4781-81dd-6d80e2989c3a",
    "description_es": "Taplio es una herramienta dinámica e innovadora creada específicamente para usuarios de LinkedIn que quieren impulsar su marca personal y maximizar su presencia en la plataforma. Con una robusta suite de funciones impulsadas por inteligencia artificial avanzada, Taplio proporciona herramientas para crear contenido convincente, programar publicaciones eficientemente, interactuar efectivamente con su red y analizar estadísticas de LinkedIn. Esta herramienta es invaluable para profesionales del marketing, emprendedores y profesionales que buscan refinar sus estrategias de LinkedIn a través de automatización que ahorra tiempo y análisis perspicaces.",
    "features_es": [
      "Creación de contenido impulsada por IA: Taplio ofrece asistencia para generar publicaciones y carruseles atractivos de LinkedIn, basándose en una vasta base de datos de contenido viral para inspiración.",
      "Programación eficiente: Los usuarios pueden programar sus publicaciones con facilidad, asegurando una presencia en línea consistente sin necesidad de iniciar sesión y publicar manualmente cada día.",
      "Generación de prospectos y networking: La herramienta ayuda a expandir la red de LinkedIn de los usuarios al encontrar y nurture leads, y convertir interacciones en relaciones significativas.",
      "Analíticas detalladas: Taplio proporciona información completa sobre estadísticas de LinkedIn, ayudando a los usuarios a entender el impacto de su contenido y refinar sus estrategias.",
      "Extensión de Chrome: La extensión Taplio X Chrome permite a los usuarios acceder a sus analíticas de LinkedIn directamente en la plataforma, identificar contenido destacado y gather inspirations.",
      "Automatización que ahorra tiempo: Agiliza la creación de contenido y la programación, permitiendo a los usuarios mantener una presencia activa en LinkedIn con mínimo esfuerzo.",
      "Información accionable: Ofrece análisis valiosos para guiar la estrategia de contenido y las tácticas de engagement.",
      "Interacción mejorada: Funciones como mensajería masiva y herramientas de comentarios ayudan a los usuarios a interactuar efectivamente con su audiencia.",
      "Crecimiento de marca personal: Diseñado específicamente para el desarrollo de marca personal en LinkedIn, haciéndolo muy relevante para usuarios enfocados en este objetivo.",
      "Específico de la plataforma: Limitado a LinkedIn, lo que significa que los usuarios que buscan una herramienta multiplataforma podrían necesitar software adicional."
    ]
  },
  {
    "id": "6bd60d1e-799c-477a-b4d4-0449597949ce",
    "description_es": "Assert AI ha emergido como un faro en el ámbito de la tecnología de visión por computadora. Posicionada como una empresa de visión por computadora de vanguardia, Assert AI se especializa en transformar cámaras estándar en observadores inteligentes capaces de realizar tareas visuales complejas de forma casi autónoma. Ya sea para almacenamiento, transporte o atención médica, Assert AI está diseñado para mejorar la eficiencia operativa y la toma de decisiones a través de insights poderosos impulsados por IA.",
    "features_es": [
      "Procesamiento en tiempo real: Assert AI sobresale en el procesamiento de datos visuales en tiempo real, permitiendo respuestas y acciones inmediatas basadas en señales visuales.",
      "Precisión algorítmica avanzada: Utiliza algoritmos de aprendizaje profundo para garantizar alta precisión en la detección de objetos, eventos y anomalías.",
      "Soluciones escalables: Diseñado para satisfacer diversas industrias, incluyendo retail, atención médica y manufactura, demostrando su versatilidad y adaptabilidad.",
      "Interfaz amigable: A pesar de la tecnología compleja subyacente, Assert AI ofrece una interfaz intuitiva que simplifica la interacción y gestión del usuario.",
      "Vigilancia mejorada: Automatiza y mejora las capacidades de vigilancia, reduciendo la necesidad de supervisión humana constante.",
      "Eficiencia operativa: Mejora la eficiencia al automatizar tareas rutinarias y monótonas, permitiendo que los trabajadores humanos se enfoquen en actividades más estratégicas.",
      "Reducción de costos: Reduce significativamente los costos operativos al minimizar errores y acelerar procesos.",
      "Insights basados en datos: Ofrece insights accionables al analizar datos visuales, lo cual puede ser pivotal para la toma de decisiones estratégicas.",
      "Complejidad en integración: Algunos usuarios pueden encontrar el proceso de integración con sistemas existentes un poco complejo.",
      "Inversión inicial alta: El costo inicial puede ser alto, considerando la tecnología avanzada y la personalización involucrada.",
      "Curva de aprendizaje: Requiere un cierto nivel de competencia técnica para aprovechar al máximo sus capacidades.",
      "Empresas de almacenamiento y logística: Utilizan IA para gestión de inventario y vigilancia para prevenir pérdidas y optimizar operaciones.",
      "Instalaciones de salud: Mejoran el cuidado del paciente y la eficiencia administrativa a través de sistemas de monitoreo avanzados.",
      "Cadenas de retail: Aplican visión por computadora para mejorar la experiencia del cliente y prevenir pérdidas.",
      "Unidades de manufactura: Integran IA para control de calidad y mantenimiento predictivo para reducir tiempo de inactividad y defectos."
    ]
  },
  {
    "id": "6be9a0ca-98a7-44a4-b313-b87f6e7aab20",
    "description_es": "WriteHybrid se enfoca en una cosa: transformar borradores obvios generados por IA en texto natural que pase desapercibido por los detectores de IA mientras permanece legible. Combina un humanizador de IA con herramientas de detección integradas para reducir las puntuaciones de IA en sistemas como GPTZero, Turnitin, Originality.ai, Copyleaks, ZeroGPT y Monica. Estudiantes, marketers, agencias y freelancers lo usan para humanizar texto de IA, proteger el rendimiento SEO y evitar falsos positivos de modelos de detección de IA cada vez más agresivos.",
    "features_es": [
      "Motor humanizador de IA: Reescribe texto generado por IA en prosa más similar a la humana mientras preserva el significado y estructura core.",
      "Cobertura de detectores: Apunta a muchos de los detectores más comunes, incluyendo GPTZero, Turnitin, Originality.ai, Copyleaks, ZeroGPT y otros.",
      "Modos especializados: Flujos dedicados para escritura académica, documentos de Word, contenido de blog y copias comerciales, además de un detector de IA para profesores.",
      "Procesamiento de alto volumen: Procesa pasajes significativamente más largos por ejecución que muchos competidores, con resultados instantáneos y colas prioritarias en niveles superiores.",
      "Controles de tono y tonos personalizados: Múltiples tonos de reescritura en Pro y tonos completamente personalizados en planes Agency para voz de marca o autor.",
      "Acceso API: Una API para equipos que quieren conectar humanización y detección directamente en sus propias aplicaciones o pipelines de contenido.",
      "Manejo con enfoque en privacidad: El texto se procesa sin almacenamiento a largo plazo, intentando mantener el contenido académico o comercial sensible privado.",
      "Foco fuerte en evadir detectores: Construido específicamente para reducir las banderas de IA en detectores principales, lo cual muchos parafraseadores genéricos todavía activan.",
      "Mejor legibilidad que muchos competidores: La salida usualmente se lee como una persona real, no solo un paso de tesauro, lo cual importa para ensayos y contenido SEO.",
      "Asignación gratuita generosa: 500 palabras gratuitas cada mes permite a los usuarios probar el servicio adecuadamente antes de pagar.",
      "Límites claros basados en palabras: Las cuotas mensuales de palabras directas hacen el costo continuo más fácil de predecir que precios basados en créditos o por solicitud."
    ]
  },
  {
    "id": "6bf3fad9-82ff-4127-9ee1-1834903c30e3",
    "description_es": "Aragon AI está revolucionando el proceso de obtener retratos profesionales con su generador de retratos con IA de última generación. Esta herramienta está específicamente diseñada para individuos y empresas que buscan crear retratos profesionales de alta calidad rápidamente y a bajo costo. Utilizando tecnología de IA de vanguardia desarrollada por investigadores de empresas tecnológicas líderes, Aragon AI simplifica la tarea de obtener un retrato profesional sin necesidad de sesiones fotográficas caras.",
    "features_es": [
      "Salida de alta resolución: Produce retratos a 2048x2560 píxeles, asegurando calidad premium que cumple y excede los requisitos típicos para plataformas profesionales como LinkedIn.",
      "Tiempo de procesamiento rápido: Ofrece diferentes planes con tiempos de procesamiento tan bajos como 30 minutos, permitiendo cambios rápidos sin comprometer la calidad.",
      "Opciones diversas de personalización: Proporciona múltiples outfits, fondos y poses para elegir, atendiendo a diversas necesidades profesionales y personales.",
      "Tecnología de IA avanzada: Utiliza algoritmos sofisticados capaces de generar más de 25 millones de retratos, demostrando tanto la escalabilidad como la efectividad de la herramienta.",
      "Compromiso con la privacidad del usuario: Asegura que los datos del usuario nunca se venden y las fotos no se usan para entrenar nuevos modelos de IA sin permiso, destacando un fuerte compromiso con la privacidad y seguridad.",
      "Costo-efectivo: Ahorra cientos de dólares comparado con sesiones fotográficas tradicionales, con planes desde tan solo $35.",
      "Ahorro de tiempo: Elimina la necesidad de sesiones fotográficas largas, proporcionando resultados rápidos en horas.",
      "Flexibilidad: Ofrece una amplia gama de opciones de personalización para adaptarse a varios requisitos profesionales y personales.",
      "Privacidad y seguridad: Prioriza la privacidad del usuario con encriptación avanzada y una política clara sobre el uso de datos.",
      "Requisito de configuración inicial: Requiere que los usuarios suban tipos específicos de fotos, lo cual puede necesitar aclaración para algunos."
    ]
  },
  {
    "id": "6c5eb8bf-857c-41e9-9794-ac2c08497328",
    "description_es": "UiPath es una plataforma de automatización integral diseñada para revolucionar los procesos de negocio a través de soluciones impulsadas por IA. Al integrar tecnologías de IA avanzadas con automatización de procesos robóticos (RPA), UiPath ofrece una plataforma versátil que simplifica flujos de trabajo complejos y mejora la eficiencia operativa. Ideal para empresas que buscan optimizar sus procesos de trabajo, UiPath es conocido por su capacidad de integrarse perfectamente con sistemas existentes y ofrecer soluciones de automatización robustas en varios sectores.",
    "features_es": [
      "Automatización impulsada por IA: UiPath utiliza algoritmos de IA de vanguardia para automatizar tareas repetitivas, reduciendo el error humano y aumentando la eficiencia.",
      "Minería de procesos y minería de tareas: Estas características ayudan a las organizaciones a identificar oportunidades de automatización de alto valor al analizar procesos y tareas de negocio.",
      "Desarrollo low-code: Con un entorno intuitivo de bajo código, los usuarios pueden desarrollar e implementar rápidamente soluciones de automatización sin conocimientos extensos de programación.",
      "Procesamiento inteligente de documentos: Utilizando IA, UiPath puede procesar y comprender datos no estructurados de documentos, mejorando la precisión y velocidad de los datos.",
      "Escalabilidad: UiPath ofrece escalabilidad de nivel empresarial, permitiendo a las empresas expandir sus esfuerzos de automatización sin problemas.",
      "Analíticas comprehensivas: Las analíticas en tiempo real proporcionan insights sobre el rendimiento de la automatización y el ROI, facilitando la toma de decisiones basada en datos.",
      "Amplias capacidades de integración: UiPath soporta integración con numerosas aplicaciones y plataformas de terceros, mejorando la flexibilidad.",
      "Diseño centrado en el usuario: La plataforma está diseñada con una interfaz amigable, haciéndola accesible tanto para usuarios técnicos como no técnicos.",
      "Curva de aprendizaje inicial: Los nuevos usuarios pueden necesitar tiempo para entender completamente y aprovechar las características avanzadas de la plataforma.",
      "Uso intensivo de recursos: Los proyectos de automatización de alto nivel pueden demandar recursos computacionales significativos."
    ]
  },
  {
    "id": "6c677457-cd70-451a-b0da-fd4a7354db0a",
    "description_es": "StoryD es una herramienta innovadora que está revolucionando la forma en que se crean las presentaciones de negocio. Ofreciendo soluciones impulsadas por IA, StoryD se destaca como una plataforma única diseñada para profesionales que стремятся crear presentaciones de storytelling impactantes en segundos. Atiende a una amplia gama de usuarios que buscan comunicar sus ideas de manera más efectiva, asegurando que su duro trabajo sea reconocido y apreciado por líderes y tomadores de decisiones.",
    "features_es": [
      "Creación de presentaciones impulsada por IA: Genera presentaciones de negocio de alta calidad con mínimo input, ahorrando tiempo y esfuerzo.",
      "Estructuras de negocio intuitivas: Proporciona estructuras de comunicación de mejores prácticas para transmitir mensajes claramente.",
      "Integración multimedia: Permite la inclusión de texto, listas, imágenes, gráficos y números para una presentación rica.",
      "Personalización de marca: Permite a los usuarios aplicar temas organizacionales, fuentes y colores para marca consistente.",
      "Colaboración en tiempo real: Facilita la edición en vivo y el intercambio de ideas con colegas.",
      "Herramientas de generación y edición de contenido: Reformula, hace lluvia de ideas y modifica enfoques de storytelling con el generador de ideas de IA integrado.",
      "Eficiencia en creación: Reduce el tiempo requerido para redactar y finalizar una presentación de negocio.",
      "Facilidad de uso: Plataforma amigable con un proceso directo de tres pasos para crear presentaciones.",
      "Personalizabilidad: Ofrece una gama de plantillas y opciones de personalización para alinearse con la marca de la empresa.",
      "No se requiere tarjeta de crédito para prueba: Permite a los usuarios comenzar gratis y probar la herramienta sin compromiso financiero.",
      "Sistema basado en créditos: El plan gratuito limita el número de créditos para creación o reescritura, potencialmente restringiendo el uso frecuente."
    ]
  },
  {
    "id": "6c7f66fb-96c9-490d-87e3-780afb56473c",
    "description_es": "Voila es un asistente innovador impulsado por IA diseñado para mejorar la productividad en varias plataformas. Disponible a través de GetVoila.ai, se integra perfectamente en navegadores y dispositivos, ofreciendo un conjunto de herramientas que agilizan tareas como escritura, lluvia de ideas e investigación. Voila está diseñado para profesionales que buscan eficiencia y facilidad en sus operaciones diarias, proporcionando capacidades como redacción de correos electrónicos, creación de contenido y análisis de datos en tiempo real, todo en un paquete intuitivo.",
    "features_es": [
      "Lluvia de ideas y escritura impulsada por IA: Utiliza IA avanzada para asistir en la generación de ideas y la creación de contenido escrito en múltiples formatos, incluyendo correos electrónicos, publicaciones en redes sociales y documentos largos.",
      "Compatibilidad multiplataforma: Funciona en una amplia gama de plataformas, incluyendo Chrome, Edge, Firefox, Safari, iOS, Android, Windows y MacOS, asegurando que los usuarios puedan acceder a sus funciones en cualquier lugar.",
      "Biblioteca de prompts versátil: Ofrece una biblioteca curada de prompts de expertos para guiar a los usuarios en escritura, investigación y lluvia de ideas, mejorando la productividad y creatividad.",
      "Respuestas de correo instantáneas: Cuenta con una herramienta impulsada por IA para redactar y responder correos eficientemente, completa con plantillas y respuestas con un clic.",
      "Integración de IA comprehensiva: Permite a los usuarios realizar tareas directamente desde su navegador, reduciendo la necesidad de cambiar entre diferentes herramientas y plataformas.",
      "Funciones de ahorro de tiempo: Automatiza tareas repetitivas como respuestas de correo y resumir contenido, mejorando significativamente la eficiencia del flujo de trabajo.",
      "Diseño amigable: Ofrece una interfaz elegante e intuitiva que facilita a los usuarios navegar y utilizar sus funciones efectivamente.",
      "Aseguramiento de privacidad: Garantiza la privacidad de datos al no almacenar contenido del usuario o conversaciones de IA en sus servidores, cumpliendo con GDPR y estándares CCPA.",
      "Tiempo de configuración inicial: Puede requerir algo de tiempo para que los nuevos usuarios exploren y entiendan completamente todas sus funciones avanzadas.",
      "Funcionalidad offline limitada: Principalmente diseñado para uso en línea, lo cual puede limitar su efectividad en escenarios sin conexión."
    ]
  }
];

async function main() {
  let updated = 0;
  let errors = 0;

  for (const t of translations) {
    const { error } = await supabase
      .from('tools')
      .update({
        description_es: t.description_es,
        features_es: t.features_es,
        updated_at: new Date().toISOString()
      })
      .eq('id', t.id);

    if (error) {
      console.error(`Error updating ${t.id}:`, error.message);
      errors++;
    } else {
      updated++;
    }
  }

  // Save last ID
  const fs = require('fs');
  const lastId = translations[translations.length - 1].id;
  const lastIdFile = '/Volumes/Synaptia Storage/synaptia-projects-smb/agentia-tools/frontend/.last_translate_id';
  fs.writeFileSync(lastIdFile, lastId);

  console.log(`Translated ${updated} tools. Errors: ${errors}. Last ID: ${lastId}`);
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});

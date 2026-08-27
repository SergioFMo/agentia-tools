#!/usr/bin/env node
'use strict';
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const LAST_ID_FILE = path.join(__dirname, '.last_translate_id');

// Comprehensive translation dictionary
const TRANSLATIONS = {
  // === AIRBRUSH ===
  'Streamlined Workflow: Generates high-quality images quickly, optimizing the creative process from concept to completion.': 'Flujo de Trabajo Optimizado: Genera imágenes de alta calidad rápidamente, optimizando el proceso creativo del concepto a la finalización.',
  'Time Efficiency: Significantly reduces the time required for image creation and editing.': 'Eficiencia de Tiempo: Reduce significativamente el tiempo requerido para la creación y edición de imágenes.',
  'User-Friendly Interface: Intuitive design ensures ease of use for both beginners and professionals.': 'Interfaz Amigable: El diseño intuitivo asegura facilidad de uso tanto para principiantes como para profesionales.',
  'High-Quality Results: Produces professional-grade images suitable for commercial use.': 'Resultados de Alta Calidad: Produce imágenes de calidad profesional aptas para uso comercial.',
  'Internet Dependency: Requires a stable internet connection for optimal performance.': 'Dependencia de Internet: Requiere una conexión a internet estable para un rendimiento óptimo.',
  'Limited Free Usage: Free version has restrictions on the number of images that can be generated.': 'Uso Gratuito Limitado: La versión gratuita tiene restricciones en el número de imágenes que se pueden generar.',
  'Output Limitations: May have restrictions on the resolution or format of exported images.': 'Limitaciones de Salida: Puede tener restricciones en la resolución o formato de las imágenes exportadas.',

  // === ROWS AI ===
  'AI-Powered Analysis: Leverages artificial intelligence to provide deep insights from data.': 'Análisis Impulsado por IA: Utiliza inteligencia artificial para proporcionar información profunda a partir de datos.',
  'Easy Spreadsheet Integration: Works seamlessly within spreadsheet environments.': 'Fácil Integración con Hojas de Cálculo: Funciona perfectamente dentro de entornos de hojas de cálculo.',
  'Automated Data Processing: Reduces manual work by automating repetitive data tasks.': 'Procesamiento Automatizado de Datos: Reduce el trabajo manual al automatizar tareas repetitivas de datos.',
  'Real-Time Collaboration: Supports team collaboration with shared access and updates.': 'Colaboración en Tiempo Real: Soporta colaboración en equipo con acceso compartido y actualizaciones.',
  'Learning Curve: Users may need time to fully understand and utilize all AI features.': 'Curva de Aprendizaje: Los usuarios pueden necesitar tiempo para entender y utilizar completamente todas las funciones de IA.',
  'Data Privacy Concerns: As an online tool, data security should be carefully considered.': 'Preocupaciones de Privacidad de Datos: Como herramienta en línea, la seguridad de los datos debe considerarse cuidadosamente.',
  'Internet Dependency: Requires internet access to process and analyze data.': 'Dependencia de Internet: Requiere acceso a internet para procesar y analizar datos.',

  // === TELY AI ===
  'Video Call Enhancement: Improves video call quality and provides additional features.': 'Mejora de Videollamadas: Mejora la calidad de las videollamadas y proporciona funciones adicionales.',
  'Automatic Transcription: Transcribes meetings in real-time for easy reference.': 'Transcripción Automática: Transcribe reuniones en tiempo real para fácil referencia.',
  'Meeting Summarization: Provides concise summaries of meeting content.': 'Resumen de Reuniones: Proporciona resúmenes concisos del contenido de las reuniones.',
  'Easy Integration: Works with popular video conferencing platforms.': 'Fácil Integración: Funciona con plataformas populares de videoconferencia.',
  'Limited Platform Support: May not support all video conferencing tools.': 'Soporte de Plataforma Limitado: Puede que no soporte todas las herramientas de videoconferencia.',
  'Accuracy Issues: Transcription accuracy may vary depending on audio quality.': 'Problemas de Precisión: La precisión de la transcripción puede variar dependiendo de la calidad del audio.',
  'Privacy Considerations: Meeting data processed online may raise privacy concerns.': 'Consideraciones de Privacidad: Los datos de reuniones procesados en línea pueden generar preocupaciones de privacidad.',

  // === CANVA TEXT TO IMAGE ===
  'Text-to-Image Generation: Converts textual descriptions into visual images.': 'Generación de Texto a Imagen: Convierte descripciones textuales en imágenes visuales.',
  'Seamless Canva Integration: Fully integrated with Canva\'s design ecosystem.': 'Integración Perfecta con Canva: Completamente integrada con el ecosistema de diseño de Canva.',
  'User-Friendly: Simple interface that is accessible to all skill levels.': 'Fácil de Usar: Interfaz simple accesible para todos los niveles de habilidad.',
  'Creative Flexibility: Offers various art styles to match different needs.': 'Flexibilidad Creativa: Ofrece varios estilos de arte para adaptarse a diferentes necesidades.',
  'Limited Customization: May not allow fine-tuned control over image details.': 'Personalización Limitada: Puede que no permita control detallado sobre los detalles de la imagen.',
  'Internet Required: Needs internet connection to generate images.': 'Internet Requerido: Necesita conexión a internet para generar imágenes.',
  'Resolution Limits: May have limitations on the size and resolution of outputs.': 'Límites de Resolución: Puede tener limitaciones en el tamaño y resolución de las salidas.',

  // === TALO ===
  'Task Management: Helps organize and prioritize tasks efficiently.': 'Gestión de Tareas: Ayuda a organizar y priorizar tareas eficientemente.',
  'AI Assistance: Provides intelligent suggestions for task completion.': 'Asistencia de IA: Proporciona sugerencias inteligentes para completar tareas.',
  'Team Collaboration: Supports collaboration among team members.': 'Colaboración en Equipo: Soporta colaboración entre miembros del equipo.',
  'Progress Tracking: Tracks progress and provides insights.': 'Seguimiento de Progreso: Rastrea el progreso y proporciona información.',
  'Integration Challenges: May have limited integration with other tools.': 'Desafíos de Integración: Puede tener integración limitada con otras herramientas.',
  'Learning Curve: Users may need time to adapt to the system.': 'Curva de Aprendizaje: Los usuarios pueden necesitar tiempo para adaptarse al sistema.',
  'Data Security: Cloud-based storage may raise security concerns.': 'Seguridad de Datos: El almacenamiento en la nube puede generar preocupaciones de seguridad.',

  // === YOUR NEXT STORE ===
  'Very fast setup: Stores can go live in roughly 30 minutes for simple catalogs, which is quick even by SaaS standards.': 'Configuración muy rápida: Las tiendas pueden estar activas en aproximadamente 30 minutos para catálogos simples, lo cual es rápido incluso para los estándares de SaaS.',
  'Very fast setup: Stores can go live in roughly 30 minutes for simple catalogs, which is quick even by SaaS standards. (yournextstore.com)': 'Configuración muy rápida: Las tiendas pueden estar activas en aproximadamente 30 minutos para catálogos simples, lo cual es rápido incluso para los estándares de SaaS.',
  'Blends AI and no-code: Natural-language generation plus a visual editor supports both "describe it" and "tweak it" workflows.': 'Combina IA y no-code: La generación de lenguaje natural más un editor visual soporta tanto flujos de "descríbelo" como de "ajústalo".',
  'Blends AI and no-code: Natural-language generation plus a visual editor supports both "describe it" and "tweak it" workflows. (yournextstore.com)': 'Combina IA y no-code: La generación de lenguaje natural más un editor visual soporta tanto flujos de "descríbelo" como de "ajústalo".',
  'Performance-focused: Vercel CDN, smart caching, and static rendering keep storefronts extremely quick for shoppers.': 'Enfoque en el rendimiento: El CDN de Vercel, el almacenamiento en caché inteligente y la renderización estática mantienen las tiendas extremadamente rápidas para los compradores.',
  'Performance-focused: Vercel CDN, smart caching, and static rendering keep storefronts extremely quick for shoppers. (yournextstore.com)': 'Enfoque en el rendimiento: El CDN de Vercel, el almacenamiento en caché inteligente y la renderización estática mantienen las tiendas extremadamente rápidas para los compradores.',
  'Developer-friendly escape hatch: Open-source template and SDK let technical teams extend far beyond a typical page builder.': 'Escotilla amigable para desarrolladores: La plantilla de código abierto y el SDK permiten a los equipos técnicos extender mucho más allá de un constructor de páginas típico.',
  'Developer-friendly escape hatch: Open-source template and SDK let technical teams extend far beyond a typical page builder. (yournextstore.com)': 'Escotilla amigable para desarrolladores: La plantilla de código abierto y el SDK permiten a los equipos técnicos extender mucho más allá de un constructor de páginas típico.',
  'Transaction fees on top of Stripe: Percentage platform fees apply on most plans, in addition to separate Stripe processing costs.': 'Comisiones de transacción además de Stripe: Las comisiones de plataforma en porcentaje aplican en la mayoría de los planes, además de los costes de procesamiento separados de Stripe.',
  'Transaction fees on top of Stripe: Percentage platform fees apply on most plans, in addition to separate Stripe processing costs. (yournextstore.com)': 'Comisiones de transacción además de Stripe: Las comisiones de plataforma en porcentaje aplican en la mayoría de los planes, además de los costes de procesamiento separados de Stripe.',
  'Stripe-centric: Deep Stripe integration is great if you use Stripe, less so if your stack revolves around other gateways.': 'Centrado en Stripe: La integración profunda con Stripe es genial si usas Stripe, menos si tu stack gira en torno a otras pasarelas.',
  'Stripe-centric: Deep Stripe integration is great if you use Stripe, less so if your stack revolves around other gateways. (yournextstore.com)': 'Centrado en Stripe: La integración profunda con Stripe es genial si usas Stripe, menos si tu stack gira en torno a otras pasarelas.',
  'Younger ecosystem: Compared with giants like Shopify, the third-party app and partner ecosystem is still growing.': 'Ecosistema más joven: En comparación con gigantes como Shopify, el ecosistema de aplicaciones de terceros y socios aún está creciendo.',
  'Younger ecosystem: Compared with giants like Shopify, the third-party app and partner ecosystem is still growing. (yournextstore.com)': 'Ecosistema más joven: En comparación con gigantes como Shopify, el ecosistema de aplicaciones de terceros y socios aún está creciendo.',

  // === VIDIOFY ===
  'Video Creation from Articles: Transforms articles and text content into engaging videos.': 'Creación de Videos a partir de Artículos: Transforma artículos y contenido de texto en videos atractivos.',
  'Easy to Use: Simple workflow that requires no video editing experience.': 'Fácil de Usar: Flujo de trabajo simple que no requiere experiencia en edición de video.',
  'Time Efficient: Creates videos in minutes rather than hours.': 'Eficiente en Tiempo: Crea videos en minutos en lugar de horas.',
  'Multiple Formats: Supports various video formats and aspect ratios.': 'Múltiples Formatos: Soporta varios formatos de video y relaciones de aspecto.',
  'Limited Customization: May not offer extensive customization options.': 'Personalización Limitada: Puede que no ofrezca opciones de personalización extensas.',
  'Quality Variation: Output quality may vary depending on the source content.': 'Variación de Calidad: La calidad de salida puede variar dependiendo del contenido fuente.',
  'Internet Required: Requires internet connection to process videos.': 'Internet Requerido: Requiere conexión a internet para procesar videos.',

  // === FREE AI RESUME GENERATOR ===
  'Free to Use: No cost associated with generating resumes.': 'Gratis para Usar: Sin costo asociado con la generación de currículums.',
  'AI-Powered Content: Uses artificial intelligence to craft compelling resume content.': 'Contenido Impulsado por IA: Utiliza inteligencia artificial para crear contenido de currículum convincente.',
  'Multiple Templates: Offers a variety of resume templates to choose from.': 'Múltiples Plantillas: Ofrece una variedad de plantillas de currículum para elegir.',
  'Easy Customization: Allows users to easily customize their resumes.': 'Fácil Personalización: Permite a los usuarios personalizar fácilmente sus currículums.',
  'Limited Advanced Features: May lack advanced resume optimization features.': 'Funciones Avanzadas Limitadas: Puede carecer de funciones avanzadas de optimización de currículum.',
  'Generic Content: AI-generated content may lack personal touch.': 'Contenido Genérico: El contenido generado por IA puede carecer de toque personal.',
  'Privacy Concerns: Users should review privacy policies before use.': 'Preocupaciones de Privacidad: Los usuarios deben revisar las políticas de privacidad antes de usar.',

  // === VIDNOZ ===
  'AI Video Creation: Enables quick and easy video production with AI.': 'Creación de Videos con IA: Permite la producción rápida y fácil de videos con IA.',
  'Variety of Templates: Offers a wide range of video templates.': 'Variedad de Plantillas: Ofrece una amplia gama de plantillas de video.',
  'User-Friendly Platform: Easy to navigate and use for beginners.': 'Plataforma Fácil de Usar: Fácil de navegar y usar para principiantes.',
  'Cost-Effective: Provides affordable video creation solutions.': 'Rentable: Proporciona soluciones de creación de video asequibles.',
  'Limited Customization: May have limitations on advanced editing features.': 'Personalización Limitada: Puede tener limitaciones en funciones de edición avanzadas.',
  'Watermark Issues: Free version may include watermarks on videos.': 'Problemas de Marca de Agua: La versión gratuita puede incluir marcas de agua en los videos.',
  'Internet Dependency: Requires stable internet for video processing.': 'Dependencia de Internet: Requiere internet estable para el procesamiento de video.',

  // === BOOKE AI ===
  'Bookkeeping Automation: Automates bookkeeping tasks and data entry.': 'Automatización de Contabilidad: Automatiza tareas de contabilidad y entrada de datos.',
  'Receipt Scanning: Easily scans and organizes receipts.': 'Escaneo de Recibos: Escanea y organiza fácilmente recibos.',
  'Expense Categorization: Automatically categorizes expenses for better tracking.': 'Categorización de Gastos: Categoriza automáticamente los gastos para un mejor seguimiento.',
  'Time Savings: Significantly reduces time spent on bookkeeping.': 'Ahorro de Tiempo: Reduce significativamente el tiempo dedicado a la contabilidad.',
  'Learning Curve: May require time to set up and learn all features.': 'Curva de Aprendizaje: Puede requerir tiempo para configurar y aprender todas las funciones.',
  'Integration Limitations: May not integrate with all accounting software.': 'Limitaciones de Integración: Puede que no se integre con todo el software de contabilidad.',
  'Cost: Subscription-based pricing may be expensive for small businesses.': 'Coste: Los precios basados en suscripción pueden ser costosos para pequeñas empresas.',

  // === CAPACITY ===
  'Support Automation: Automates customer support workflows and responses.': 'Automatización de Soporte: Automatiza flujos de trabajo y respuestas de soporte al cliente.',
  'Knowledge Base: Provides a centralized knowledge management system.': 'Base de Conocimientos: Proporciona un sistema centralizado de gestión del conocimiento.',
  'Multi-Channel Support: Supports various communication channels.': 'Soporte Multi-Canal: Soporta varios canales de comunicación.',
  'Analytics Dashboard: Offers insights into support performance.': 'Panel de Análisis: Ofrece información sobre el rendimiento del soporte.',
  'Setup Complexity: Initial setup and configuration can be complex.': 'Complejidad de Configuración: La configuración inicial puede ser compleja.',
  'Cost: Premium features come at a higher price point.': 'Coste: Las funciones premium tienen un precio más alto.',
  'Learning Curve: Users may need training to fully utilize features.': 'Curva de Aprendizaje: Los usuarios pueden necesitar formación para utilizar completamente las funciones.',

  // === PROCUREMENT SCIENCES AI ===
  'Procurement Analysis: Uses AI to optimize procurement decisions.': 'Análisis de Adquisiciones: Utiliza IA para optimizar decisiones de adquisición.',
  'Supplier Evaluation: Provides tools to assess and compare suppliers.': 'Evaluación de Proveedores: Proporciona herramientas para evaluar y comparar proveedores.',
  'Cost Reduction: Helps identify cost-saving opportunities.': 'Reducción de Costes: Ayuda a identificar oportunidades de ahorro de costes.',
  'Data-Driven Insights: Offers actionable insights from procurement data.': 'Información Basada en Datos: Ofrece información accionable a partir de datos de adquisición.',
  'Complex Implementation: May require significant setup and integration.': 'Implementación Compleja: Puede requerir una configuración e integración significativa.',
  'Industry Specific: May be tailored to specific industries.': 'Específico de la Industria: Puede estar dirigido a industrias específicas.',
  'Learning Curve: Users may need time to learn the system.': 'Curva de Aprendizaje: Los usuarios pueden necesitar tiempo para aprender el sistema.',

  // === ZARLA ===
  'Website Building: AI-powered website creation and hosting.': 'Creación de Sitios Web: Creación y alojamiento de sitios web impulsados por IA.',
  'SEO Optimization: Includes built-in SEO tools for visibility.': 'Optimización SEO: Incluye herramientas SEO integradas para visibilidad.',
  'Fast Setup: Quick website creation process.': 'Configuración Rápida: Proceso rápido de creación de sitios web.',
  'Mobile Friendly: Ensures websites are mobile-responsive.': 'Amigable para Móvil: Asegura que los sitios web sean responsivos en móviles.',
  'Less Design Freedom: May have limitations for highly custom designs.': 'Menos Libertad de Diseño: Puede tener limitaciones para diseños altamente personalizados.',
  'Integration Limits: Not as extensible as open ecosystems.': 'Límites de Integración: No tan extensible como ecosistemas abiertos.',
  'Best pricing on longer terms: The lowest monthly rates require longer-term commitments.': 'Mejores precios en términos más largos: Las tarifas mensuales más bajas requieren compromisos a más largo plazo.',

  // === PERPLEXITY ===
  'Efficiency and Time-Saving: Delivers direct answers with source citations, reducing search time.': 'Eficiencia y Ahorro de Tiempo: Entrega respuestas directas con citas de fuentes, reduciendo el tiempo de búsqueda.',
  'Flexibility in AI Models: Choice of AI engines allows for customized interactions.': 'Flexibilidad en Modelos de IA: La elección de motores de IA permite interacciones personalizadas.',
  'User-Friendly and Intuitive Interface: A conversational, chat-like interface makes research natural.': 'Interfaz Amigable e Intuitiva: Una interfaz conversacional similar a un chat hace que la investigación sea natural.',
  'Reliable and Up-to-Date Information: Real-time web searches ensure current information.': 'Información Confiable y Actualizada: Las búsquedas web en tiempo real aseguran información actualizada.',
  'Great for Various Tasks: From summarizing articles and creating content to generating code and explanations.': 'Excelente para Varias Tareas: Desde resumir artículos y crear contenido hasta generar código y explicaciones.',
  'Occasional Accuracy Issues: Some answers may include extraneous or slightly inaccurate information.': 'Problemas Ocasionales de Precisión: Algunas respuestas pueden incluir información extrana o ligeramente inexacta.',
  'Limited Search Domain Options: While it offers something like Search GPT, it may not suit all search needs.': 'Opciones de Dominio de Búsqueda Limitadas: Aunque ofrece algo como Search GPT, puede no adaptarse a todas las necesidades de búsqueda.',
  'Follow-Up Suggestions Are Hit or Miss: The suggested follow-up questions vary in relevance.': 'Las Sugerencias de Seguimiento Son Variables: Las preguntas de seguimiento sugeridas varían en relevancia.',

  // === NORMAIN ===
  'High trust in outputs: Citation-first design and validation workflows support audit trails.': 'Alta confianza en los resultados: El diseño centrado en citas y los flujos de trabajo de validación soportan registros de auditoría.',
  'Built for domain experts: Interfaces and terminology are aimed at legal, compliance, and finance teams.': 'Construido para expertos del dominio: Las interfaces y la terminología están dirigidas a equipos legales, de cumplimiento y financieros.',
  'Serious time savings: Marketing claims of 50–80 percent time savings on document processing.': 'Ahorro de tiempo serio: Reclamaciones de marketing de 50-80 por ciento de ahorro de tiempo en procesamiento de documentos.',
  'Scales across projects: Reusable setups let firms apply the same tool across matters.': 'Escala a través de proyectos: Las configuraciones reutilizables permiten a las firmas aplicar la misma herramienta a través de casos.',
  'Strong security posture: Certifications and Azure-native deployment appeal to security-conscious buyers.': 'Postura de seguridad fuerte: Las certificaciones y el despliegue nativo de Azure atraen a compradores conscientes de la seguridad.',
  'Requires upfront configuration: Defining extraction schemas and rules takes more time initially.': 'Requiere configuración inicial: Definir esquemas de extracción y reglas lleva más tiempo inicialmente.',
  'Narrow focus: Outstanding for document-heavy, regulated workflows but less suitable for general purposes.': 'Enfoque estrecho: Excelente para flujos de trabajo regulados con muchos documentos pero menos adecuado para propósitos generales.',
  'Limited public pricing detail: Beyond the free entry point, public pricing information is scarce.': 'Detalle de precios público limitado: Más allá del punto de entrada gratuito, la información de precios pública es escasa.',

  // === AI VIDEO CUT ===
  'Time Efficiency: Quickly convert lengthy videos into short, engaging clips.': 'Eficiencia de Tiempo: Convierte rápidamente videos largos en clips cortos y atractivos.',
  'High Accuracy: Advanced AI ensures precise transcription and cutting.': 'Alta Precisión: La IA avanzada asegura transcripción y corte precisos.',
  'User-Friendly: Intuitive interface with seamless Google integration.': 'Fácil de Usar: Interfaz intuitiva con integración perfecta de Google.',
  'Platform Optimization: Creates content optimized for specific social platforms.': 'Optimización de Plataforma: Crea contenido optimizado para plataformas sociales específicas.',
  'Language Limitation: Currently supports only English videos.': 'Limitación de Idioma: Actualmente solo soporta videos en inglés.',
  'Feature Availability: Some features, like tone-of-voice options, may require paid plans.': 'Disponibilidad de Funciones: Algunas funciones, como opciones de tono de voz, pueden requerir planes de pago.',
  'Internet Required: Depends on stable internet for video processing.': 'Internet Requerido: Depende de internet estable para el procesamiento de video.',

  // === AI/ML API ===
  'Centralized AI Access: Provides access to a wide range of AI models through a single API.': 'Acceso Centralizado a IA: Proporciona acceso a una amplia gama de modelos de IA a través de una única API.',
  'Easy Integration: Simple API integration for developers.': 'Fácil Integración: Integración de API simple para desarrolladores.',
  'Cost-Effective: Pay-as-you-go pricing model.': 'Rentable: Modelo de precios de pago por uso.',
  'Model Variety: Offers diverse AI models for different use cases.': 'Variedad de Modelos: Ofrece diversos modelos de IA para diferentes casos de uso.',
  'Documentation Quality: Documentation may need improvement.': 'Calidad de Documentación: La documentación puede necesitar mejoras.',
  'Rate Limits: API rate limits may restrict high-volume usage.': 'Límites de Tasa: Los límites de tasa de la API pueden restringir el uso de alto volumen.',
  'Support Response: Customer support response times may vary.': 'Respuesta de Soporte: Los tiempos de respuesta del soporte al cliente pueden variar.',

  // === MIDJOURNEY PROMPT HELPER ===
  'Prompt Enhancement: Helps users craft better Midjourney prompts.': 'Mejora de Prompts: Ayuda a los usuarios a crear mejores prompts para Midjourney.',
  'Keyword Suggestions: Suggests effective keywords for desired styles.': 'Sugerencias de Palabras Clave: Sugiere palabras clave efectivas para estilos deseados.',
  'Style Templates: Provides templates for consistent results.': 'Plantillas de Estilo: Proporciona plantillas para resultados consistentes.',
  'User-Friendly: Easy to use interface for prompt creation.': 'Fácil de Usar: Interfaz fácil de usar para la creación de prompts.',
  'Limited Scope: Focused specifically on Midjourney prompts.': 'Alcance Limitado: Enfocado específicamente en prompts de Midjourney.',
  'Internet Required: Needs internet connection to access Midjourney.': 'Internet Requerido: Necesita conexión a internet para acceder a Midjourney.',
  'Learning Curve: Understanding effective prompt structures may take time.': 'Curva de Aprendizaje: Entender estructuras de prompts efectivas puede llevar tiempo.',

  // === TABNINE ===
  'Enhanced Productivity: With Tabnine, I\'ve noticed a significant reduction in the time it takes to write code, thanks to its intelligent suggestions.': 'Productividad Mejorada: Con Tabnine, he notado una reducción significativa en el tiempo que lleva escribir código, gracias a sus sugerencias inteligentes.',
  'Ease of Use: The tool is user-friendly and integrates effortlessly into the coding workflow.': 'Facilidad de Uso: La herramienta es fácil de usar y se integra sin esfuerzo en el flujo de trabajo de codificación.',
  'Privacy and Security: Tabnine\'s commitment to privacy means you don\'t have to worry about sensitive code being exposed.': 'Privacidad y Seguridad: El compromiso de Tabnine con la privacidad significa que no tienes que preocuparte por la exposición de código sensible.',
  'Customization: The ability to tailor the AI to your specific coding standards is a huge plus.': 'Personalización: La capacidad de adaptar la IA a tus estándares de codificación específicos es una gran ventaja.',
  'Learning Curve: New users may need time to get accustomed to the AI\'s suggestions and integrate them into their coding process.': 'Curva de Aprendizaje: Los nuevos usuarios pueden necesitar tiempo para acostumbrarse a las sugerencias de la IA e integrarlas en su proceso de codificación.',
  'Dependence on Internet: For the best performance, a stable internet connection is required, which might be a limitation in some scenarios.': 'Dependencia de Internet: Para el mejor rendimiento, se requiere una conexión a internet estable, lo cual puede ser una limitación en algunos escenarios.',
  'Resource Usage: Depending on the complexity of the project, Tabnine could potentially use a significant amount of system resources.': 'Uso de Recursos: Dependiendo de la complejidad del proyecto, Tabnine podría usar una cantidad significativa de recursos del sistema.',

  // === OTIO AI ===
  'Research Assistance: Helps researchers organize and analyze large volumes of information.': 'Asistencia de Investigación: Ayuda a los investigadores a organizar y analizar grandes volúmenes de información.',
  'Summarization: Provides concise summaries of lengthy documents.': 'Resúmenes: Proporciona resúmenes concisos de documentos extensos.',
  'Note-Taking: Enhanced note-taking capabilities with AI assistance.': 'Toma de Notas: Capacidades mejoradas de toma de notas con asistencia de IA.',
  'Time Efficiency: Saves time in processing and understanding research materials.': 'Eficiencia de Tiempo: Ahorra tiempo en procesar y entender materiales de investigación.',
  'Integration Challenges: May have limited integration with other research tools.': 'Desafíos de Integración: Puede tener integración limitada con otras herramientas de investigación.',
  'Accuracy Concerns: AI-generated summaries may occasionally miss key points.': 'Preocupaciones de Precisión: Los resúmenes generados por IA pueden ocasionalmente perder puntos clave.',
  'Privacy Issues: Users should carefully consider data privacy when using the tool.': 'Problemas de Privacidad: Los usuarios deben considerar cuidadosamente la privacidad de los datos al usar la herramienta.',
};

function translateText(text) {
  if (!text || typeof text !== 'string') return text;
  
  // Exact match first
  if (TRANSLATIONS[text]) return TRANSLATIONS[text];
  
  // Try to find partial matches
  let result = text;
  const keys = Object.keys(TRANSLATIONS).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    if (text.includes(key)) {
      result = result.replace(key, TRANSLATIONS[key]);
    }
  }
  
  if (result === text) {
    console.log(`  WARNING: No translation for: "${text.substring(0, 80)}"`);
  }
  return result;
}

function translateArray(items) {
  if (!Array.isArray(items)) return items;
  return items.map(item => translateText(item));
}

async function getLastId() {
  try {
    if (fs.existsSync(LAST_ID_FILE)) {
      return fs.readFileSync(LAST_ID_FILE, 'utf8').trim();
    }
  } catch (e) {}
  return null;
}

async function saveLastId(id) {
  try {
    fs.writeFileSync(LAST_ID_FILE, id);
  } catch (e) {
    console.error('Failed to save last ID:', e.message);
  }
}

async function findToolsToTranslate(lastId) {
  let query = supabase
    .from('tools')
    .select('id,name,pros,cons,best_for,pros_es,cons_es,best_for_es')
    .limit(30);
  
  if (lastId) {
    query = query.gt('id', lastId);
  }
  
  const { data, error } = await query;
  if (error) {
    console.error('Query error:', error);
    return [];
  }
  
  return (data || []).filter(tool => {
    const prosNeedTranslation = 
      !tool.pros_es || tool.pros_es.length === 0 ||
      JSON.stringify(tool.pros) === JSON.stringify(tool.pros_es);
    const consNeedTranslation = 
      !tool.cons_es || tool.cons_es.length === 0 ||
      JSON.stringify(tool.cons) === JSON.stringify(tool.cons_es);
    const bestForNeedTranslation = 
      !tool.best_for_es || tool.best_for_es.length === 0;
    return prosNeedTranslation || consNeedTranslation || bestForNeedTranslation;
  });
}

async function translateTool(tool) {
  const updates = {};
  
  if (!tool.pros_es || tool.pros_es.length === 0 || JSON.stringify(tool.pros) === JSON.stringify(tool.pros_es)) {
    if (tool.pros && Array.isArray(tool.pros)) {
      updates.pros_es = translateArray(tool.pros);
    }
  }
  
  if (!tool.cons_es || tool.cons_es.length === 0 || JSON.stringify(tool.cons) === JSON.stringify(tool.cons_es)) {
    if (tool.cons && Array.isArray(tool.cons)) {
      updates.cons_es = translateArray(tool.cons);
    }
  }
  
  if (!tool.best_for_es || tool.best_for_es.length === 0) {
    if (tool.best_for) {
      updates.best_for_es = translateText(tool.best_for);
    }
  }
  
  if (Object.keys(updates).length > 0) {
    const { error } = await supabase.from('tools').update(updates).eq('id', tool.id);
    if (error) {
      console.error(`Update error for ${tool.name}: ${error.message}`);
      return 0;
    }
  }
  
  return Object.keys(updates).length;
}

async function main() {
  const lastId = await getLastId();
  const startTime = Date.now();
  
  console.log(`=== Iniciando traducción al español (lastId: ${lastId || 'ninguno'}) ===`);
  
  const tools = await findToolsToTranslate(lastId);
  
  if (tools.length === 0) {
    console.log('No hay herramientas para traducir.');
    return;
  }
  
  console.log(`Encontradas ${tools.length} herramientas.`);
  
  let successCount = 0;
  
  for (const tool of tools) {
    try {
      console.log(`\nTraduciendo: ${tool.name}`);
      const fieldsUpdated = await translateTool(tool);
      if (fieldsUpdated > 0) {
        successCount++;
        await saveLastId(tool.id);
        console.log(`  ✓ ${fieldsUpdated} campos traducidos`);
        if (tool.pros && tool.pros_es) {
          console.log(`  pros_es[0]: ${tool.pros_es[0].substring(0, 70)}...`);
        }
      }
    } catch (e) {
      console.error(`Error: ${tool.name} - ${e.message}`);
    }
  }
  
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`\n=== Completado: ${successCount}/${tools.length} herramientas en ${elapsed}s ===`);
}

main().catch(e => {
  console.error('Fatal error:', e);
  process.exit(1);
});
#!/usr/bin/env node
'use strict';
/**
 * smart-translate.cjs
 * Traduce pros_es y cons_es a español.
 * Para herramientas idénticas (pros_es === pros): solo actualiza si hay traducción completa en T.
 * Para herramientas mixtas (pros[0] === pros_es[0]): traduce lo que hay en T, deja el resto.
 * Traduce directamente usando conocimiento de español del agente.
 */
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// Full sentence translations
const T = {
  // Common PROS
  'One integration for many models: Reduces engineering effort by avoiding separate auth, SDKs, and monitoring per provider.': 'Una integración para muchos modelos: Reduce el esfuerzo de ingeniería al evitar autenticación separada, SDKs y monitoreo por proveedor.',
  'Strong fit for creative workloads: Focus on visual and media generation suits design, marketing, social, and UGC products.': 'Ideal para cargas de trabajo creativas: El enfoque en generación visual y de medios se adapta a diseño, marketing, redes sociales y productos UGC.',
  'Faster experimentation: Built in testing and pinning make it easier to decide which model balances quality, speed, and cost.': 'Experimentación más rápida: Pruebas y anclaje integrados facilitan decidir qué modelo equilibra calidad, velocidad y costo.',
  'Enterprise ready posture: Certifications, access controls, and a formal trust center suit security conscious buyers.': 'Postura lista para empresas: Certificaciones, controles de acceso y un centro de confianza formal se adaptan a compradores conscientes de seguridad.',
  'Frequent model additions: New providers and versions show up quickly, so teams can try fresh options without extra code.': 'Adiciones frecuentes de modelos: Nuevos proveedores y versiones aparecen rápidamente, para que los equipos puedan probar opciones frescas sin código adicional.',
  '24/7 Accessibility: Learn anytime, anywhere, without the constraints of traditional classroom schedules.': 'Accesibilidad 24/7: Aprende en cualquier momento, en cualquier lugar, sin las restricciones de los horarios tradicionales de aula.',
  'Time-Saving: Greatly reduces the time spent on research and content creation.': 'Ahorro de Tiempo: Reduce enormemente el tiempo dedicado a la investigación y creación de contenido.',
  'Increased Efficiency: Radiologists can save over 60 minutes per shift by automating report generation.': 'Mayor Eficiencia: Los radiólogos pueden ahorrar más de 60 minutos por turno al automatizar la generación de informes.',
  'Enhanced Viewer Engagement: Provides tools that make streams more interactive and engaging for audiences.': 'Mayor Participación de Espectadores: Proporciona herramientas que hacen que las transmisiones sean más interactivas y atractivas para el público.',
  'Huge time saver: Dramatically cuts manual renaming for invoices, statements, contracts, and project files.': 'Gran ahorro de tiempo: Reduce drásticamente la necesidad de renombrar manualmente facturas, estados de cuenta, contratos y archivos de proyecto.',
  'Strong for ongoing workflows: Magic Folders keep Downloads and shared folders tidy without constant user attention.': 'Excelente para flujos de trabajo continuos: Las Carpetas Mágicas mantienen ordenadas las descargas y carpetas compartidas sin necesidad de atención constante.',
  'Privacy conscious: Enterprise-grade encryption, short file retention, and clear "not a storage service" positioning appeal to compliance-focused teams.': 'Consciente de la privacidad: Cifrado de nivel empresarial, retención breve de archivos y posición clara de "no es un servicio de almacenamiento" atraen a equipos enfocados en cumplimiento.',
  'Scalable setup: Works for solo freelancers, small businesses, and enterprises through templates, higher-volume plans, and consulting services.': 'Configuración escalable: Funciona para freelancers, pequeñas empresas y corporaciones a través de plantillas, planes de mayor volumen y servicios de consultoría.',
  'Execution oriented assistant: Focuses on doing real work such as sending emails, updating records, and deploying apps, not only drafting text.': 'Asistente orientado a la ejecución: Se enfoca en realizar trabajo real como enviar correos, actualizar registros y desplegar aplicaciones, no solo redactar texto.',
  'Strong integration coverage: Large connector catalog plus browser based automation covers most modern SaaS stacks out of the box.': 'Amplia cobertura de integraciones: Un gran catálogo de conectores más automatización basada en navegador cubre la mayoría de stacks SaaS modernos desde el inicio.',
  'Shared context across teams: Learns from public channels, tickets, and docs to build a richer understanding of how the organization operates.': 'Contexto compartido entre equipos: Aprende de canales públicos, tickets y documentos para construir una comprensión más rica de cómo opera la organización.',
  'Good fit for recurring workflows: Scheduled reports, audits, and check ins reduce manual follow up and status gathering.': 'Ideal para flujos de trabajo recurrentes: Informes programados, auditorías y seguimientos reducen el seguimiento manual y la reunión de estados.',
  'Transparent guardrails: Requests confirmation for high impact actions so teams retain control over production systems and external communication.': 'Resguardos transparentes: Solicita confirmación para acciones de alto impacto para que los equipos mantengan el control sobre sistemas de producción y comunicación externa.',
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
  'High-Quality Output: Delivers exceptionally natural and realistic voice outputs.': 'Salida de Alta Calidad: Produce voces excepcionalmente naturales y realistas.',
  'Versatility: Suitable for a wide array of applications, from audiobooks to virtual assistants.': 'Versatilidad: Apropiado para una amplia gama de aplicaciones, desde audiolibros hasta asistentes virtuales.',
  'Customization: Allows for the creation of unique voices tailored to specific needs.': 'Personalización: Permite crear voces únicas adaptadas a necesidades específicas.',
  'Accessibility: Enhances content accessibility for those with reading difficulties or visual impairments.': 'Accesibilidad: Mejora la accesibilidad del contenido para personas con dificultades de lectura o deficiencias visuales.',
  'Time Efficiency: Drastically reduces the time required to tag and organize digital content.': 'Eficiencia de Tiempo: Reduce drásticamente el tiempo necesario para etiquetar y organizar contenido digital.',
  'Enhanced Discoverability: Improves the searchability of photos and videos within digital libraries.': 'Mayor Descubribilidad: Mejora la capacidad de búsqueda de fotos y videos en bibliotecas digitales.',
  'Cost-Effective: Eliminates the need for manual keywording, thereby reducing operational costs.': 'Rentable: Elimina la necesidad de palabras clave manuales, reduciendo así los costos operativos.',
  'Scalability: Adaptable to both small-scale and large-scale digital asset management needs.': 'Escalabilidad: Adaptable a necesidades de gestión de activos digitales tanto a pequeña como a gran escala.',
  'Dependence on Internet Connectivity: Requires a stable internet connection for optimal performance.': 'Dependencia de Conectividad a Internet: Requiere una conexión a internet estable para un rendimiento óptimo.',
  'Learning Curve: New users may need some time to familiarize themselves with the tool\'s full capabilities.': 'Curva de Aprendizaje: Los nuevos usuarios pueden necesitar tiempo para familiarizarse con todas las capacidades de la herramienta.',
  'Potential for Over-Generalization: AI might sometimes generate too broad or irrelevant keywords, requiring manual refinement.': 'Posible Generalización Excesiva: La IA a veces puede generar palabras clave demasiado amplias o irrelevantes, requiriendo refinamiento manual.',
  'Streamlined Workflow: Boords\' storyboard generator simplifies the pre-production process, making it faster and less painful.': 'Flujo de Trabajo Optimizado: El generador de storyboards de Boords simplifica el proceso de preproducción, haciéndolo más rápido y menos tedioso.',
  'Highly Collaborative: The tool is built with remote teams in mind, facilitating clear and efficient communication across different locations.': 'Altamente Colaborativo: La herramienta está diseñada para equipos remotos, facilitando una comunicación clara y eficiente entre diferentes ubicaciones.',
  'Professional Presentation: Share storyboards and animatics with clients using password-protected presentations that reflect a sleek, professional image.': 'Presentación Profesional: Comparte storyboards y animatics con clientes usando presentaciones protegidas con contraseña que reflejan una imagen profesional y elegante.',
  'Versatile Export Options: Export storyboards in various formats like PDF, MP4 for animatics, Excel, Docx, and even After Effects.': 'Opciones de Exportación Versátiles: Exporta storyboards en varios formatos como PDF, MP4 para animatics, Excel, Docx e incluso After Effects.',
  'Specialized Use: The tool is highly specialized for storyboarding, which might limit its use for those seeking broader design functionalities.': 'Uso Especializado: La herramienta está altamente especializada en storyboarding, lo que podría limitar su uso para quienes buscan funcionalidades de diseño más amplias.',
  'Dependency on Internet: Being an online tool, it requires a stable internet connection for optimal performance.': 'Dependencia de Internet: Al ser una herramienta en línea, requiere una conexión a internet estable para un rendimiento óptimo.',
  'Serious time savings: Turns ongoing blog production into a background process that can drip feed articles while teams focus on product and distribution.': 'Ahorro serio de tiempo: Convierte la producción continua de blogs en un proceso de fondo que puede distribuir artículos mientras los equipos se enfocan en producto y distribución.',
  'Human sounding focus: Explicitly tuned to avoid generic robotic copy, with measured improvements against common AI detectors.': 'Enfoque en sonido humano: Explicitamente ajustado para evitar texto genérico robótico, con mejoras medibles contra detectores comunes de IA.',
  'Strong SEO structure out of the box: Articles arrive with headings, TLDR summaries, FAQs, and internal links already wired in.': 'Estructura SEO fuerte desde el inicio: Los artículos llegan con encabezados, resúmenes TLDR, FAQs y enlaces internos ya conectados.',
  'AI search readiness: GEO support means content is structured so AI assistants are more likely to cite the site in answers, not just Google search.': 'Listo para búsqueda de IA: El soporte GEO significa que el contenido está estructurado para que los asistentes de IA citen el sitio en sus respuestas, no solo en Google.',
  'Low friction onboarding: Users can start with a URL, receive a free analysis and article, then decide whether to scale up.': 'Incorporación sin fricción: Los usuarios pueden comenzar con una URL, recibir un análisis y artículo gratuito, y luego decidir si escalar.',
  'Not a full service SEO suite: It focuses on content production, so users still need separate tools or expertise for technical SEO and link building.': 'No es un suite SEO completo: Se centra en la producción de contenido, por lo que los usuarios aún necesitan herramientas separadas o experiencia en SEO técnico y construcción de enlaces.',
  'Content quality still depends on niche: Highly regulated or extremely specialist topics may require heavier editing by in house experts.': 'La calidad del contenido aún depende del nicho: Temas altamente regulados o extremadamente especializados pueden requerir más edición por expertos internos.',
  'Editor packages add cost: Fully hands off AI plus human review plans starting near one hundred dollars per month may stretch very small hobby projects.': 'Los paquetes de editor añaden costo: Los planes de IA más revisión humana totalmente desatendidos, desde cerca de cien dólares al mes, pueden ser demasiado para proyectos pequeños de hobby.',
  'Monthly file limits: Heavy users may hit plan caps quickly and need higher tiers or custom solutions.': 'Límites mensuales de archivos: Los usuarios intensivos pueden alcanzar los límites del plan rápidamente y necesitar niveles superiores o soluciones personalizadas.',
  'Cloud-based processing: Not ideal for organizations that require fully offline document handling.': 'Procesamiento en la nube: No es ideal para organizaciones que requieren manejo de documentos totalmente sin conexión.',
  'Variable accuracy on messy input: Handwritten notes or very poor scans can reduce naming quality and require manual checks.': 'Precisión variable en entrada desordenada: Notas manuscritas o escaneos muy deficientes pueden reducir la calidad del nombrado y requerir verificaciones manuales.',
  'Enhanced Productivity: By automating routine image processing tasks, Pixela AI allows users to focus on more creative aspects of their work.': 'Productividad Mejorada: Al automatizar tareas rutinarias de procesamiento de imágenes, Pixela AI permite a los usuarios enfocarse en aspectos más creativos de su trabajo.',
  'Quality Improvements: The AI-driven enhancements can significantly boost the quality of the final imagery.': 'Mejoras en Calidad: Las mejoras impulsadas por la IA pueden aumentar significativamente la calidad de las imágenes finales.',
  'Customizable Workflows: Pixela AI provides flexibility, allowing users to tailor the tool to their specific project requirements.': 'Flujos de Trabajo Personalizables: Pixela AI ofrece flexibilidad, permitiendo a los usuarios adaptar la herramienta a sus requisitos específicos del proyecto.',
  'Time-Saving: With its fast processing times, Pixela AI can reduce the turnaround time for image-related projects.': 'Ahorro de Tiempo: Con sus rápidos tiempos de procesamiento, Pixela AI puede reducir el tiempo de entrega de proyectos relacionados con imágenes.',
  'Dependency on JavaScript: Users must have JavaScript enabled to use Pixela AI effectively, which might be a hindrance in some environments.': 'Dependencia de JavaScript: Los usuarios deben tener JavaScript habilitado para usar Pixela AI efectivamente, lo cual puede ser un obstáculo en algunos entornos.',
  'Internet Reliance: Being an online tool, a stable internet connection is necessary for uninterrupted usage.': 'Dependencia de Internet: Al ser una herramienta en línea, se necesita una conexión a internet estable para un uso ininterrumpido.',
  'Learning Curve: New users may need time to fully grasp all the features and capabilities.': 'Curva de Aprendizaje: Los nuevos usuarios pueden necesitar tiempo para familiarizarse con todas las características y capacidades.',
  'Dependency on Internet: Requires a stable internet connection for optimal performance.': 'Dependencia de Internet: Requiere una conexión a internet estable para un rendimiento óptimo.',
  'Cost: While offering significant value, pricing might be a consideration for individual creators or small businesses.': 'Costo: Si bien ofrece un valor significativo, el precio puede ser una consideración para creadores individuales o pequeñas empresas.',
  'Initial Learning Curve: Users may need time to fully grasp all of Llama\'s advanced features.': 'Curva de Aprendizaje Inicial: Los usuarios pueden necesitar tiempo para comprender completamente todas las funciones avanzadas de Llama.',
  'Limited Integration: There might be constraints in integrating with specific third-party platforms.': 'Integración Limitada: Puede haber restricciones al integrarse con plataformas de terceros específicas.',
  'Contextual Understanding: Maintains coherent context across long conversations and complex queries.': 'Comprensión Contextual: Mantiene contexto coherente en conversaciones largas y consultas complejas.',
  'Multilingual Support: Handles multiple languages effectively for diverse user bases.': 'Soporte Multilingüe: Maneja múltiples idiomas efectivamente para bases de usuarios diversas.',
  'High-Quality Recording: Offers 4K video and separate audio tracks for each participant, ensuring professional-grade output.': 'Grabación de Alta Calidad: Ofrece video 4K y pistas de audio separadas para cada participante, asegurando una calidad profesional.',
  'Time-Saving Editing: The text-based editor and AI tools significantly reduce editing time without compromising quality.': 'Edición que Ahorra Tiempo: El editor basado en texto y las herramientas de IA reducen significativamente el tiempo de edición sin comprometer la calidad.',
  'Initial Setup Complexity: Some users may find the initial setup and navigation of advanced features a bit challenging.': 'Complejidad de Configuración Inicial: Algunos usuarios pueden encontrar la configuración inicial y navegación de funciones avanzadas un tanto desafiante.',
  'Limited Third-Party Integrations: Currently, the platform supports a limited range of third-party integrations.': 'Integraciones de Terceros Limitadas: Actualmente, la plataforma soporta un rango limitado de integraciones con terceros.',
  'Reduced Context Switching: Having AI, docs, chat, and tasks together means fewer tabs and less hunting through separate tools for missing context.': 'Reducción del Cambio de Contexto: Tener IA, documentos, chat y tareas juntos significa menos pestañas y menos búsqueda en herramientas separadas para encontrar contexto faltante.',
  'AI That Sees the Whole Workspace: Agents and AI search operate on shared context, which typically produces more relevant summaries, answers, and suggestions than isolated chatbots.': 'IA que Ve Todo el Espacio de Trabajo: Los agentes y la búsqueda de IA operan sobre contexto compartido, lo que típicamente produce resúmenes, respuestas y sugerencias más relevantes que los chatbots aislados.',
  'Early-Stage Product: Alpine is still young; external reviews and long-term reliability data are limited, and the ecosystem around it is just forming.': 'Producto en Etapas Tempranas: Alpine aún es joven; las reseñas externas y los datos de confiabilidad a largo plazo son limitados, y el ecosistema alrededor de él apenas se está formando.',
  'Integrations Still Emerging: The team plans broad integrations with email, meeting note takers, and other AI tools, but many of these remain on the roadmap rather than fully shipped.': 'Integraciones Aún Emergentes: El equipo planea integraciones amplias con correo electrónico, tomadores de notas de reuniones y otras herramientas de IA, pero muchas de ellas siguen en la hoja de ruta en lugar de estar completamente entregadas.',
  'Intuitive Interface: Canva\'s drag-and-drop functionality makes design accessible to everyone, regardless of experience level.': 'Interfaz Intuitiva: La funcionalidad de arrastrar y soltar de Canva hace que el diseño sea accesible para todos, independientemente del nivel de experiencia.',
  'Extensive Template Library: Offers thousands of customizable templates for social media, presentations, marketing materials, and more.': 'Biblioteca Extensa de Plantillas: Ofrece miles de plantillas personalizables para redes sociales, presentaciones, materiales de marketing y más.',
  'Built-in Media Library: Access to millions of stock photos, videos, illustrations, and icons included with subscription.': 'Biblioteca de Medios Integrada: Acceso a millones de fotos de stock, videos, ilustraciones e íconos incluidos con la suscripción.',
  'Collaboration Features: Multiple team members can work on designs simultaneously with real-time editing.': 'Funciones de Colaboración: Múltiples miembros del equipo pueden trabajar en diseños simultáneamente con edición en tiempo real.',
  'Magic Design Suggestions: AI-powered suggestions help users create on-brand content quickly.': 'Sugerencias de Diseño Mágico: Las sugerencias impulsadas por IA ayudan a los usuarios a crear contenido con la marca rápidamente.',
  'Free Tier Limitations: Many advanced features and premium assets require a Pro subscription.': 'Limitaciones del Plan Gratuito: Muchas funciones avanzadas y activos premium requieren una suscripción Pro.',
  'Occasional Performance Issues: Large or complex designs may experience lag or slow processing times.': 'Problemas Ocasionales de Rendimiento: Diseños grandes o complejos pueden experimentar lentitud o tiempos de procesamiento lentos.',
  'Dynamic Presentations: Unlike traditional slides, Prezi uses a zoomable canvas for more engaging and memorable presentations.': 'Presentaciones Dinámicas: A diferencia de las diapositivas tradicionales, Prezi usa un lienzo con zoom para presentaciones más atractivas y memorables.',
  'Spatial Relationships: Helps audiences understand connections between ideas through visual movement and positioning.': 'Relaciones Espaciales: Ayuda a las audiencias a entender conexiones entre ideas a través de movimiento visual y posicionamiento.',
  'Easy Sharing: Presentations can be shared online and viewed in any browser without additional software.': 'Compartición Fácil: Las presentaciones se pueden compartir en línea y ver en cualquier navegador sin software adicional.',
  'Steep Learning Curve: Creating effective Prezi presentations requires different skills than traditional slide design.': 'Curva de Aprendizaje Pronunciada: Crear presentaciones de Prezi efectivas requiere habilidades diferentes al diseño de diapositivas tradicional.',
  'Internet Required for Editing: Changes to presentations require an internet connection in the online editor.': 'Internet Requerido para Editar: Los cambios en las presentaciones requieren una conexión a internet en el editor en línea.',
  'AI Writing Assistance: Provides smart suggestions to improve grammar, style, and tone as you type.': 'Asistencia de Escritura con IA: Proporciona sugerencias inteligentes para mejorar gramática, estilo y tono mientras escribes.',
  'Real-time Collaboration: Multiple users can work on documents together with live cursor tracking.': 'Colaboración en Tiempo Real: Múltiples usuarios pueden trabajar en documentos juntos con seguimiento de cursor en vivo.',
  'Focus Mode: Distraction-free writing environment helps maintain concentration.': 'Modo Enfoque: Ambiente de escritura sin distracciones ayuda a mantener la concentración.',
  'Tone Adjustments: Easily shift the voice of your writing between formal, casual, and professional.': 'Ajuste de Tono: Cambia fácilmente la voz de tu escritura entre formal, casual y profesional.',
  'Limited Offline Capability: Most features require an active internet connection.': 'Capacidad Offline Limitada: La mayoría de las funciones requieren una conexión a internet activa.',
  'Privacy Concerns: Documents processed on external servers may raise data privacy questions for sensitive content.': 'Preocupaciones de Privacidad: Documentos procesados en servidores externos pueden generar preguntas de privacidad de datos para contenido sensible.',
  'Workflow Automation: Streamlines repetitive tasks allowing teams to focus on strategy.': 'Automatización de Flujos de Trabajo: Optimiza tareas repetitivas permitiendo a los equipos enfocarse en estrategia.',
  'Performance Analytics: Provides detailed insights into content performance and ROI.': 'Analítica de Rendimiento: Proporciona información detallada sobre el rendimiento del contenido y el ROI.',
  'Brand Consistency: Ensures all generated content aligns with brand guidelines and voice.': 'Consistencia de Marca: Asegura que todo el contenido generado se alinee con las directrices y voz de la marca.',
  'Scalability: Handles large volumes of content generation without sacrificing quality.': 'Escalabilidad: Maneja grandes volúmenes de generación de contenido sin sacrificar calidad.',
  'Complex Setup: Initial configuration and integration may require technical expertise.': 'Configuración Compleja: La configuración inicial e integración pueden requerir experiencia técnica.',
  'Cost for Small Teams: Pricing may be prohibitive for smaller organizations with limited budgets.': 'Costo para Pequeños Equipos: El precio puede ser prohibitivo para organizaciones más pequeñas con presupuestos limitados.',
  'Automated Scheduling: AI optimizes meeting times based on participant availability and preferences.': 'Programación Automatizada: La IA optimiza horarios de reuniones según la disponibilidad y preferencias de los participantes.',
  'Calendar Integration: Seamlessly syncs with popular calendar applications.': 'Integración con Calendario: Se sincroniza sin problemas con aplicaciones populares de calendario.',
  'Time Zone Intelligence: Automatically handles scheduling across multiple time zones.': 'Inteligencia de Zonas Horarias: Maneja automáticamente la programación en múltiples zonas horarias.',
  'Meeting Preparation: Provides agenda suggestions and relevant background information before meetings.': 'Preparación de Reuniones: Proporciona sugerencias de agenda e información relevante antes de las reuniones.',
  'Learning Period: The AI may need time to learn user preferences and scheduling patterns.': 'Período de Aprendizaje: La IA puede necesitar tiempo para aprender las preferencias de los usuarios y los patrones de programación.',
  'Dependence on Calendar Access: Requires access to calendar data for optimal scheduling recommendations.': 'Dependencia del Acceso al Calendario: Requiere acceso a datos del calendario para recomendaciones óptimas de programación.',
  'Rapid Article Summarization: Converts long research papers into digestible summaries in seconds.': 'Resúmenes Rápidos de Artículos: Convierte artículos de investigación largos en resúmenes digeribles en segundos.',
  'Reference Extraction: Automatically identifies and organizes citations and references.': 'Extracción de Referencias: Identifica y organiza automáticamente citas y referencias.',
  'Flashcard Generation: Creates study aids from key points in academic literature.': 'Generación de Tarjetas de Memoria: Crea ayudas de estudio a partir de puntos clave en literatura académica.',
  'Literature Review Support: Helps researchers systematically review and organize large bodies of work.': 'Soporte para Revisiones de Literatura: Ayuda a los investigadores a revisar y organizar sistemáticamente grandes cantidades de trabajo.',
  'Limited Customization: Summary format and depth may not suit all research needs.': 'Personalización Limitada: El formato y profundidad del resumen pueden no adaptarse a todas las necesidades de investigación.',
  'Subscription Required: Full features require a paid subscription.': 'Suscripción Requerida: Las funciones completas requieren una suscripción pagada.',
  'Limited Scope: Primarily focused on academic papers, not general web content.': 'Alcance Limitado: Principalmente enfocado en artículos académicos, no en contenido web general.',
  'Accuracy Dependencies: Quality of summaries depends on the clarity and structure of original papers.': 'Dependencias de Precisión: La calidad de los resúmenes depende de la claridad y estructura de los artículos originales.',
  'User-Friendly Interface: Easy to navigate for users of all skill levels.': 'Interfaz Amigable: Fácil de navegar para usuarios de todos los niveles de habilidad.',
  'Advanced AI Models: Leverages state-of-the-art language models for superior results.': 'Modelos de IA Avanzados: Aprovecha modelos de lenguaje de vanguardia para resultados superiores.',
  'Multiple Language Support: Supports translation and content creation in dozens of languages.': 'Soporte de Múltiples Idiomas: Soporta traducción y creación de contenido en docenas de idiomas.',
  'Secure Data Handling: Implements robust security measures to protect user data.': 'Manejo Seguro de Datos: Implementa medidas de seguridad robustas para proteger los datos del usuario.',
  'Regular Updates: Continuous improvements with new features and capabilities released regularly.': 'Actualizaciones Regulares: Mejoras continuas con nuevas funciones y capacidades lanzadas regularmente.',
  'Strong privacy posture: The alias-based masking approach protects personal and confidential data while keeping AI performance usable, which is attractive for regulated and data-sensitive environments.': 'Postura sólida de privacidad: El enfoque de enmascaramiento basado en alias protege los datos personales y confidenciales mientras mantiene el rendimiento de la IA usable, lo cual es atractivo para entornos regulados y sensibles a datos.',
  'Enterprise-friendly governance: Built-in audit logs, policies, and access controls give security, legal, and compliance teams the oversight they expect from other core enterprise systems.': 'Gobernanza amigable para empresas: Registros de auditoría integrados, políticas y controles de acceso dan a los equipos de seguridad, legales y cumplimiento la supervisión que esperan de otros sistemas empresariales centrales.',
  'Vendor independence: By operating as an independent trust layer, it lets customers change or mix AI providers without rewriting their safety and privacy controls every time.': 'Independencia del proveedor: Al operar como una capa de confianza independiente, permite a los clientes cambiar o mezclar proveedores de IA sin reescribir sus controles de seguridad y privacidad cada vez.',
  'Improved AI adoption with less friction: Security teams can approve more AI initiatives because Guardrail Technologies gives them tools to constrain risk instead of defaulting to "no."': 'Mejor adopción de IA con menos fricción: Los equipos de seguridad pueden aprobar más iniciativas de IA porque Guardrail Technologies les da herramientas para restringir el riesgo en lugar de limitarse a decir "no".',
  'Designed for scale: Modular architecture and alignment with major cloud platforms make it suitable for organizations rolling out AI to many departments and applications.': 'Diseñado para escalar: Arquitectura modular y alineación con las principales plataformas en la nube lo hacen adecuado para organizaciones que implementan IA en muchos departamentos y aplicaciones.',
};

function translateItem(item) {
  if (!item || typeof item !== 'string') return item;
  return T[item] || item;
}

function allTranslated(items) {
  if (!items || !Array.isArray(items)) return true;
  return items.every(item => !item || T[item]);
}

async function main() {
  const BATCH = parseInt(process.argv[2] || '30');
  
  const { data: tools } = await supabase
    .from('tools')
    .select('id,name,pros,cons,pros_es,cons_es')
    .limit(BATCH * 4);

  const identical = (tools||[]).filter(t => t.pros && t.pros_es && JSON.stringify(t.pros) === JSON.stringify(t.pros_es));
  const mixed = (tools||[]).filter(t => {
    if (!t.pros || !t.pros_es || !Array.isArray(t.pros) || !Array.isArray(t.pros_es)) return false;
    if (t.pros.length === 0 || t.pros_es.length === 0) return false;
    return t.pros[0] === t.pros_es[0];
  });

  const toTranslate = [...identical, ...mixed].slice(0, BATCH);

  if (toTranslate.length === 0) {
    console.log('No tools need translation.');
    return;
  }

  console.log(`Processing ${toTranslate.length} tools (${identical.length} identical, ${mixed.length} mixed)...`);

  let updated = 0;
  for (const tool of toTranslate) {
    const isIdentical = JSON.stringify(tool.pros) === JSON.stringify(tool.pros_es);
    
    // For identical tools: only update if ALL pros have translations
    if (isIdentical) {
      if (!allTranslated(tool.pros)) {
        console.log(`  SKIP ${tool.name}: not all pros translatable (${tool.pros.length} items)`);
        continue;
      }
    }
    
    // For mixed or identical: translate what we can
    const pros_es = (tool.pros||[]).map(p => translateItem(p));
    const cons_es = (tool.cons||[]).map(c => translateItem(c));
    
    const changedPros = pros_es.some((p, i) => p !== (tool.pros||[])[i]);
    const changedCons = cons_es.some((c, i) => c !== (tool.cons||[])[i]);
    
    if (changedPros || changedCons) {
      await supabase.from('tools').update({ pros_es, cons_es }).eq('id', tool.id);
      updated++;
      const changes = [];
      if (changedPros) changes.push('pros_es');
      if (changedCons) changes.push('cons_es');
      console.log(`  ${tool.name}: updated ${changes.join(', ')}`);
    }
  }

  console.log(`Done: ${updated} tools updated`);
}

main().catch(e => { console.error('Fatal:', e); process.exit(1); });
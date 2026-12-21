#!/usr/bin/env node
'use strict';

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const fs = require('fs');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const tools = JSON.parse(fs.readFileSync('.remaining_tools.json', 'utf8'));

// Complete phrase translations - key is English, value is Spanish
// Order matters: more specific phrases first
const PHRASES = {
  // Comet
  "Time Efficiency: Reduces the need for manual task handling, saving hours on repetitive workflows.": "Eficiencia de Tiempo: Reduce la necesidad de manejo manual de tareas, ahorrando horas en flujos de trabajo repetitivos.",
  "Contextual Continuity: Preserves context across browsing activities, minimizing disruption and tab overload.": "Continuidad Contextual: Conserva el contexto entre actividades de navegación, minimizando interrupciones y sobrecarga de pestañas.",
  "Proactive Intelligence: Offers reminders and suggestions that help keep tasks on track.": "Inteligencia Proactiva: Ofrece recordatorios y sugerencias que ayudan a mantener las tareas en curso.",
  "Enterprise Ready: Meets strong compliance requirements, making it suitable for businesses with high data security needs.": "Listo para Empresas: Cumple con estrictos requisitos de cumplimiento, haciéndolo adecuado para negocios con altas necesidades de seguridad de datos.",
  "User Familiarity: Retains the layout and structure of traditional Chromium browsers, lowering the learning curve.": "Familiaridad del Usuario: Conserva el diseño y estructura de los navegadores Chromium tradicionales, reduciendo la curva de aprendizaje.",
  "High Pricing Barrier: Currently available only to Perplexity Max subscribers at $200 per month, limiting accessibility.": "Barrera de Precio Alto: Actualmente disponible solo para suscriptores de Perplexity Max a $200 por mes, limitando la accesibilidad.",
  "Early-Stage Development: Some features remain experimental and may not yet deliver consistently polished results.": "Desarrollo en Etapa Inicial: Algunas funciones permanecen experimentales y pueden aún no entregar resultados consistentemente pulidos.",
  "Agentic Security Concerns: AI task automation can occasionally be vulnerable if misdirected, creating risks in sensitive workflows.": "Preocupaciones de Seguridad de Agentes: La automatización de tareas de IA puede ocasionalmente ser vulnerable si se desvía, creando riesgos en flujos de trabajo sensibles.",

  // Dreamina
  "Creative Flexibility: Supports a wide range of artistic applications, making it suitable for various creative projects.": "Flexibilidad Creativa: Soporta una amplia gama de aplicaciones artísticas, haciéndolo adecuado para varios proyectos creativos.",
  "User-Friendly Interface: Intuitive design ensures that even beginners can navigate and utilize the tool effectively.": "Interfaz Amigable: El diseño intuitivo asegura que incluso los principiantes puedan navegar y utilizar la herramienta efectivamente.",
  "High-Quality Output: Generates visually appealing and professional-grade images.": "Salida de Alta Calidad: Genera imágenes visualmente atractivas y de calidad profesional.",
  "Community Inspiration: Users can explore creations from others for inspiration, fostering a collaborative creative environment.": "Inspiración de la Comunidad: Los usuarios pueden explorar creaciones de otros para inspirarse, fomentando un entorno creativo colaborativo.",
  "Initial Learning Curve: New users might require some time to fully explore and utilize all available features.": "Curva de Aprendizaje Inicial: Los nuevos usuarios podrían requerir algo de tiempo para explorar y utilizar completamente todas las funciones disponibles.",
  "Limited Integration: Few options for integrating with external platforms or tools.": "Integración Limitada: Pocas opciones para integrarse con plataformas o herramientas externas.",
  "Resource Intensive: May require significant system resources for optimal performance.": "Intensivo en Recursos: Puede requerir recursos significativos del sistema para un rendimiento óptimo.",

  // echowin
  "Increased Efficiency: Businesses report up to a 5X increase in customer appointments with AI-powered phone agents.": "Mayor Eficiencia: Los negocios reportan hasta un aumento de 5X en citas de clientes con agentes telefónicos impulsados por IA.",
  "Cost-Effective: Eliminates overtime costs with 24/7 availability.": "Rentable: Elimina costos de horas extra con disponibilidad 24/7.",
  "Scalability: Seamlessly handles unlimited concurrent calls, ensuring no missed opportunities.": "Escalabilidad: Maneja sin problemas llamadas concurrentes ilimitadas, asegurando que no se pierdan oportunidades.",
  "Integration Capability: Connects with over 7000 apps via Zapier, including native integrations with tools like Google Calendar.": "Capacidad de Integración: Conecta con más de 7000 aplicaciones vía Zapier, incluyendo integraciones nativas con herramientas como Google Calendar.",
  "Initial Setup Time: While setup is straightforward, customization for specific business needs may require additional time.": "Tiempo de Configuración Inicial: Aunque la configuración es directa, la personalización para necesidades específicas del negocio puede requerir tiempo adicional.",
  "Complex Inquiries: Handling highly complex inquiries might still need human intervention.": "Consultas Complejas: Manejar consultas altamente complejas podría aún necesitar intervención humana.",
  "Voice Customization: While customizable, finding the perfect voice match for your brand could require some trial and error.": "Personalización de Voz: Aunque personalizable, encontrar la voz perfecta para tu marca podría requerir algo de prueba y error.",

  // AI HUB by Picsart
  "One integration for many models: Reduces engineering effort by avoiding separate auth, SDKs, and monitoring per provider.": "Una integración para muchos modelos: Reduce el esfuerzo de ingeniería evitando auth, SDKs y monitoreo separados por proveedor.",
  "Strong fit for creative workloads: Focus on visual and media generation suits design, marketing, social, and UGC products.": "Ideal para cargas de trabajo creativas: El enfoque en generación visual y de medios suits diseño, marketing, redes sociales y productos UGC.",
  "Faster experimentation: Built in testing and pinning make it easier to decide which model balances quality, speed, and cost.": "Experimentación más rápida: Las pruebas y pinning incorporados hacen más fácil decidir qué modelo equilibra calidad, velocidad y coste.",
  "Enterprise ready posture: Certifications, access controls, and a formal trust center suit security conscious buyers.": "Postura de empresa: Certificaciones, controles de acceso y un centro de confianza formal suit compradores conscientes de seguridad.",
  "Frequent model additions: New providers and versions show up quickly, so teams can try fresh options without extra code.": "Adiciones frecuentes de modelos: Nuevos proveedores y versiones aparecen rápidamente, así que los equipos pueden probar opciones frescas sin código extra.",
  "Limited pricing transparency: Credit based rates are visible per model, but dollar costs and discounts are not fully public.": "Transparencia de precios limitada: Las tasas basadas en créditos son visibles por modelo, pero los costos en dólares y descuentos no son completamente públicos.",
  "Creative centric catalog: Organizations focused on noncreative AI (analytics, back office automation) may find the hub less aligned to their needs.": "Catálogo centrado en lo creativo: Organizaciones enfocadas en IA no creativa (analítica, automatización de oficina trasera) pueden encontrar el hub menos alineado con sus necesidades.",
  "Operational dependence: Workflows, routing, and monitoring sit inside Picsart's stack, which can add friction if a company later wants to migrate away.": "Dependencia operativa: Flujos de trabajo, enrutamiento y monitoreo están dentro del stack de Picsart, lo cual puede añadir fricción si una empresa más tarde quiere migrar.",

  // SEOZilla
  "Serious time savings: Turns ongoing blog production into a background process that can drip feed articles while teams focus on product and distribution.": "Ahorro serio de tiempo: Convierte la producción continua de blogs en un proceso de fondo que puede distribuir artículos mientras los equipos se enfocan en producto y distribución.",
  "Human sounding focus: Explicitly tuned to avoid generic robotic copy, with measured improvements against common AI detectors.": "Enfoque en sonido humano: Explícitamente ajustado para evitar copy genérico robótico, con mejorasmedidas contra detectores comunes de IA.",
  "Strong SEO structure out of the box: Articles arrive with headings, TLDR summaries, FAQs, and internal links already wired in.": "Estructura SEO fuerte desde el inicio: Los artículos llegan con encabezados, resúmenes TLDR, FAQs y enlaces internos ya cableados.",
  "AI search readiness: GEO support means content is structured so AI assistants are more likely to cite the site in answers, not just Google search.": "Preparación para búsqueda AI: El soporte GEO significa que el contenido está estructurado para que los asistentes de IA sean más propensos a citar el sitio en respuestas, no solo en búsqueda de Google.",
  "Low friction onboarding: Users can start with a URL, receive a free analysis and article, then decide whether to scale up.": "Onboarding de baja fricción: Los usuarios pueden comenzar con una URL, recibir un análisis y artículo gratis, y luego decidir si escalar.",
  "Not a full service SEO suite: It focuses on content production, so users still need separate tools or expertise for technical SEO and link building.": "No es un suite SEO completo: Se enfoca en producción de contenido, así que los usuarios aún necesitan herramientas separadas o experiencia para SEO técnico y construcción de enlaces.",
  "Content quality still depends on niche: Highly regulated or extremely specialist topics may require heavier editing by in house experts.": "La calidad del contenido aún depende del nicho: Temas altamente regulados o extremadamente especialistas pueden requerir más edición por expertos internos.",
  "Editor packages add cost: Fully hands off AI plus human review plans starting near one hundred dollars per month may stretch very small hobby projects.": "Los paquetes de editor añaden costo: Planes de IA más revisión humana casi desde cien dólares por mes pueden ser demasiado para proyectos de hobby muy pequeños.",

  // Viktor
  "Execution oriented assistant: Focuses on doing real work such as sending emails, updating records, and deploying apps, not only drafting text.": "Asistente orientado a la ejecución: Se enfoca en realizar trabajo real como enviar correos, actualizar registros y desplegar aplicaciones, no solo redactar texto.",
  "Strong integration coverage: Large connector catalog plus browser based automation covers most modern SaaS stacks out of the box.": "Amplia cobertura de integraciones: Gran catálogo de conectores más automatización basada en navegador cubre la mayoría de stacks SaaS modernos desde el inicio.",
  "Shared context across teams: Learns from public channels, tickets, and docs to build a richer understanding of how the organization operates.": "Contexto compartido entre equipos: Aprende de canales públicos, tickets y documentos para construir una comprensión más rica de cómo opera la organización.",
  "Good fit for recurring workflows: Scheduled reports, audits, and check ins reduce manual follow up and status gathering.": "Ideal para flujos de trabajo recurrentes: Informes programados, auditorías y check-ins reducen el seguimiento manual y la reunión de estados.",
  "Transparent guardrails: Requests confirmation for high impact actions so teams retain control over production systems and external communication.": "Resguardos transparentes: Solicita confirmación para acciones de alto impacto para que los equipos mantengan el control sobre sistemas de producción y comunicación externa.",
  "Workspace wide sharing model: Integrations and context are shared across the workspace, which can be awkward for highly personal or sensitive accounts until Private Mode and RBAC arrive.": "Modelo de compartición de espacio de trabajo: Las integraciones y el contexto se comparten en todo el espacio de trabajo, lo cual puede ser incómodo para cuentas altamente personales o sensibles hasta que lleguen el Modo Privado y RBAC.",
  "Heavily centered on Slack today: Although work extends to other tools, interaction is primarily Slack based, so non Slack teams gain less.": "Fuertemente centrado en Slack hoy: Aunque el trabajo se extiende a otras herramientas, la interacción es principalmente basada en Slack, así que equipos sin Slack ganan menos.",
  "Credit based usage can be tricky to plan: Teams with spiky or experimental workloads may need time to understand how many credits they consistently consume.": "El uso basado en créditos puede ser complicado de planificar: Equipos con cargas de trabajo irregulares o experimentales pueden necesitar tiempo para entender cuántos créditos consumen consistentemente.",

  // Langotalk
  "24/7 Accessibility: Learn anytime, anywhere, without the constraints of scheduling or physical presence.": "Accesibilidad 24/7: Aprende en cualquier momento, en cualquier lugar, sin las restricciones de programación o presencia física.",
  "Customized Learning Experience: AI tutors adapt to each user's learning style and preferences.": "Experiencia de Aprendizaje Personalizada: Los tutores de IA se adaptan al estilo de aprendizaje y preferencias de cada usuario.",
  "Comprehensive Grammar Review: Detailed corrections and tips aid in grasping complex grammatical rules.": "Revisión Gramatical Completa: Correcciones detalladas y consejos ayudan a dominar reglas gramaticales complejas.",
  "Community Support: Access to a community of language learners and a wide range of lessons enhances the learning journey.": "Soporte de la Comunidad: Acceso a una comunidad de aprendices de idiomas y una amplia gama de lecciones mejora el viaje de aprendizaje.",
  "Over-reliance on AI: May not fully replicate the nuances of conversation with a native speaker.": "Dependencia excesiva de IA: Puede que no replique totalmente las sutilezas de la conversación con un hablante nativo.",
  "Internet Dependency: Requires a stable internet connection for uninterrupted learning.": "Dependencia de Internet: Requiere una conexión a internet estable para aprendizaje ininterrumpido.",
  "Adaptation Time: Some users may need time to adjust to learning solely through AI interaction.": "Tiempo de Adaptación: Algunos usuarios pueden necesitar tiempo para adaptarse a aprender únicamente a través de interacción con IA.",

  // Numra
  "Enhanced Productivity: Automates time-consuming tasks, allowing the finance team to focus on strategic activities.": "Productividad Mejorada: Automatiza tareas que consumen mucho tiempo, permitiendo al equipo de finanzas enfocarse en actividades estratégicas.",
  "Error Reduction: Intelligent automations mean fewer mistakes in financial processes.": "Reducción de Errores: Las automatizaciones inteligentes significan menos errores en procesos financieros.",
  "Stress Reduction: Reduces the workload on staff, boosting morale and job satisfaction.": "Reducción de Estrés: Reduce la carga de trabajo del personal, aumentando la moral y satisfacción laboral.",
  "Scalability: Facilitates scaling of finance operations without a corresponding increase in team size.": "Escalabilidad: Facilita el escalado de operaciones financieras sin un aumento correspondiente en el tamaño del equipo.",
  "Dependency on Digital Infrastructure: Requires robust digital systems and reliable internet connectivity.": "Dependencia de Infraestructura Digital: Requiere sistemas digitales robustos y conectividad a internet confiable.",
  "Integration Complexity: While Numra is highly compatible, integrating with less common systems can be complex and may require custom solutions.": "Complejidad de Integración: Aunque Numra es altamente compatible, integrarse con sistemas menos comunes puede ser complejo y puede requerir soluciones personalizadas.",

  // Hour One
  "Efficiency in Production: Create videos quickly without the need for professional videographers or complex equipment.": "Eficiencia en la Producción: Crea videos rápidamente sin necesidad de videógrafos profesionales o equipos complejos.",
  "Enhanced Engagement: Leverage the power of video to retain audience attention and improve message recall.": "Mayor Compromiso: Aprovecha el poder del video para retener la atención de la audiencia y mejorar el recuerdo del mensaje.",
  "Cost and Time Savings: Save up to 90% of your time and budget compared to traditional video production methods.": "Ahorro de Costes y Tiempo: Ahorra hasta el 90% de tu tiempo y presupuesto comparado con métodos tradicionales de producción de video.",
  "Ease of Use: Benefit from the plug-and-play platform, suitable for users without design or editing skills.": "Facilidad de Uso: Benefíciate de la plataforma plug-and-play, adecuada para usuarios sin habilidades de diseño o edición.",
  "Learning Curve: New users may require some time to get accustomed to the various features and capabilities.": "Curva de Aprendizaje: Los nuevos usuarios pueden requerir tiempo para acostumbrarse a las varias funciones y capacidades.",
  "Dependency on Technology: As an AI-driven platform, there can be limitations in creativity that human video producers might offer.": "Dependencia de la Tecnología: Como plataforma impulsada por IA, puede haber limitaciones en creatividad que los productores de video humanos podrían ofrecer.",
  "Internet Requirement: Being an online platform, it requires a stable internet connection for uninterrupted usage.": "Requisito de Internet: Al ser una plataforma en línea, requiere una conexión a internet estable para uso ininterrumpido.",

  // Guardrail Technologies
  "Strong privacy posture: The alias-based masking approach protects personal and confidential data while keeping AI performance usable, which is attractive for regulated and data-sensitive environments.": "Postura sólida de privacidad: El enfoque de enmascaramiento basado en alias protege datos personales y confidenciales mientras mantiene el rendimiento de IA utilizable, lo cual es atractivo para entornos regulados y sensibles a datos.",
  "Enterprise-friendly governance: Built-in audit logs, policies, and access controls give security, legal, and compliance teams the oversight they expect from other core enterprise systems.": "Gobernanza adaptada a empresas: Logs de auditoría integrados, políticas y controles de acceso dan a los equipos de seguridad, legal y cumplimiento la supervisión que esperan de otros sistemas empresariales centrales.",
  "Vendor independence: By operating as an independent trust layer, it lets customers change or mix AI providers without rewriting their safety and privacy controls every time.": "Independencia de proveedores: Al operar como una capa de confianza independiente, permite a los clientes cambiar o mezclar proveedores de IA sin reescribir sus controles de seguridad y privacidad cada vez.",
  "Improved AI adoption with less friction: Security teams can approve more AI initiatives because Guardrail Technologies gives them tools to constrain risk instead of defaulting to 'no.'": "Adopción de IA mejorada con menos fricción: Los equipos de seguridad pueden aprobar más iniciativas de IA porque Guardrail Technologies les da herramientas para restringir riesgo en lugar de defaultear a 'no'.",
  "Designed for scale: Modular architecture and alignment with major cloud platforms make it suitable for organizations rolling out AI to many departments and applications.": "Diseñado para escalar: Arquitectura modular y alineación con plataformas cloud importantes lo hacen adecuado para organizaciones que implementan IA en muchos departamentos y aplicaciones.",
  "Enterprise focus over SMB: Positioning and deployment are clearly aimed at midmarket and large enterprises, so smaller teams looking for a quick self-serve option may find it out of reach.": "Enfoque en empresa sobre PME: El posicionamiento y despliegue están claramente dirigidos a empresas medianas y grandes, así que equipos más pequeños buscando una opción rápida de autoservicio pueden encontrarlo fuera de alcance.",
  "Initial rollout effort: Capturing policies, roles, and workflows inside the platform requires planning across security, IT, and business units, which can slow first deployments.": "Esfuerzo de implementación inicial: Capturar políticas, roles y flujos de trabajo dentro de la plataforma requiere planificación a través de seguridad, TI y unidades de negocio, lo cual puede ralentizar los primeros despliegues.",
  "No transparent public pricing: Lack of published plan tiers or unit pricing makes early budgeting harder and forces interested teams into a sales process before they can estimate total cost.": "Sin precios públicos transparentes: La falta de niveles de plan publicados o precios unitarios hace el presupuesto inicial más difícil y obliga a equipos interesados a un proceso de ventas antes de que puedan estimar el costo total.",

  // Free AI Resume Generator
  "Eficiencia de Tiempo: The tool significantly reduces the time required to create a resume, completing the process in just one minute.": "Eficiencia de Tiempo: La herramienta reduce significativamente el tiempo requerido para crear un currículum, completando el proceso en solo un minuto.",
  "Interfaz Amigable: Its Diseño Intuitivo makes it accessible even for those with limited technical skills.": "Interfaz Amigable: Su diseño intuitivo lo hace accesible incluso para aquellos con habilidades técnicas limitadas.",
  "Rentable: The service is available for free, providing high value without any financial investment.": "Rentable: El servicio está disponible gratis, proporcionando alto valor sin ninguna inversión financiera.",
  "ATS Optimization: Ensures resumes are formatted to pass applicant tracking systems, increasing the likelihood of reaching hiring managers.": "Optimización ATS: Asegura que los currículums estén formateados para pasar los sistemas de seguimiento de aplicantes, aumentando la probabilidad de llegar a los gerentes de contratación.",

  // AI Storyboard Generator
  "Streamlined Workflow: Boords' storyboard generator simplifies the pre-production process, making it faster and less painful.": "Flujo de Trabajo Optimizado: El generador de storyboards de Boord simplifica el proceso de pre-producción, haciéndolo más rápido y menos doloroso.",
  "Highly Collaborative: The tool is built with remote teams in mind, facilitating clear and efficient communication across different locations.": "Altamente Colaborativo: La herramienta está construida pensando en equipos remotos, facilitando comunicación clara y eficiente a través de diferentes ubicaciones.",
  "Professional Presentation: Share storyboards and animatics with clients using password-protected presentations that reflect a sleek, professional image.": "Presentación Profesional: Comparte storyboards y animatics con clientes usando presentaciones protegidas con contraseña que reflejan una imagen elegante y profesional.",
  "Versátil Export Options: Export storyboards in various formats like PDF, MP4 for animatics, Excel, Docx, and even After Effects.": "Opciones de Exportación Versátiles: Exporta storyboards en varios formatos como PDF, MP4 para animatics, Excel, Docx e incluso After Effects.",

  // Ivo
  "Eficiencia de Tiempo: On average, users save about 45 minutes of review time per contract, translating into a 75% overall Eficiencia gain.": "Eficiencia de Tiempo: En promedio, los usuarios ahorran aproximadamente 45 minutos de tiempo de revisión por contrato, traduciéndose en una ganancia de eficiencia del 75%.",
  "Customization: Tailors its functionality to align with a company's specific legal terminology and guidelines.": "Personalización: Adapta su funcionalidad para alinearse con la terminología legal específica y guidelines de una empresa.",
  "Comprehensive Support: Compatible with major document formats, facilitating a wide range of legal review processes.": "Soporte Completo: Compatible con formatos de documento principales, facilitando una amplia gama de procesos de revisión legal.",
  "Security: Prioritizes the safety and security of contracts with industry-recognized security certifications.": "Seguridad: Prioriza la seguridad de los contratos con certificaciones de seguridad reconocidas por la industria.",

  // Rad AI
  "Increased Eficiencia: Radiologists can save over 60 minutes per shift, allowing more time for patient care and reducing administrative burdens.": "Mayor Eficiencia: Los radiólogos pueden ahorrar más de 60 minutos por turno, permitiendo más tiempo para el cuidado del paciente y reduciendo cargas administrativas.",
  "Reduced Burnout: Automation of repetitive tasks and fewer words required for dictation help decrease mental fatigue and burnout.": "Quemado Reducido: La automatización de tareas repetitivas y menos palabras requeridas para la dictación ayudan a disminuir la fatiga mental y el quemado.",
  "Enhanced Accuracy: Improved report accuracy leads to better patient outcomes and greater professional satisfaction.": "Precisión Mejorada: La precisión mejorada de informes lleva a mejores resultados para pacientes y mayor satisfacción profesional.",
  "Sin Interrupciones Integration: Easily integrates with existing hospital and imaging systems, ensuring smooth workflow transitions.": "Integración Sin Interrupciones: Se integra fácilmente con sistemas existentes de hospital e imagenología, asegurando transiciones fluidas de flujo de trabajo.",

  // Werd
  "Eficiencia de Tiempo: Streamlines Creación de Contenido by automating planning and execution, reducing the time spent on manual tasks.": "Eficiencia de Tiempo: Optimiza la creación de contenido automatizando planificación y ejecución, reduciendo el tiempo dedicado a tareas manuales.",
  "Rentable: Offers a budget-friendly solution for high-quality Creación de Contenido without the need for a full team.": "Rentable: Ofrece una solución económica para creación de contenido de alta calidad sin necesidad de un equipo completo.",
  "Interfaz Amigable: Diseño Intuitivo makes it accessible even for those with minimal technical expertise.": "Interfaz Amigable: El diseño intuitivo lo hace accesible incluso para aquellos con experiencia técnica mínima.",
  "SEO-Driven Content: Ensures your content is optimized for search engines, improving your chances of ranking higher with less effort.": "Contenido Impulsado por SEO: Asegura que tu contenido esté optimizado para motores de búsqueda, mejorando tus posibilidades de posicionarte más alto con menos esfuerzo.",

  // Gumloop
  "Facilidad de Uso: La interfaz intuitiva de arrastrar y soltar hace que sea accesible para usuarios sin experiencia técnica.": "Facilidad de Uso: La interfaz intuitiva de arrastrar y soltar hace que sea accesible para usuarios sin experiencia técnica.",
  "Seguridad Integral: El cifrado avanzado y el cumplimiento de estándares de la industria garantizan una sólida protección de datos.": "Seguridad Integral: El cifrado avanzado y el cumplimiento de estándares de la industria garantizan una sólida protección de datos.",
  "Escalabilidad: Los recursos de computación de auto-escalamiento permiten al sistema adaptarse a diferentes demandas, asegurando un rendimiento óptimo.": "Escalabilidad: Los recursos de computación de auto-escalamiento permiten al sistema adaptarse a diferentes demandas, asegurando un rendimiento óptimo.",
  "Flujos de Trabajo Preconstruidos: Los usuarios pueden aprovechar plantillas creadas por la comunidad para evitar la curva de aprendizaje y comenzar a automatizar rápidamente.": "Flujos de Trabajo Preconstruidos: Los usuarios pueden aprovechar plantillas creadas por la comunidad para evitar la curva de aprendizaje y comenzar a automatizar rápidamente.",

  // LogoAI
  "Eficiencia en el Diseño: Reduce el tiempo y esfuerzo en la creación de logotipos y establecimiento de identidad de marca.": "Eficiencia en el Diseño: Reduce el tiempo y esfuerzo en la creación de logotipos y establecimiento de identidad de marca.",
  "Relación Costo-Beneficio: Ofrece soluciones de diseño profesional a una fracción del costo de contratar un diseñador.": "Relación Costo-Beneficio: Ofrece soluciones de diseño profesional a una fracción del costo de contratar un diseñador.",
  "Facilidad de Uso: Plataforma intuitiva que hace la creación de logotipos y contenido de marca accesible para usuarios de todos los niveles.": "Facilidad de Uso: Plataforma intuitiva que hace la creación de logotipos y contenido de marca accesible para usuarios de todos los niveles.",
  "Versatilidad: Satisface diversas necesidades, desde pequeñas empresas hasta proyectos personales, con una amplia gama de opciones de diseño.": "Versatilidad: Satisface diversas necesidades, desde pequeñas empresas hasta proyectos personales, con una amplia gama de opciones de diseño.",

  // Tangia
  "Enhanced Viewer Engagement: Provides tools that make streams more interactive and fun.": "Mayor Compromiso del Espectador: Proporciona herramientas que hacen los streams más interactivos y divertidos.",
  "Customization: Offers a wide range of customizations to personalize the streaming experience.": "Personalización: Ofrece una amplia gama de personalizaciones para personalizar la experiencia de streaming.",
  "Versatile Compatibility: Works with any streaming software supporting browser sources.": "Compatibilidad Versátil: Funciona con cualquier software de streaming que soporte fuentes de navegador.",
  "Community Building: Helps in creating a more interactive and loyal viewer base.": "Construcción de Comunidad: Ayuda a crear una base de espectadores más interactiva y leal.",

  // You
  "Eficiencia Mejorada: Reduce significativamente el tiempo dedicado a buscar información proporcionando resultados más relevantes.": "Eficiencia Mejorada: Reduce significativamente el tiempo dedicado a buscar información proporcionando resultados más relevantes.",
  "Protección de Privacidad: Prioriza la privacidad del usuario, permitiendo una experiencia de búsqueda segura sin comprometer datos personales.": "Protección de Privacidad: Prioriza la privacidad del usuario, permitiendo una experiencia de búsqueda segura sin comprometer datos personales.",
  "Integración Adaptable: Se integra fácilmente con varias plataformas, mejorando su utilidad en diferentes aplicaciones.": "Integración Adaptable: Se integra fácilmente con varias plataformas, mejorando su utilidad en diferentes aplicaciones.",
  "Altamente Intuitivo: La interfaz de usuario está diseñada para ser directa, garantizando una experiencia de usuario fluida.": "Altamente Intuitivo: La interfaz de usuario está diseñada para ser directa, garantizando una experiencia de usuario fluida.",

  // Uberduck
  "Creative Flexibility: Offers a plethora of possibilities for musicians, creative agencies, and developers to experiment with AI vocals.": "Flexibilidad Creativa: Ofrece una plétora de posibilidades para que músicos, agencias creativas y desarrolladores experimenten con voces de IA.",
  "Interfaz Amigable: Designed for simplicity, ensuring an intuitive user experience.": "Interfaz Amigable: Diseñado para la simplicidad, asegurando una experiencia de usuario intuitiva.",
  "High Engagement Potential: AI-generated content can drive engagement, especially when personalized for individual users or audiences.": "Alto Potencial de Compromiso: El contenido generado por IA puede impulsar el compromiso, especialmente cuando se personaliza para usuarios o audiencias individuales.",
  "Community Engagement: Fosters a community of creators through challenges and competitions like the Grimes AI Challenge.": "Compromiso de la Comunidad: Fomenta una comunidad de creadores a través de desafíos y competencias como el Grimes AI Challenge.",

  // Wallpapers.fyi
  "Variedad Infinita: La generación impulsada por IA asegura un array interminable de fondos de pantalla, ofreciendo diseños únicos con cada actualización.": "Variedad Infinita: La generación impulsada por IA asegura un array interminable de fondos de pantalla, ofreciendo diseños únicos con cada actualización.",
  "Conveniencia para el Usuario: Las actualizaciones automáticas proporcionan a los usuarios fondos de pantalla frescos sin esfuerzo.": "Conveniencia para el Usuario: Las actualizaciones automáticas proporcionan a los usuarios fondos de pantalla frescos sin esfuerzo.",
  "Personalización: Adaptado para atender diferentes gustos, añadiendo un toque personal a los dispositivos digitales.": "Personalización: Adaptado para atender diferentes gustos, añadiendo un toque personal a los dispositivos digitales.",
  "Gratuito para Usar: Accesible sin costo, haciéndolo una opción económica para personalizar pantallas.": "Gratuito para Usar: Accesible sin costo, haciéndolo una opción económica para personalizar pantallas.",

  // AfterSession
  "Major Time Savings: Dramatically shortens progress note writing, helping clinicians finish documentation the same day.": "Ahorro Significativo de Tiempo: Acorta drásticamente la escritura de notas de progreso, ayudando a los clínicos a terminar la documentación el mismo día.",
  "Clinician Control: No live recording, no auto saving drafts until the clinician approves, and full editability of AI output.": "Control del Clínico: Sin grabación en vivo, sin auto guardado de borradores hasta que el clínico aprueba, y editabilidad completa de la salida de IA.",
  "Strong Privacy Posture: Audio removed after processing, client data kept in the US, and no model training on clinical content.": "Postura de Privacidad Sólida: Audio eliminado después del procesamiento, datos de clientes mantenidos en EE.UU. y sin entrenamiento de modelo en contenido clínico.",
  "Format Flexibility: Supports common therapy note structures, making it easy to match existing supervision or compliance expectations.": "Flexibilidad de Formato: Soporta estructuras comunes de notas de terapia, facilitando igualar expectativas existentes de supervisión o cumplimiento.",
  "Easy EHR Pairing: Notes can be copied or exported into any existing EHR without complex integration work.": "Emparejamiento Fácil con EHR: Las notas pueden copiarse o exportarse a cualquier EHR existente sin trabajo de integración complejo.",
  "No Built In EHR Features: Does not handle scheduling, billing, treatment plans, or full charting beyond notes.": "Sin Funciones de EHR Incorporadas: No maneja programación, facturación, planes de tratamiento o gráficos completos más allá de notas.",
  "No Native Integrations Yet: Operates alongside, not inside, practice management systems, which adds a copy and paste step.": "Sin Integraciones Nativas Aún: Opera junto a, no dentro de, sistemas de gestión de práctica, lo cual añade un paso de copiar y pegar.",
  "Cloud Only: Practices that require on premise hosting or offline tools will not find their needs met here.": "Solo en la Nube: Prácticas que requieren alojamiento en premisa o herramientas sin conexión no encontrarán sus necesidades satisfechas aquí.",

  // Falcon LLM
  "Innovative Technology: Offers advanced features like vision-to-language capabilities, setting it apart from many other LLMs.": "Tecnología Innovadora: Ofrece funciones avanzadas como capacidades de visión-a-lenguaje, diferenciándolo de muchos otros LLMs.",
  "Customization: Flexible model parameters allow adaptation to diverse applications and industries.": "Personalización: Parámetros de modelo flexibles permiten adaptación a diversas aplicaciones e industrias.",
  "Cost-Effective: Free access under open-source licenses reduces operational costs and promotes wider adoption.": "Rentable: Acceso gratuito bajo licencias de código abierto reduce costos operativos y promueve una adopción más amplia.",
  "Community Support: Strong support from a global community of developers and researchers enhances the tool's capabilities and resources.": "Soporte de la Comunidad: Fuerte soporte de una comunidad global de desarrolladores e investigadores mejora las capacidades y recursos de la herramienta.",
  "Complexity in Integration: May require significant technical expertise for integration and optimization for specific use cases.": "Complejidad en la Integración: Puede requerir experiencia técnica significativa para integración y optimización para casos de uso específicos.",
  "Resource Intensive: Larger models demand substantial computational resources, which can be a limiting factor.": "Intensivo en Recursos: Modelos más grandes exigen recursos computacionales sustanciales, lo cual puede ser un factor limitante.",
  "Limited Immediate Commercial Support: As an open-source project, immediate enterprise-level support might be less accessible compared to commercial solutions.": "Soporte Comercial Inmediato Limitado: Como proyecto de código abierto, el soporte a nivel empresarial inmediato puede ser menos accesible comparado con soluciones comerciales.",

  // Luminance
  "Enhanced Eficiencia: Reduce significantly the time required for contract review and negotiation, allowing legal professionals to focus on more strategic tasks.": "Eficiencia Mejorada: Reduce significativamente el tiempo requerido para revisión y negociación de contratos, permitiendo a profesionales legales enfocarse en tareas más estratégicas.",
  "Cost Reduction: Limits the need for external counsel by providing in-house teams with the tools to manage complex reviews, leading to significant savings.": "Reducción de Costes: Limita la necesidad de asesoría externa al proporcionar a equipos internos las herramientas para manejar revisiones complejas, llevando a ahorros significativos.",
  "Escalabilidad: Adapts to the needs of businesses of all sizes, from small legal practices to large multinational corporations.": "Escalabilidad: Se adapta a las necesidades de negocios de todos los tamaños, desde pequeñas firmas legales hasta grandes corporaciones multinacionales.",
  "Privacidad de Datos and Security: Ensures the highest standards of data protection, backed by ISO27001 certification and a world-leading Security Advisory Board.": "Privacidad de Datos y Seguridad: Asegura los más altos estándares de protección de datos, respaldados por certificación ISO27001 y un Consejo Asesor de Seguridad líder mundial.",
  "Initial Curva de Aprendizaje: New users may require some time to fully understand and leverage all the advanced features available.": "Curva de Aprendizaje Inicial: Los nuevos usuarios pueden requerir tiempo para entender y aprovechar completamente todas las funciones avanzadas disponibles.",
  "Integration Complexity: While offering extensive integration capabilities, setting up connections with existing systems may present challenges for less tech-savvy firms.": "Complejidad de Integración: Aunque ofreciendo capacidades extensas de integración, establecer conexiones con sistemas existentes puede presentar desafíos para firmas menos expertas en tecnología.",
  "Language Limitations: Despite its language-agnostic capabilities, there might be nuances in legal language across different jurisdictions that require human oversight.": "Limitaciones de Idioma: A pesar de sus capacidades agnósticas de idioma, puede haber sutilezas en el lenguaje legal a través de diferentes jurisdicciones que requieren supervisión humana.",

  // MindOS
  "Interfaz Amigable: MindOS offers an intuitive platform, making it easy for users to set up and manage AI agents without technical expertise.": "Interfaz Amigable: MindOS ofrece una plataforma intuitiva, facilitando que los usuarios configuren y gestionen agentes de IA sin experiencia técnica.",
  "Enhanced Customer Interaction: AI agents provide prompt and precise answers, improving customer satisfaction and engagement.": "Interacción Mejorada con el Cliente: Los agentes de IA proporcionan respuestas rápidas y precisas, mejorando la satisfacción y compromiso del cliente.",
  "Escalabilidad: MindOS can be tailored to grow with businesses, accommodating increasing user demands and data complexity.": "Escalabilidad: MindOS puede adaptarse para crecer con los negocios, acomodando demandas crecientes de usuarios y complejidad de datos.",
  "Rentable Solutions: The tool offers various pricing plans, making it accessible to businesses of all sizes.": "Soluciones Rentables: La herramienta ofrece varios planes de precios, haciéndola accesible para negocios de todos los tamaños.",
  "Initial Curva de Aprendizaje: Users might need time to fully explore and utilize the extensive customization options.": "Curva de Aprendizaje Inicial: Los usuarios pueden necesitar tiempo para explorar y utilizar completamente las extensas opciones de personalización.",
  "Limited Third-Party Integrations: While integration is possible, the range of supported external platforms could be expanded.": "Integraciones de Terceros Limitadas: Aunque la integración es posible, el rango de plataformas externas soportadas podría expandirse.",

  // Videoleap
  "Interfaz Intuitiva: Videoleap's user-friendly design makes complex video editing accessible to creators of all skill levels.": "Interfaz Intuitiva: El diseño fácil de usar de Videoleap hace la edición de video compleja accesible para creadores de todos los niveles.",
  "Herramientas Potenciadas por IA: The AI features not only save time but also open up new creative possibilities, making it easier to achieve professional-looking results.": "Herramientas Potenciadas por IA: Las funciones de IA no solo ahorran tiempo sino que también abren nuevas posibilidades creativas, facilitando lograr resultados con aspecto profesional.",
  "Versatilidad: Whether it's creating content for social media, business promotions, or personal memories, Videoleap caters to a wide range of video editing needs.": "Versatilidad: Ya sea creando contenido para redes sociales, promociones empresariales o recuerdos personales, Videoleap satisface una amplia gama de necesidades de edición de video.",
  "Disponibilidad Multiplataforma: Available online and as a mobile app for iPhone and Android, Videoleap ensures you can edit videos wherever you are.": "Disponibilidad Multiplataforma: Disponible en línea y como aplicación móvil para iPhone y Android, Videoleap asegura que puedas editar videos donde sea que estés.",
  "Curva de Aprendizaje for Advanced Features: While the interface is intuitive, mastering the full range of tools and AI features may take some time for beginners.": "Curva de Aprendizaje para Funciones Avanzadas: Aunque la interfaz es intuitiva, dominar el rango completo de herramientas y funciones de IA puede tomar algo de tiempo para principiantes.",
  "Subscription Model: Access to the full suite of features requires a subscription, which might be a consideration for users looking for a free tool.": "Modelo de Suscripción: El acceso al conjunto completo de funciones requiere una suscripción, lo cual puede ser una consideración para usuarios que buscan una herramienta gratuita.",

  // ElevenLabs
  "High-Quality Output: Delivers exceptionally natural and realistic voice outputs.": "Salida de Alta Calidad: Entrega salidas de voz excepcionalmente naturales y realistas.",
  "Versatility: Suitable for a wide array of applications, from audiobooks to virtual assistants.": "Versatilidad: Adecuado para una amplia gama de aplicaciones, desde audiolibros hasta asistentes virtuales.",
  "Customization: Allows for the creation of unique voices tailored to specific needs.": "Personalización: Permite la creación de voces únicas adaptadas a necesidades específicas.",
  "Accessibility: Enhances content accessibility for those with reading difficulties or visual impairments.": "Accesibilidad: Mejora la accesibilidad del contenido para aquellos con dificultades de lectura o impedimentos visuales.",
  "Curva de Aprendizaje: New users may need time to fully grasp all the features and capabilities.": "Curva de Aprendizaje: Los nuevos usuarios pueden necesitar tiempo para dominar completamente todas las funciones y capacidades.",
  "Dependency on Internet: Requires a stable internet connection for optimal performance.": "Dependencia de Internet: Requiere una conexión a internet estable para un rendimiento óptimo.",
  "Costo: While offering significant value, pricing might be a consideration for individual creators or small businesses.": "Costo: Aunque ofreciendo valor significativo, los precios pueden ser una consideración para creadores individuales o pequeñas empresas.",

  // Resume-AI
  "Relevant Resume Edits: The AI adjusts content to fit the role being targeted instead of giving generic advice.": "Ediciones de Currículum Relevantes: La IA ajusta el contenido para adaptarse al rol objetivo en lugar de dar consejos genéricos.",
  "Useful Todo en Uno Setup: Resume help, cover letters, interview prep, and tracking are all in one place.": "Configuración Útil Todo en Uno: Ayuda con currículum, cartas de presentación, preparación para entrevistas y seguimiento están todos en un solo lugar.",
  "Helpful for Busy Job Seekers: Speeds up repeat applications for people applying to many roles.": "Útil para Buscadores de Empleo Ocupados: Agiliza aplicaciones repetidas para personas que aplican a muchos roles.",
  "Clear Writing Support: Can improve weak phrasing and turn vague bullets into stronger statements.": "Soporte de Escritura Claro: Puede mejorar frases débiles y convertir puntos vagos en declaraciones más fuertes.",
  "Needs Human Editing: Users still need to review the final version for tone, accuracy, and personal voice.": "Necesita Edición Humana: Los usuarios aún necesitan revisar la versión final por tono, precisión y voz personal.",
  "Limited Free Plan: The best features sit behind paid plans.": "Plan Gratuito Limitado: Las mejores funciones están detrás de planes de pago.",
  "Extension Is Not Live Yet: The Chrome extension is still listed as coming soon.": "La Extensión No Está Activa Aún: La extensión de Chrome aún aparece como próxima.",

  // Osam AI
  "Enfoque Automotriz: Purpose-built for dealerships, so terminology, call flows, and KPIs line up with real dealer needs instead of generic contact center logic.": "Enfoque Automotriz: Construido específicamente para concesionarios, así que terminología, flujos de llamadas y KPIs se alinean con necesidades reales de concesionarios en lugar de lógica genérica de centro de contacto.",
  "Historia Orientada a Ingresos: Emphasizes capturing missed calls and converting them into booked appointments and added monthly revenue, not just cost cutting.": "Historia Orientada a Ingresos: Enfatiza capturar llamadas perdidas y convertirlas en citas reservadas e ingresos mensuales adicionales, no solo reducción de costos.",
  "Ganancias en Eficiencia del Personal: Offloads repetitive FAQs and scheduling so advisors can focus on in-person customers and higher-value tasks.": "Ganancias en Eficiencia del Personal: Absorbe preguntas frecuentes repetitivas y programación para que los asesores puedan enfocarse en clientes presenciales y tareas de mayor valor.",
  "Calidad Conversacional Moderna: LLM-based voice gives a more natural experience than legacy IVR menus that force touch-tone navigation.": "Calidad Conversacional Moderna: La voz basada en LLM ofrece una experiencia más natural que los menús IVR tradicionales que obligan a navegación por tonos.",
  "Alcance de Nicho: Designed primarily for automotive retail, so it will not be the right fit for non-dealer environments.": "Alcance de Nicho: Diseñado principalmente para retail automotriz, así que no será la opción correcta para entornos fuera de concesionarios.",
  "Precios Públicos Opacos: No transparent plan grid on the site, which makes early-stage budgeting harder until a sales conversation happens.": "Precios Públicos Opacos: No hay una lista de precios transparente en el sitio, lo que dificulta la elaboración de presupuestos iniciales hasta que sucede una conversación de ventas.",

  // Trupeer
  "Eficiencia de Tiempo: Reduces Creación de Vídeos time drastically, turning hours of work into minutes.": "Eficiencia de Tiempo: Reduce el tiempo de creación de vídeos drásticamente, convirtiendo horas de trabajo en minutos.",
  "High-Quality Output: Delivers studio-quality voiceovers and scripts that enhance the professionalism of content.": "Salida de Alta Calidad: Entrega voces en off y guiones de calidad de estudio que mejoran el profesionalismo del contenido.",
  "Interfaz Amigable: Diseño Intuitivo that requires minimal technical expertise to navigate and utilize.": "Interfaz Amigable: Diseño intuitivo que requiere experiencia técnica mínima para navegar y utilizar.",
  "Cost Savings: Cuts down costs significantly by automating video production processes.": "Ahorro de Costes: Reduce costos significativamente automatizando procesos de producción de video.",
  "Limited Integration: May not yet support all third-party platforms some users might require.": "Integración Limitada: Puede que aún no soporte todas las plataformas de terceros que algunos usuarios puedan requerir.",
  "Initial Setup Complexity: Some users might find the initial setup process slightly challenging without prior experience.": "Complejidad de Configuración Inicial: Algunos usuarios pueden encontrar el proceso de configuración inicial ligeramente desafiante sin experiencia previa.",

  // Renamer.ai
  "Huge time saver: Dramatically cuts manual renaming for invoices, statements, contracts, and project files.": "Ahorra mucho tiempo: Reduce drásticamente el renombrado manual para facturas, estados de cuenta, contratos y archivos de proyecto.",
  "Strong for ongoing workflows: Magic Folders keep Downloads and shared folders tidy without constant user attention.": "Fuerte para flujos de trabajo continuos: Las Carpetas Mágicas mantienen las descargas y carpetas compartidas ordenadas sin atención constante del usuario.",
  "Privacy conscious: Enterprise-grade encryption, short file retention, and clear 'not a storage service' positioning appeal to compliance-focused teams.": "Consciente de la privacidad: Cifrado de nivel empresarial, retención corta de archivos y posicionamiento claro de 'no es un servicio de almacenamiento' apelan a equipos enfocados en cumplimiento.",
  "Scalable setup: Works for solo freelancers, small businesses, and enterprises through templates, higher-volume plans, and consulting services.": "Configuración escalable: Funciona para freelancers independientes, pequeñas empresas y empresas a través de plantillas, planes de mayor volumen y servicios de consultoría.",
  "Monthly file limits: Heavy users may hit plan caps quickly and need higher tiers or custom solutions.": "Límites mensuales de archivos: Los usuarios intensivos pueden alcanzar los límites del plan rápidamente y necesitar niveles superiores o soluciones personalizadas.",
  "Cloud-based processing: Not ideal for organizations that require fully offline document handling.": "Procesamiento basado en la nube: No es ideal para organizaciones que requieren manejo de documentos totalmente sin conexión.",
  "Variable accuracy on messy input: Handwritten notes or very poor scans can reduce naming quality and require manual checks.": "Precisión variable en entrada desordenada: Notas manuscritas o escaneos muy deficientes pueden reducir la calidad del nombrado y requerir verificaciones manuales.",

  // Solid
  "Rapid Development: Enables users to build apps in mere minutes, significantly reducing development time.": "Desarrollo Rápido: Permite a los usuarios construir aplicaciones en solo minutos, reduciendo significativamente el tiempo de desarrollo.",
  "High-Quality Code: Produces code that is ready for production and can be migrated or extended with ease.": "Código de Alta Calidad: Produce código listo para producción y que puede migrarse o extenderse con facilidad.",
  "Interfaz Amigable: Diseño Intuitivo that makes app creation accessible to everyone, regardless of technical expertise.": "Interfaz Amigable: Diseño intuitivo que hace la creación de aplicaciones accesible para todos, independientemente de la experiencia técnica.",
  "Escalabilidad: Supports the growth and expansion of projects, accommodating future needs and enhancements.": "Escalabilidad: Soporta el crecimiento y expansión de proyectos, acomodando necesidades y mejoras futuras.",
  "Initial Familiarization: Some users may need time to get acquainted with the breadth of features available.": "Familiarización Inicial: Algunos usuarios pueden necesitar tiempo para familiarizarse con la amplitud de funciones disponibles.",
  "Limited Third-Party Documentation: While integration is possible, documentation for third-party tools may not always be comprehensive.": "Documentación de Terceros Limitada: Aunque la integración es posible, la documentación para herramientas de terceros puede no ser siempre completa.",

  // Cleo Comply
  "Massive regulatory coverage: Tracks about 25,000 regulations and 19,000 authorities across 106 countries, ideal for brands selling into many markets.": "Cobertura regulatoria masiva: Rastrea aproximadamente 25,000 regulaciones y 19,000 autoridades en 106 países, ideal para marcas que venden en muchos mercados.",
  "Huge time savings: Tasks that once took consultants weeks can be reduced to minutes, freeing teams for actual decision‑making.": "Ahorro enorme de tiempo: Tareas que antes tomaban semanas de consultores pueden reducirse a minutos, liberando equipos para la toma de decisiones real.",
  "Human‑centered AI: Outputs are explainable, with humans kept in the loop rather than replaced, which suits risk‑averse compliance teams.": "IA centrada en el humano: Las salidas son explicables, con humanos mantenidos en el circuito en lugar de reemplazados, lo cual suits equipos de cumplimiento aversos al riesgo.",
  "Workflow‑friendly: Slack integration, exports, and team collaboration features let compliance information reach legal, product, and operations without extra friction.": "Amigable con flujos de trabajo: Integración con Slack, exportaciones y funciones de colaboración en equipo permiten que la información de cumplimiento llegue a legal, producto y operaciones sin fricción extra.",
  "Pricing best suited to serious teams: Very small brands or early micro‑merchants may find the Pro tier more than they need.": "Precios más adecuados para equipos serios: Marcas muy pequeñas o micro-merchants tempranos pueden encontrar el nivel Pro más de lo que necesitan.",
  "Narrow scope by design: Focuses on regulatory intelligence and product‑level compliance, not on serving as a full GRC or policy management system.": "Alcance reducido por diseño: Se enfoca en inteligencia regulatoria y cumplimiento a nivel de producto, no en servir como un sistema completo de GRC o gestión de políticas.",
  "Initial setup and learning: To get precise results, organizations still need to clarify product structures and internal ownership, which can take effort.": "Configuración y aprendizaje inicial: Para obtener resultados precisos, las organizaciones aún necesitan aclarar estructuras de productos y propiedad interna, lo cual puede requerir esfuerzo.",

  // Social Catfish
  "Fast Verification: Useful for quick reality checks before money, trust, or travel enter the picture.": "Verificación Rápida: Útil para verificaciones de realidad rápidas antes de que dinero, confianza o viaje entren en escena.",
  "Multiple Search Paths: Gives several ways to start a search, so users are not stuck if they only have one clue.": "Múltiples Vías de Búsqueda: Da varias formas de iniciar una búsqueda, así que los usuarios no están atrapados si solo tienen una pista.",
  "Scam-Focused Use Case: The product is clearly aimed at fraud and romance-scam situations, not just generic people lookup.": "Caso de Uso Enfocado en Estafas: El producto está claramente dirigido a situaciones de fraude y estafas románticas, no solo a búsqueda genérica de personas.",
  "Privacy Options Exist: There is an opt-out path for people who do not want their data discoverable through the service.": "Opciones de Privacidad Existen: Hay una ruta de exclusión para personas que no quieren que sus datos sean descubribles a través del servicio.",
  "Reports Can Be Messy: Public-data style results can include outdated info or mixed identities, so validation still matters.": "Los Informes Pueden Ser Desordenados: Los resultados de estilo de datos públicos pueden incluir información desactualizada o identidades mezcladas, así que la validación aún importa.",
  "Not for Hiring Decisions: It is not positioned as an FCRA-compliant background check for employment-style screening.": "No para Decisiones de Contratación: No se posiciona como una verificación de antecedentes compatible con FCRA para selección tipo empleo.",
  "Subscription Friction: Some users report frustration around billing, add-ons, or cancellation expectations.": "Fricción de Suscripción: Algunos usuarios reportan frustración alrededor de facturación, adiciones o expectativas de cancelación.",

  // Avatar AI
  "Time-Saving: Eliminates the need for scheduling and conducting physical photoshoots, saving significant amounts of time.": "Ahorro de Tiempo: Elimina la necesidad de programar y realizar sesiones de fotos físicas, ahorrando cantidades significativas de tiempo.",
  "Rentable: More Accesible than hiring professional photographers, models, and renting locations.": "Rentable: Más accesible que contratar fotógrafos profesionales, modelos y alquilar ubicaciones.",
  "Convenience: Accessible from any device with an internet connection, allowing users to create images anytime, anywhere.": "Conveniencia: Accesible desde cualquier dispositivo con conexión a internet, permitiendo a los usuarios crear imágenes en cualquier momento, en cualquier lugar.",
  "Creative Freedom: Offers the ability to experiment with different poses, outfits, and scenarios at no additional cost.": "Libertad Creativa: Ofrece la capacidad de experimentar con diferentes poses, outfits y escenarios sin costo adicional.",
  "Quality of Input: The final image quality heavily relies on the quality and variety of user-uploaded photos.": "Calidad de la Entrada: La calidad de la imagen final depende fuertemente de la calidad y variedad de las fotos subidas por el usuario.",
  "Curva de Aprendizaje: New users may require time to familiarize themselves with the tool's features and best practices for optimal results.": "Curva de Aprendizaje: Los nuevos usuarios pueden requerir tiempo para familiarizarse con las funciones de la herramienta y las mejores prácticas para resultados óptimos.",
  "Specialized Use Cases: May not fully replace the nuanced work of professional photographers in certain specialized scenarios.": "Casos de Uso Especializados: Puede que no reemplace totalmente el trabajo matizado de fotógrafos profesionales en ciertos escenarios especializados.",
};

function translateItem(text) {
  if (!text || typeof text !== 'string') return text;
  return PHRASES[text] || text;
}

function translateArray(arr) {
  if (!Array.isArray(arr)) return arr;
  return arr.map(item => typeof item === 'string' ? (PHRASES[item] || item) : item);
}

async function main() {
  const results = [];
  
  for (const tool of tools) {
    const updates = {};
    
    if (tool.pros && Array.isArray(tool.pros)) {
      const translated = tool.pros.map(p => PHRASES[p] || p);
      if (translated.some((t, i) => t !== tool.pros[i])) {
        updates.pros_es = translated;
      }
    }
    if (tool.cons && Array.isArray(tool.cons)) {
      const translated = tool.cons.map(c => PHRASES[c] || c);
      if (translated.some((t, i) => t !== tool.cons[i])) {
        updates.cons_es = translated;
      }
    }
    if (tool.best_for && typeof tool.best_for === 'string') {
      const translated = PHRASES[tool.best_for] || tool.best_for;
      if (translated !== tool.best_for) {
        updates.best_for_es = translated;
      }
    }
    
    if (Object.keys(updates).length > 0) {
      await supabase.from('tools').update(updates).eq('id', tool.id);
      results.push({ name: tool.name, updated: Object.keys(updates) });
    }
  }
  
  console.log('Updated ' + results.length + ' tools');
  for (const r of results) {
    console.log('  ' + r.name + ': ' + r.updated.join(', '));
  }
}

main().catch(console.error);
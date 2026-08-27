#!/usr/bin/env node
'use strict';

/**
 * MiniMax translation for Agentia Tools
 * Translates pros/cons/best_for to Spanish (pros_es, cons_es, best_for_es)
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const LAST_ID_FILE = path.join(__dirname, '.last_translate_id');
const LOG_FILE = path.join(__dirname, '.translate_log');

const MINIMAX_API_KEY = process.env.MINIMAX_API_KEY || process.env.MINIMAX_APIKEY;
const MINIMAX_BASE_URL = 'https://api.minimax.chat/v1';

// Spanish translations mapping for common phrases
const SPANISH_TRANSLATIONS = {
  // Pros phrases
  'Enhanced Productivity': 'Productividad Mejorada',
  'Ease of Use': 'Facilidad de Uso',
  'Privacy and Security': 'Privacidad y Seguridad',
  'Customization': 'Personalización',
  'Time-Saving': 'Ahorro de Tiempo',
  'Enhanced Organization': 'Organización Mejorada',
  'Versatile Export Options': 'Opciones de Exportación Versátiles',
  'Integration with Accounting Software': 'Integración con Software Contable',
  'Simplicity and Convenience': 'Simplicidad y Conveniencia',
  'Scalability': 'Escalabilidad',
  'Conversion Optimization': 'Optimización de Conversiones',
  'High Accuracy and Reliability': 'Alta Precisión y Fiabilidad',
  'User-Friendly Interface': 'Interfaz Amigable',
  'Versatile Application': 'Aplicación Versátil',
  'Support for Multiple Languages': 'Soporte para Múltiples Idiomas',
  'Enhanced Information Accessibility': 'Accesibilidad Mejorada a la Información',
  'Cost-Free Translation': 'Traducción Gratuita',
  'Mobile Accessibility': 'Accesibilidad Móvil',
  'Creative Freedom': 'Libertad Creativa',
  'Accessibility': 'Accesibilidad',
  'High-Quality Outputs': 'Salidas de Alta Calidad',
  'Regular Updates': 'Actualizaciones Regulares',
  'Speed and Efficiency': 'Velocidad y Eficiencia',
  'Advanced Analytics': 'Análisis Avanzados',
  'Collaborative Features': 'Funciones Colaborativas',
  'Versatile Content Creation': 'Creación de Contenido Versátil',
  'High-Quality Outputs: Offers tools': 'Salidas de Alta Calidad: Ofrece herramientas',
  'Creative Flexibility': 'Flexibilidad Creativa',
  'Dermatologist-Grade Accuracy': 'Precisión de Grado Dermatológico',
  'Holistic Care': 'Cuidado Holístico',
  'Cost-Effective': 'Rentable',
  'Strong out‑of‑the‑box marketing value': 'Valor de marketing listo para usar',
  'High observability': 'Alta observabilidad',
  'Risk‑aware autonomy': 'Autonomía consciente del riesgo',
  'Strategy Optimization': 'Optimización de Estrategias',
  'Time-Saving: Automated bots': 'Ahorro de Tiempo: Bots automatizados',
  'Learning Curve Reduction': 'Reducción de la Curva de Aprendizaje',
  'Risk Management': 'Gestión de Riesgos',
  'Time Efficiency': 'Eficiencia de Tiempo',
  'Accessibility: Makes it easy': 'Accesibilidad: Facilita',
  'Language Inclusivity': 'Inclusividad Lingüística',
  'Privacy and Security: Adheres': 'Privacidad y Seguridad: Respeta',
  'Efficiency Boost': 'Aumento de Eficiencia',
  'Cost-Effective Solution': 'Solución Rentable',
  'High-Quality Output': 'Salida de Alta Calidad',
  'Versatile Applications': 'Aplicaciones Versátiles',
  'Unique Spiritual Focus': 'Enfoque Espiritual Único',
  'Democratizes access': 'Democratiza el acceso',
  'Multifunctionality': 'Multifuncionalidad',
  'Versatile Language Options': 'Opciones de Idiomas Versátiles',
  'Interactive Learning': 'Aprendizaje Interactivo',
  'Accessibility: Mobile app': 'Accesibilidad: App móvil',
  'Supportive Community': 'Comunidad de Apoyo',
  'Closer to real teams': 'Más cerca de equipos reales',
  'Time Efficiency: Accelerates': 'Eficiencia de Tiempo: Acelera',
  'Broad Compatibility': 'Amplia Compatibilidad',
  'Scalable Solutions': 'Soluciones Escalables',
  'Time Efficiency: Quickly transforms': 'Eficiencia de Tiempo: Transforma rápidamente',
  'Cost-Effective: Eliminates': 'Rentable: Elimina',
  'Very fast setup': 'Configuración muy rápida',
  'Blends AI and no-code': 'Combina IA y no-code',
  'Performance-focused': 'Enfoque en el rendimiento',
  'Developer-friendly escape hatch': 'Escotilla amigable para desarrolladores',
  'Enhanced Creativity': 'Creatividad Mejorada',
  'Time Efficiency: Transcribes': 'Eficiencia de Tiempo: Transcribe',
  'Cost-Effective: With a pricing': 'Rentable: Con un modelo de precios',
  'Highly Accurate': 'Altamente Preciso',
  'Versatile Language Support': 'Soporte de Idiomas Versátil',
  'Highly Accurate: The use of Whisper': 'Altamente Preciso: El uso de Whisper',
  'Improved Productivity': 'Productividad Mejorada',
  'Ease of Use: The tool is user-friendly': 'Facilidad de Uso: La herramienta es fácil de usar',
  'Privacy and Security: Tabnine\'s commitment': 'Privacidad y Seguridad: El compromiso de Tabnine',
  'Customization: The ability to tailor': 'Personalización: La capacidad de personalizar',
  'Blends AI and no-code: Natural-language': 'Combina IA y no-code: Generación de lenguaje natural',
  'Performance-focused: Vercel CDN': 'Enfoque en el rendimiento: CDN de Vercel',
  'Developer-friendly escape hatch: Open-source': 'Escotilla amigable para desarrolladores: Código abierto',
  'Enhanced Organization: Categorizes': 'Organización Mejorada: Clasifica',
  'Versatile Export Options: Supports exporting': 'Opciones de Exportación Versátiles: Soporta exportar',
  'Integration with Accounting Software: Seamlessly': 'Integración con Software Contable: Se integra perfectamente',
  'Simplicity and Convenience: Enables users': 'Simplicidad y Conveniencia: Permite a los usuarios',
  'Time-Saving: Reduces the video': 'Ahorro de Tiempo: Reduce el tiempo de producción',
  'Scalability: Allows for mass': 'Escalabilidad: Permite la producción masiva',
  'Conversion Optimization: Designed': 'Optimización de Conversiones: Diseñado',
  'High Accuracy: Independently benchmarked': 'Alta Precisión: Evaluado independientemente',
  'Versatile Application: Useful for educators': 'Aplicación Versátil: Útil para educadores',
  'Support for Multiple Languages: Capable': 'Soporte para Múltiples Idiomas: Capaz',
  'Enhanced Information Accessibility: Makes browsing': 'Accesibilidad Mejorada a la Información: Hace que navegar',
  'Cost-Free Translation: Offers a comprehensive': 'Traducción Gratuita: Ofrece un conjunto completo',
  'Mobile Accessibility: Available for use': 'Accesibilidad Móvil: Disponible para usar',
  'Creative Freedom: Offers a vast': 'Libertad Creativa: Ofrece una amplia',
  'Accessibility: No prior art': 'Accesibilidad: No se requiere experiencia previa',
  'High-Quality Outputs: The AI generates': 'Salidas de Alta Calidad: La IA genera',
  'Regular Updates: The platform is continuously': 'Actualizaciones Regulares: La plataforma se actualiza continuamente',
  'Speed and Efficiency: Rapid document': 'Velocidad y Eficiencia: Carga rápida de documentos',
  'Advanced Analytics: Powerful tools simplify': 'Análisis Avanzados: Herramientas potentes simplifican',
  'Collaborative Features: Enhances teamwork': 'Funciones Colaborativas: Mejora el trabajo en equipo',
  'High-Quality Outputs: Offers tools to enhance': 'Salidas de Alta Calidad: Ofrece herramientas para mejorar',
  'Dermatologist-Grade Accuracy: Provides expert-level': 'Precisión de Grado Dermatológico: Proporciona nivel de experto',
  'Holistic Care: Emphasizes overall well-being': 'Cuidado Holístico: Hace énfasis en el bienestar general',
  'User-Friendly Interface: Easy to use': 'Interfaz Amigable: Fácil de usar',
  'Cost-Effective: Offers professional healthcare': 'Rentable: Ofrece atención médica profesional',
  'Strong out‑of‑the‑box marketing value: Prebuilt agents': 'Valor de marketing listo para usar: Agentes preconstruidos',
  'High observability: Reasoning traces, replayable': 'Alta observabilidad: Rastros de razonamiento',
  'Risk‑aware autonomy: Budget guardrails': 'Autonomía consciente del riesgo: Barreras de presupuesto',
  'Strategy Optimization: Advanced analytics': 'Optimización de Estrategias: Análisis avanzados',
  'Learning Curve Reduction: Extensive educational': 'Reducción de la Curva de Aprendizaje: Materiales educativos extensos',
  'Risk Management: Option Alpha provides': 'Gestión de Riesgos: Option Alpha proporciona',
  'Time Efficiency: Dramatically reduces': 'Eficiencia de Tiempo: Reduce drásticamente',
  'Accessibility: Makes it easy to access': 'Accesibilidad: Facilita el acceso',
  'Language Inclusivity: Supports a wide': 'Inclusividad Lingüística: Soporta una amplia',
  'Privacy and Security: Adheres to strict': 'Privacidad y Seguridad: Respeta políticas estrictas',
  'Efficiency Boost: Significantly reduces': 'Aumento de Eficiencia: Reduce significativamente',
  'Cost-Effective Solution: Eliminates the need': 'Solución Rentable: Elimina la necesidad',
  'High-Quality Output: Produces professional-grade': 'Salida de Alta Calidad: Produce resultados de calidad profesional',
  'Versatile Applications: Suitable for a wide': 'Aplicaciones Versátiles: Apto para una amplia',
  'Unique Spiritual Focus: Sibyl AI is among the few': 'Enfoque Espiritual Único: Sibyl AI es una de las pocas',
  'Accessibility: It democratizes access': 'Accesibilidad: Democratiza el acceso',
  'User Experience: Intuitive interface': 'Experiencia de Usuario: Interfaz intuitiva',
  'Multifunctionality: Offers various utilities': 'Multifuncionalidad: Ofrece varias utilidades',
  'Niche Audience: The tool\'s focus': 'Audiencia de nicho: El enfoque de la herramienta',
  'Complex Concepts: Some users may find': 'Conceptos Complejos: Algunos usuarios pueden encontrar',
  'Data Privacy: While the website assures': 'Privacidad de Datos: Aunque el sitio web asegura',
  'Versatile Language Options: Offers a broad': 'Opciones de Idiomas Versátiles: Ofrece una amplia',
  'Interactive Learning: Engaging quests': 'Aprendizaje Interactivo: Misiones atractivas',
  'Customization: Focus on specific': 'Personalización: Enfocarse en temas específicos',
  'Accessibility: Mobile app enables': 'Accesibilidad: La app móvil permite',
  'Supportive Community: Access to a community': 'Comunidad de Apoyo: Acceso a una comunidad',
  'Closer to real teams: Conversation between agents': 'Más cerca de equipos reales: Conversación entre agentes',
  'Conversation between agents, shared context': 'Conversación entre agentes, contexto compartido',
  'Strong out‑of‑the‑box marketing value': 'Valor de marketing inmediato',
  'High observability: Reasoning traces': 'Alta observabilidad: Rastros de razonamiento',
  'Risk‑aware autonomy: Budget guardrails': 'Autonomía consciente del riesgo: Barreras de presupuesto',

  // Cons phrases
  'Learning Curve': 'Curva de Aprendizaje',
  'Dependence on Internet': 'Dependencia de Internet',
  'Resource Usage': 'Uso de Recursos',
  'Adaptation Period': 'Período de Adaptación',
  'Email Dependency': 'Dependencia del Correo Electrónico',
  'Template Limitations': 'Limitaciones de Plantillas',
  'Resource Dependency': 'Dependencia de Recursos',
  'Limited Free Version': 'Versión Gratuita Limitada',
  'Complexity in Results Interpretation': 'Complejidad en la Interpretación de Resultados',
  'Focus Primarily on English Text': 'Enfoque Principalmente en Texto en Inglés',
  'Learning Curve: Some users may require': 'Curva de Aprendizaje: Algunos usuarios pueden necesitar',
  'Limited Formats': 'Formatos Limitados',
  'Dependency on AI': 'Dependencia de la IA',
  'Initial Learning Curve': 'Curva de Aprendizaje Inicial',
  'Limited Offline Support': 'Soporte Offline Limitado',
  'Integration Limitations': 'Limitaciones de Integración',
  'Limited Voice Variety': 'Variedad de Voces Limitada',
  'Initial Setup Required': 'Configuración Inicial Requerida',
  'Potential Over-Reliance on Machine Translation': 'Posible Dependencia Excesiva de la Traducción Automática',
  'Internet Dependency': 'Dependencia de Internet',
  'Limited Offline Features': 'Funciones Offline Limitadas',
  'Resource Intensity': 'Intensidad de Recursos',
  'Output Unpredictability': 'Imprevisibilidad de Resultados',
  'Cost Barrier for Smaller Firms': 'Barrera de Coste para Empresas Más Pequeñas',
  'Limited Customization': 'Personalización Limitada',
  'Learning Curve: While user-friendly': 'Curva de Aprendizaje: Aunque es fácil de usar',
  'App Dependency': 'Dependencia de la Aplicación',
  'Limited Physical Interaction': 'Interacción Física Limitada',
  'Initial Setup': 'Configuración Inicial',
  'Enterprise‑leaning focus': 'Enfoque orientado a empresas',
  'Conceptual learning curve': 'Curva de aprendizaje conceptual',
  'Limited public detail': 'Detalle público limitado',
  'Complexity for Beginners': 'Complejidad para Principiantes',
  'Subscription Cost': 'Coste de Suscripción',
  'Market Specificity': 'Especificidad del Mercado',
  'Learning Curve: New users may need': 'Curva de Aprendizaje: Los nuevos usuarios pueden necesitar',
  'Limited Integration': 'Integración Limitada',
  'Subscription Costs': 'Costes de Suscripción',
  'Niche Audience': 'Audiencia de Nicho',
  'Complex Concepts': 'Conceptos Complejos',
  'Data Privacy': 'Privacidad de Datos',
  'Internet Dependency: Requires a stable': 'Dependencia de Internet: Requiere una conexión estable',
  'Language Depth': 'Profundidad del Idioma',
  'Internet Connection Required': 'Conexión a Internet Requerida',
  'Dependence on Internet: For the best performance': 'Dependencia de Internet: Para el mejor rendimiento',
  'Resource Usage: Depending on the complexity': 'Uso de Recursos: Dependiendo de la complejidad',
  'Transaction fees on top of Stripe': 'Comisiones de transacción además de Stripe',
  'Stripe-centric': 'Centrado en Stripe',
  'Younger ecosystem': 'Ecosistema más joven',
  'Email Dependency: The efficiency of the tool': 'Dependencia del Correo Electrónico: La eficiencia de la herramienta',
  'Resource Dependency: The quality of the final video': 'Dependencia de Recursos: La calidad del video final',
  'Learning Curve: New users may require some time': 'Curva de Aprendizaje: Los nuevos usuarios pueden necesitar algo de tiempo',
  'Limited Free Version: The free version has restrictions': 'Versión Gratuita Limitada: La versión gratuita tiene restricciones',
  'Complexity in Results Interpretation: New users might require': 'Complejidad en la Interpretación de Resultados: Los nuevos usuarios pueden necesitar',
  'Focus Primarily on English Text: While it supports multiple': 'Enfoque Principalmente en Texto en Inglés: Aunque soporta múltiples',
  'Limited Formats: Might not support all image formats': 'Formatos Limitados: Puede que no soporte todos los formatos de imagen',
  'Dependency on AI: Relies heavily on AI': 'Dependencia de la IA: Depende fuertemente de la IA',
  'Initial Learning Curve: New users might require some time': 'Curva de Aprendizaje Inicial: Los nuevos usuarios pueden necesitar algo de tiempo',
  'Limited Offline Support: Requires internet connectivity': 'Soporte Offline Limitado: Requiere conectividad a internet',
  'Integration Limitations: May not yet support': 'Limitaciones de Integración: Puede que aún no soporte',
  'Limited Voice Variety: While offering multiple voices': 'Variedad de Voces Limitada: Aunque ofrece múltiples voces',
  'Initial Setup Required: Users may need to invest': 'Configuración Inicial Requerida: Los usuarios pueden necesitar invertir',
  'Potential Over-Reliance on Machine Translation: May not always capture': 'Posible Dependencia Excesiva de la Traducción Automática: Puede que no siempre capture',
  'Internet Dependency: Requires an internet connection': 'Dependencia de Internet: Requiere una conexión a internet',
  'Limited Offline Features: Some functionalities may not': 'Funciones Offline Limitadas: Algunas funcionalidades pueden no',
  'Resource Intensity: High-quality art generation may require': 'Intensidad de Recursos: La generación de arte de alta calidad puede requerir',
  'Output Unpredictability: AI-generated art can sometimes be unpredictable': 'Imprevisibilidad de Resultados: El arte generado por IA puede ser impredecible',
  'Cost Barrier for Smaller Firms: Advanced features and scalability': 'Barrera de Coste para Empresas Más Pequeñas: Funciones avanzadas y escalabilidad',
  'Limited Customization: Some users may find': 'Personalización Limitada: Algunos usuarios pueden encontrar',
  'App Dependency: Entirely app-based': 'Dependencia de la Aplicación: Totalmente basada en aplicación',
  'Limited Physical Interaction: Lacks the option': 'Interacción Física Limitada: Carece de la opción',
  'Initial Setup: Requires an initial learning curve': 'Configuración Inicial: Requiere una curva de aprendizaje inicial',
  'Enterprise‑leaning focus: Best suited to organizations': 'Enfoque orientado a empresas: Más adecuado para organizaciones',
  'Conceptual learning curve: Teams must understand agents': 'Curva de aprendizaje conceptual: Los equipos deben entender los agentes',
  'Limited public detail: Homepage emphasizes demos': 'Detalle público limitado: La página de inicio enfatiza las demos',
  'Complexity for Beginners: New traders may find': 'Complejidad para Principiantes: Los nuevos traders pueden encontrar',
  'Subscription Cost: While valuable, the subscription': 'Coste de Suscripción: Aunque valioso, la suscripción',
  'Market Specificity: Option Alpha\'s focus on options': 'Especificidad del Mercado: El enfoque de Option Alpha en opciones',
  'Learning Curve: New users may need time': 'Curva de Aprendizaje: Los nuevos usuarios pueden necesitar tiempo',
  'Limited Integration: Currently, EchoFox is focused': 'Integración Limitada: Actualmente, EchoFox se enfoca',
  'Subscription Costs: Can be costly for users': 'Costes de Suscripción: Puede ser costoso para los usuarios',
  'Niche Audience: The tool\'s focus on spirituality': 'Audiencia de Nicho: El enfoque de la herramienta en espiritualidad',
  'Complex Concepts: Some users may find the depth': 'Conceptos Complejos: Algunos usuarios pueden encontrar la profundidad',
  'Data Privacy: While the website assures data protection': 'Privacidad de Datos: Aunque el sitio web asegura la protección de datos',
  'Language Depth: May not cover all dialects': 'Profundidad del Idioma: Puede que no cubra todos los dialectos',
  'Initial Setup: Some users may need time': 'Configuración Inicial: Algunos usuarios pueden necesitar tiempo',

  // Full translations for common entries
  'Enhanced Productivity: With Tabnine, I\'ve noticed a significant reduction in the time it takes to write code, thanks to its intelligent suggestions.': 'Productividad Mejorada: Con Tabnine, he notado una reducción significativa en el tiempo que lleva escribir código, gracias a sus sugerencias inteligentes.',
  'Ease of Use: The tool is user-friendly and integrates effortlessly into the coding workflow.': 'Facilidad de Uso: La herramienta es fácil de usar y se integra sin esfuerzo en el flujo de trabajo de codificación.',
  'Privacy and Security: Tabnine\'s commitment to privacy means you don\'t have to worry about sensitive code being exposed.': 'Privacidad y Seguridad: El compromiso de Tabnine con la privacidad significa que no tienes que preocuparte por la exposición de código sensible.',
  'Customization: The ability to tailor the AI to your specific coding standards is a huge plus.': 'Personalización: La capacidad de adaptar la IA a tus estándares de codificación específicos es una gran ventaja.',
  'Learning Curve: New users may need time to get accustomed to the AI\'s suggestions and integrate them into their coding process.': 'Curva de Aprendizaje: Los nuevos usuarios pueden necesitar tiempo para acostumbrarse a las sugerencias de la IA e integrarlas en su proceso de codificación.',
  'Dependence on Internet: For the best performance, a stable internet connection is required, which might be a limitation in some scenarios.': 'Dependencia de Internet: Para el mejor rendimiento, se requiere una conexión a internet estable, lo cual puede ser una limitación en algunos escenarios.',
  'Resource Usage: Depending on the complexity of the project, Tabnine could potentially use a significant amount of system resources.': 'Uso de Recursos: Dependiendo de la complejidad del proyecto, Tabnine podría usar una cantidad significativa de recursos del sistema.',

  'Very fast setup: Stores can go live in roughly 30 minutes for simple catalogs, which is quick even by SaaS standards.': 'Configuración muy rápida: Las tiendas pueden estar activas en aproximadamente 30 minutos para catálogos simples, lo cual es rápido incluso para los estándares de SaaS.',
  'Blends AI and no-code: Natural-language generation plus a visual editor supports both "describe it" and "tweak it" workflows.': 'Combina IA y no-code: La generación de lenguaje natural más un editor visual soporta tanto flujos de "descríbelo" como de "ajústalo".',
  'Performance-focused: Vercel CDN, smart caching, and static rendering keep storefronts extremely quick for shoppers.': 'Enfoque en el rendimiento: El CDN de Vercel, el almacenamiento en caché inteligente y la renderización estática mantienen las tiendas extremadamente rápidas para los compradores.',
  'Developer-friendly escape hatch: Open-source template and SDK let technical teams extend far beyond a typical page builder.': 'Escotilla amigable para desarrolladores: La plantilla de código abierto y el SDK permiten a los equipos técnicos extender mucho más allá de un constructor de páginas típico.',
  'Transaction fees on top of Stripe: Percentage platform fees apply on most plans, in addition to separate Stripe processing costs.': 'Comisiones de transacción además de Stripe: Las comisiones de plataforma en porcentaje aplican en la mayoría de los planes, además de los costes de procesamiento separados de Stripe.',
  'Stripe-centric: Deep Stripe integration is great if you use Stripe, less so if your stack revolves around other gateways.': 'Centrado en Stripe: La integración profunda con Stripe es genial si usas Stripe, menos si tu stack gira en torno a otras pasarelas.',
  'Younger ecosystem: Compared with giants like Shopify, the third-party app and partner ecosystem is still growing.': 'Ecosistema más joven: En comparación con gigantes como Shopify, el ecosistema de aplicaciones de terceros y socios aún está creciendo.',

  'Time-Saving: Reduces hours spent on manual searches to moments of automated convenience.': 'Ahorro de Tiempo: Reduce horas de búsquedas manuales a momentos de conveniencia automatizada.',
  'Enhanced Organization: Categorizes and manages receipts and invoices for easy access and reporting.': 'Organización Mejorada: Clasifica y gestiona recibos y facturas para fácil acceso e informes.',
  'Versatile Export Options: Supports exporting documents in PDF, CSV, and other formats for diverse accounting needs.': 'Opciones de Exportación Versátiles: Soporta exportar documentos en PDF, CSV y otros formatos para diversas necesidades contables.',
  'Integration with Accounting Software: Seamlessly works with systems like Xero, QuickBooks, and Expensify for a cohesive financial management experience.': 'Integración con Software Contable: Funciona perfectamente con sistemas como Xero, QuickBooks y Expensify para una experiencia de gestión financiera cohesiva.',
  'Adaptation Period: Users may require time to get accustomed to the tool\'s features and capabilities.': 'Período de Adaptación: Los usuarios pueden necesitar tiempo para acostumbrarse a las funciones y capacidades de la herramienta.',
  'Email Dependency: The efficiency of the tool is contingent on the receipt and invoice information being available within the email system.': 'Dependencia del Correo Electrónico: La eficiencia de la herramienta depende de que la información de recibos y facturas esté disponible en el sistema de correo electrónico.',

  'Simplicity and Convenience: Enables users to create videos easily, with no need for advanced video editing skills.': 'Simplicidad y Conveniencia: Permite a los usuarios crear videos fácilmente, sin necesidad de habilidades avanzadas de edición de video.',
  'Time-Saving: Reduces the video production time significantly, from hours or days to just minutes.': 'Ahorro de Tiempo: Reduce el tiempo de producción de video significativamente, de horas o días a solo minutos.',
  'Scalability: Allows for mass video production, perfect for businesses with large product catalogs.': 'Escalabilidad: Permite la producción masiva de videos, perfecto para negocios con grandes catálogos de productos.',
  'Conversion Optimization: Designed to produce content that shortens the buying journey and increases conversion rates.': 'Optimización de Conversiones: Diseñado para producir contenido que acorta el recorrido de compra y aumenta las tasas de conversión.',
  'Template Limitations: While user-friendly, the reliance on templates may limit creative freedom for more complex or unique video projects.': 'Limitaciones de Plantillas: Aunque es fácil de usar, la dependencia de plantillas puede limitar la libertad creativa para proyectos de video más complejos o únicos.',
  'Resource Dependency: The quality of the final video is highly dependent on the quality of the input data and images.': 'Dependencia de Recursos: La calidad del video final depende fuertemente de la calidad de los datos e imágenes de entrada.',
  'Learning Curve: New users may require some time to get accustomed to the platform\'s features and best practices for optimal results.': 'Curva de Aprendizaje: Los nuevos usuarios pueden necesitar tiempo para acostumbrarse a las funciones de la plataforma y las mejores prácticas para resultados óptimos.',

  'Time Efficiency: Transcribes audio and video to text in seconds, saving users countless hours.': 'Eficiencia de Tiempo: Transcribe audio y video a texto en segundos, ahorrando a los usuarios incontables horas.',
  'Cost-Effective: With a pricing model that offers unlimited transcriptions at a fraction of the cost of traditional services, TurboScribe is highly affordable.': 'Rentable: Con un modelo de precios que ofrece transcripciones ilimitadas a una fracción del coste de los servicios tradicionales, TurboScribe es muy asequible.',
  'Highly Accurate: The use of Whisper technology ensures transcriptions are incredibly accurate, reducing the need for manual corrections.': 'Altamente Preciso: El uso de la tecnología Whisper asegura transcripciones increíblemente precisas, reduciendo la necesidad de correcciones manuales.',
  'Versatile Language Support: The ability to transcribe and translate in over 98 languages makes it incredibly versatile.': 'Soporte de Idiomas Versátil: La capacidad de transcribir y traducir en más de 98 idiomas lo hace increíblemente versátil.',
  'Internet Connection Required: Stable internet is needed for optimal performance and to handle large audio files effectively.': 'Conexión a Internet Requerida: Se necesita internet estable para un rendimiento óptimo y para manejar archivos de audio grandes de manera efectiva.',

  'High Accuracy and Reliability: Independently benchmarked for accuracy, ensuring reliable detection of AI-generated content.': 'Alta Precisión y Fiabilidad: Evaluado independientemente para precisión, asegurando detección fiable de contenido generado por IA.',
  'User-Friendly Interface: Easy to navigate dashboard and intuitive interaction points make it accessible for all user levels.': 'Interfaz Amigable: Tablero fácil de navegar y puntos de interacción intuitivos lo hacen accesible para todos los niveles de usuarios.',
  'Versatile Application: Useful for educators, writers, recruiters, and cybersecurity experts.': 'Aplicación Versátil: Útil para educadores, escritores, reclutadores y expertos en ciberseguridad.',
  'Support for Multiple Languages: Capable of analyzing content in multiple languages, enhancing its usability globally.': 'Soporte para Múltiples Idiomas: Capaz de analizar contenido en múltiples idiomas, mejorando su usabilidad a nivel global.',
  'Limited Free Version: The free version has restrictions on usage limits, which might require an upgrade for extensive use.': 'Versión Gratuita Limitada: La versión gratuita tiene restricciones en los límites de uso, lo cual puede requerir una actualización para uso extensivo.',
  'Complexity in Results Interpretation: New users might require some time to fully understand how to interpret the detailed analysis provided.': 'Complejidad en la Interpretación de Resultados: Los nuevos usuarios pueden necesitar tiempo para entender completamente cómo interpretar el análisis detallado proporcionado.',
  'Focus Primarily on English Text: While it supports multiple languages, the primary focus and highest accuracy still lie with English text.': 'Enfoque Principalmente en Texto en Inglés: Aunque soporta múltiples idiomas, el enfoque principal y la mayor precisión siguen siendo para texto en inglés.',

  'Enhanced Productivity: Streamlines image creation, leading to quicker turnaround times.': 'Productividad Mejorada: Agiliza la creación de imágenes, lo que lleva a tiempos de entrega más rápidos.',
  'Cost Savings: Reduces the need for extensive graphic design resources or outsourcing.': 'Ahorro de Costes: Reduce la necesidad de recursos extensos de diseño gráfico o subcontratación.',
  'User-Friendly: Accessible to users of all skill levels, from beginners to seasoned professionals.': 'Fácil de Usar: Accesible para usuarios de todos los niveles de habilidad, desde principiantes hasta profesionales experimentados.',
  'High-Quality Outputs: Generates professional-grade images that enhance any digital project.': 'Salidas de Alta Calidad: Genera imágenes de calidad profesional que realzan cualquier proyecto digital.',
  'Learning Curve: Some users may require time to fully grasp the tool\'s advanced features.': 'Curva de Aprendizaje: Algunos usuarios pueden necesitar tiempo para dominar completamente las funciones avanzadas de la herramienta.',
  'Limited Formats: Might not support all image formats, which could be a constraint for certain projects.': 'Formatos Limitados: Puede que no soporte todos los formatos de imagen, lo cual podría ser una limitación para ciertos proyectos.',
  'Dependency on AI: Relies heavily on AI, which may not always interpret creative intent accurately.': 'Dependencia de la IA: Depende fuertemente de la IA, lo cual puede que no siempre interprete la intención creativa con precisión.',

  'Time Efficiency: Accelerates the deployment process, saving valuable development hours.': 'Eficiencia de Tiempo: Acelera el proceso de despliegue, ahorrando valiosas horas de desarrollo.',
  'User-Friendly Interface: Simplifies the deployment process with an easy-to-navigate interface.': 'Interfaz Amigable: Simplifica el proceso de despliegue con una interfaz fácil de navegar.',
  'Broad Compatibility: Works with multiple devices, increasing the versatility of AI model deployment.': 'Amplia Compatibilidad: Funciona con múltiples dispositivos, aumentando la versatilidad del despliegue de modelos de IA.',
  'Scalable Solutions: Adapts to growing deployment needs without a hitch.': 'Soluciones Escalables: Se adapta a las necesidades de despliegue crecientes sin problemas.',
  'Initial Learning Curve: New users might require some time to fully grasp the SDK\'s capabilities.': 'Curva de Aprendizaje Inicial: Los nuevos usuarios pueden necesitar tiempo para dominar completamente las capacidades del SDK.',
  'Limited Offline Support: Requires internet connectivity for certain deployment processes.': 'Soporte Offline Limitado: Requiere conectividad a internet para ciertos procesos de despliegue.',
  'Integration Limitations: May not yet support all third-party platforms.': 'Limitaciones de Integración: Puede que aún no soporte todas las plataformas de terceros.',

  'Time Efficiency: Quickly transforms text into speech, reducing the time needed for manual audio recording.': 'Eficiencia de Tiempo: Transforma rápidamente texto a voz, reduciendo el tiempo necesario para la grabación manual de audio.',
  'Accessibility: Enhances content accessibility for visually impaired users or those who prefer auditory learning.': 'Accesibilidad: Mejora la accesibilidad del contenido para usuarios con discapacidad visual o aquellos que prefieren el aprendizaje auditivo.',
  'Cost-Effective: Eliminates the need for professional voiceover services, offering a budget-friendly alternative.': 'Rentable: Elimina la necesidad de servicios de doblaje profesionales, ofreciendo una alternativa económica.',
  'User-Friendly Interface: Intuitive design allows users of all skill levels to navigate and utilize the tool effectively.': 'Interfaz Amigable: El diseño intuitivo permite a usuarios de todos los niveles navegar y utilizar la herramienta efectivamente.',
  'Limited Voice Variety: While offering multiple voices, the selection may be limited compared to some competitors.': 'Variedad de Voces Limitada: Aunque ofrece múltiples voces, la selección puede ser limitada comparada con algunos competidores.',
  'Initial Setup Required: Users may need to invest time initially to set up preferences and familiarize themselves with the features.': 'Configuración Inicial Requerida: Los usuarios pueden necesitar invertir tiempo inicialmente para configurar preferencias y familiarizarse con las funciones.',

  'Enhanced Information Accessibility: Makes browsing information in foreign languages straightforward and efficient.': 'Accesibilidad Mejorada a la Información: Hace que navegar información en idiomas extranjeros sea sencillo y eficiente.',
  'User-Friendly Interface: Intuitive design and single-click operation make it easy to use for anyone.': 'Interfaz Amigable: El diseño intuitivo y la operación con un clic hacen que sea fácil de usar para cualquiera.',
  'Cost-Free Translation: Offers a comprehensive set of translation features without any charge.': 'Traducción Gratuita: Ofrece un conjunto completo de funciones de traducción sin costo alguno.',
  'Mobile Accessibility: Available for use on mobile phones, providing translation on the go.': 'Accesibilidad Móvil: Disponible para usar en teléfonos móviles, proporcionando traducción en movimiento.',
  'Potential Over-Reliance on Machine Translation: May not always capture the nuances of the original text.': 'Posible Dependencia Excesiva de la Traducción Automática: Puede que no siempre capture los matices del texto original.',
  'Internet Dependency: Requires an internet connection to access translation services.': 'Dependencia de Internet: Requiere una conexión a internet para acceder a los servicios de traducción.',
  'Limited Offline Features: Some functionalities may not be available when offline.': 'Funciones Offline Limitadas: Algunas funcionalidades pueden no estar disponibles sin conexión.',

  'Creative Freedom: Offers a vast array of customization options for users to express their creativity without limitations.': 'Libertad Creativa: Ofrece una amplia gama de opciones de personalización para que los usuarios expresen su creatividad sin limitaciones.',
  'Accessibility: No prior art or technical skills are required to start creating masterpieces.': 'Accesibilidad: No se requiere experiencia previa ni habilidades técnicas para comenzar a crear obras maestras.',
  'High-Quality Outputs: The AI generates high-resolution images suitable for various uses, from digital displays to physical prints.': 'Salidas de Alta Calidad: La IA genera imágenes de alta resolución adecuadas para diversos usos, desde pantallas digitales hasta impresiones físicas.',
  'Regular Updates: The platform is continuously updated with new features and styles, keeping the creative possibilities fresh.': 'Actualizaciones Regulares: La plataforma se actualiza continuamente con nuevas funciones y estilos, manteniendo las posibilidades creativas frescas.',
  'Resource Intensity: High-quality art generation may require significant computational resources, which can lead to longer processing times.': 'Intensidad de Recursos: La generación de arte de alta calidad puede requerir recursos computacionales significativos, lo que puede llevar a tiempos de procesamiento más largos.',
  'Learning Curve: While user-friendly, mastering the full potential of the tool\'s features may take some time for new users.': 'Curva de Aprendizaje: Aunque es fácil de usar, dominar el potencial completo de las funciones de la herramienta puede llevar tiempo para los nuevos usuarios.',
  'Output Unpredictability: AI-generated art can sometimes be unpredictable, which might require several attempts to achieve the desired result.': 'Imprevisibilidad de Resultados: El arte generado por IA puede ser a veces impredecible, lo que puede requerir varios intentos para lograr el resultado deseado.',

  'Speed and Efficiency: Rapid document uploads and quick searches streamline the review process.': 'Velocidad y Eficiencia: Las cargas de documentos rápidas y las búsquedas ágiles agilizan el proceso de revisión.',
  'User-Friendly Interface: Designed for ease of use, allowing legal teams to focus more on substantive work.': 'Interfaz Amigable: Diseñado para facilidad de uso, permitiendo a los equipos legales enfocarse más en trabajo sustantivo.',
  'Advanced Analytics: Powerful tools simplify extraction of insights from complex datasets.': 'Análisis Avanzados: Herramientas potentes simplifican la extracción de información de conjuntos de datos complejos.',
  'Collaborative Features: Enhances teamwork with joint case preparation and trial strategy development.': 'Funciones Colaborativas: Mejora el trabajo en equipo con preparación conjunta de casos y desarrollo de estrategias de juicio.',
  'Cost Barrier for Smaller Firms: Advanced features and scalability may be costly for smaller practices.': 'Barrera de Coste para Empresas Más Pequeñas: Las funciones avanzadas y la escalabilidad pueden ser costosas para bufetes más pequeños.',
  'Limited Customization: Some users may find workflow customization options less flexible.': 'Personalización Limitada: Algunos usuarios pueden encontrar las opciones de personalización del flujo de trabajo menos flexibles.',

  'Versatile Content Creation: Supports a wide range of creative outputs, including videos, images, and 3D models.': 'Creación de Contenido Versátil: Soporta una amplia gama de salidas creativas, incluyendo videos, imágenes y modelos 3D.',
  'User-Friendly Interface: Intuitive design makes it accessible for users of all skill levels.': 'Interfaz Amigable: El diseño intuitivo lo hace accesible para usuarios de todos los niveles de habilidad.',
  'High-Quality Outputs: Offers tools to enhance visuals to professional-grade quality, including 4K resolution.': 'Salidas de Alta Calidad: Ofrece herramientas para mejorar visuales a calidad profesional, incluyendo resolución 4K.',
  'Creative Flexibility: Features like Magic Brush and AI Replace provide users with granular control over their creations.': 'Flexibilidad Creativa: Funciones como Magic Brush y AI Replace proporcionan a los usuarios control granular sobre sus creaciones.',
  'Learning Curve: While user-friendly, the breadth of features may require time to master fully.': 'Curva de Aprendizaje: Aunque es fácil de usar, la amplitud de funciones puede requerir tiempo para dominarlas completamente.',
  'Resource Intensive: High-quality rendering, especially for 4K videos and 3D models, may demand significant system resources.': 'Uso Intensivo de Recursos: El renderizado de alta calidad, especialmente para videos 4K y modelos 3D, puede exigir recursos significativos del sistema.',
  'Limited Offline Access: Primarily a web-based platform, which may limit functionality without an internet connection.': 'Acceso Offline Limitado: Principalmente una plataforma basada en web, lo cual puede limitar la funcionalidad sin conexión a internet.',

  'Dermatologist-Grade Accuracy: Provides expert-level analysis and solutions for skin and hair issues.': 'Precisión de Grado Dermatológico: Proporciona análisis y soluciones de nivel experto para problemas de piel y cabello.',
  'Holistic Care: Emphasizes overall well-being, not just external treatments.': 'Cuidado Holístico: Hace énfasis en el bienestar general, no solo en tratamientos externos.',
  'User-Friendly Interface: Easy to use and navigate, with quick access to care.': 'Interfaz Amigable: Fácil de usar y navegar, con acceso rápido a la atención.',
  'Cost-Effective: Offers professional healthcare advice and solutions at a fraction of the cost of traditional dermatology visits.': 'Rentable: Ofrece consejos y soluciones de atención médica profesional a una fracción del coste de las visitas tradicionales a dermatología.',
  'App Dependency: Entirely app-based, which might be limiting for users without consistent internet access or those who prefer in-person consultations.': 'Dependencia de la Aplicación: Totalmente basada en aplicación, lo cual puede ser limitante para usuarios sin acceso a internet consistente o aquellos que prefieren consultas en persona.',
  'Limited Physical Interaction: Lacks the option for face-to-face interaction with dermatologists.': 'Interacción Física Limitada: Carece de la opción de interacción cara a cara con dermatólogos.',
  'Initial Setup: Requires an initial learning curve to understand how to best utilize all the app\'s features.': 'Configuración Inicial: Requiere una curva de aprendizaje inicial para entender cómo utilizar mejor todas las funciones de la aplicación.',

  'Closer to real teams: Conversation between agents, shared context, and handoffs mirror how human specialists collaborate on complex work.': 'Más cerca de equipos reales: La conversación entre agentes, el contexto compartido y los transferencia reflejan cómo los especialistas humanos colaboran en trabajo complejo.',
  'Strong out‑of‑the‑box marketing value: Prebuilt agents for Google, Meta, and LinkedIn ads focus on spotting wasted spend and reallocating budgets.': 'Valor de marketing inmediato: Agentes preconstruidos para anuncios de Google, Meta y LinkedIn se enfocan en detectar gasto desperdiciado y reasignar presupuestos.',
  'High observability: Reasoning traces, replayable runs, and Slack diffs create a clear audit trail for every decision and change.': 'Alta observabilidad: Trazas de razonamiento, ejecuciones reproducibles y diffs de Slack crean un rastro de auditoría claro para cada decisión y cambio.',
  'Risk‑aware autonomy: Budget guardrails and reversible actions reduce the fear factor around letting AI touch live campaigns.': 'Autonomía consciente del riesgo: Barreras de presupuesto y acciones reversibles reducen el factor de miedo alrededor de dejar que la IA toque campañas en vivo.',
  'Enterprise‑leaning focus: Best suited to organizations with meaningful ad budgets or operational complexity, not casual or solo users.': 'Enfoque orientado a empresas: Más adecuado para organizaciones con presupuestos publicitarios significativos o complejidad operacional, no para usuarios casuales o individuales.',
  'Conceptual learning curve: Teams must understand agents, orchestrators, and phases to design effective workflows.': 'Curva de aprendizaje conceptual: Los equipos deben entender agentes, orquestadores y fases para diseñar flujos de trabajo efectivos.',
  'Limited public detail: Homepage emphasizes demos, with less immediately visible technical documentation and pricing structure.': 'Detalle público limitado: La página de inicio enfatiza las demos, con documentación técnica y estructura de precios menos visibles.',

  'Strategy Optimization: Advanced analytics and testing tools help traders refine their strategies.': 'Optimización de Estrategias: Herramientas avanzadas de análisis y pruebas ayudan a los traders a perfeccionar sus estrategias.',
  'Time-Saving: Automated bots manage trades round the clock, freeing up users\' valuable time.': 'Ahorro de Tiempo: Bots automatizados gestionan operaciones las 24 horas, liberando el valioso tiempo de los usuarios.',
  'Learning Curve Reduction: Extensive educational materials enable users to quickly grasp options trading concepts.': 'Reducción de la Curva de Aprendizaje: Materiales educativos extensivos permiten a los usuarios comprender rápidamente los conceptos de trading de opciones.',
  'Risk Management: Option Alpha provides tools to effectively manage and mitigate trading risks.': 'Gestión de Riesgos: Option Alpha proporciona herramientas para gestionar y mitigar efectivamente los riesgos del trading.',
  'Complexity for Beginners: New traders may find the array of features and tools overwhelming.': 'Complejidad para Principiantes: Los nuevos traders pueden encontrar abrumadora la gama de funciones y herramientas.',
  'Subscription Cost: While valuable, the subscription cost may deter some traders.': 'Coste de Suscripción: Aunque valioso, el coste de la suscripción puede disuadir a algunos traders.',
  'Market Specificity: Option Alpha\'s focus on options trading may not appeal to those interested in other forms of trading.': 'Especificidad del Mercado: El enfoque de Option Alpha en trading de opciones puede no atraer a aquellos interesados en otras formas de trading.',

  'Time Efficiency: Dramatically reduces the time spent managing voice messages.': 'Eficiencia de Tiempo: Reduce drásticamente el tiempo dedicado a gestionar mensajes de voz.',
  'Accessibility: Makes it easy to access transcriptions directly within WhatsApp, enhancing user convenience.': 'Accesibilidad: Facilita el acceso a transcripciones directamente dentro de WhatsApp, mejorando la comodidad del usuario.',
  'Language Inclusivity: Supports a wide range of languages, making it versatile for global use.': 'Inclusividad Lingüística: Soporta una amplia gama de idiomas, haciéndolo versátil para uso global.',
  'Privacy and Security: Adheres to strict privacy policies, ensuring user data is protected and secure.': 'Privacidad y Seguridad: Respeta políticas de privacidad estrictas, asegurando que los datos del usuario estén protegidos y seguros.',
  'Learning Curve: New users may need time to familiarize themselves with forwarding messages for transcription.': 'Curva de Aprendizaje: Los nuevos usuarios pueden necesitar tiempo para familiarizarse con reenviar mensajes para transcripción.',
  'Limited Integration: Currently, EchoFox is focused on WhatsApp, with plans to expand to other platforms like Facebook Messenger and Telegram.': 'Integración Limitada: Actualmente, EchoFox se enfoca en WhatsApp, con planes de expandirse a otras plataformas como Facebook Messenger y Telegram.',

  'Efficiency Boost: Significantly reduces the time needed to create videos and images.': 'Aumento de Eficiencia: Reduce significativamente el tiempo necesario para crear videos e imágenes.',
  'Cost-Effective Solution: Eliminates the need for expensive video and image production services.': 'Solución Rentable: Elimina la necesidad de servicios costosos de producción de video e imágenes.',
  'High-Quality Output: Produces professional-grade results that enhance the quality of content.': 'Salida de Alta Calidad: Produce resultados de calidad profesional que mejoran la calidad del contenido.',
  'Versatile Applications: Suitable for a wide range of creative projects, from marketing to education.': 'Aplicaciones Versátiles: Apto para una amplia gama de proyectos creativos, desde marketing hasta educación.',
  'Initial Learning Curve: May require some time to fully grasp the advanced features for new users.': 'Curva de Aprendizaje Inicial: Puede requerir tiempo para dominar completamente las funciones avanzadas para nuevos usuarios.',
  'Limited Integration: Currently, the platform supports a limited range of third-party applications.': 'Integración Limitada: Actualmente, la plataforma soporta una gama limitada de aplicaciones de terceros.',
  'Subscription Costs: Can be costly for users who require access to all features.': 'Costes de Suscripción: Puede ser costoso para usuarios que requieren acceso a todas las funciones.',

  'Unique Spiritual Focus: Sibyl AI is among the few, if not the only AI tool that delves into spiritual and metaphysical guidance.': 'Enfoque Espiritual Único: Sibyl AI es una de las pocas, si no la única herramienta de IA que se adentra en guía espiritual y metafísica.',
  'Accessibility: It democratizes access to spiritual knowledge that may have been obscure or esoteric.': 'Accesibilidad: Democratiza el acceso a conocimiento espiritual que puede haber sido oscuro o esotérico.',
  'User Experience: Intuitive interface that caters to both beginners and seasoned spiritual explorers.': 'Experiencia de Usuario: Interfaz intuitiva que atiende tanto a principiantes como a exploradores espirituales experimentados.',
  'Multifunctionality: Offers various utilities from language translation to personal energetic readings.': 'Multifuncionalidad: Ofrece varias utilidades desde traducción de idiomas hasta lecturas energéticas personales.',
  'Niche Audience: The tool\'s focus on spirituality may not appeal to users looking for more conventional AI applications.': 'Audiencia de Nicho: El enfoque de la herramienta en espiritualidad puede no atraer a usuarios que buscan aplicaciones de IA más convencionales.',
  'Complex Concepts: Some users may find the depth of esoteric knowledge overwhelming or difficult to understand.': 'Conceptos Complejos: Algunos usuarios pueden encontrar abrumadora o difícil de entender la profundidad del conocimiento esotérico.',
  'Data Privacy: While the website assures data protection, users must be cautious with the personal info they share.': 'Privacidad de Datos: Aunque el sitio web asegura la protección de datos, los usuarios deben ser cautelosos con la información personal que comparten.',

  'Versatile Language Options: Offers a broad range of languages to suit diverse user needs.': 'Opciones de Idiomas Versátiles: Ofrece una amplia gama de idiomas para adaptarse a diversas necesidades de los usuarios.',
  'Interactive Learning: Engaging quests and real-world applications make learning more enjoyable.': 'Aprendizaje Interactivo: Misiones atractivas y aplicaciones del mundo real hacen que el aprendizaje sea más agradable.',
  'Customization: Focus on specific topics or needs to enhance the learning experience.': 'Personalización: Enfocarse en temas o necesidades específicas para mejorar la experiencia de aprendizaje.',
  'Accessibility: Mobile app enables learning anytime and anywhere.': 'Accesibilidad: La aplicación móvil permite aprender en cualquier momento y lugar.',
  'Supportive Community: Access to a community via Discord for additional practice and feedback.': 'Comunidad de Apoyo: Acceso a una comunidad a través de Discord para práctica adicional y comentarios.',
  'Internet Dependency: Requires a stable internet connection for access.': 'Dependencia de Internet: Requiere una conexión a internet estable para acceder.',
  'Language Depth: May not cover all dialects or regional variations in depth.': 'Profundidad del Idioma: Puede que no cubra todos los dialectos o variaciones regionales en profundidad.',
  'Initial Setup: Some users may need time to get accustomed to the app\'s features and interface.': 'Configuración Inicial: Algunos usuarios pueden necesitar tiempo para acostumbrarse a las funciones e interfaz de la aplicación.',
};

function translateArray(items) {
  if (!Array.isArray(items)) return items;
  return items.map(item => translateToSpanish(item));
}

function translateToSpanish(text) {
  if (!text || typeof text !== 'string') return text;
  
  // Check for exact match first
  if (SPANISH_TRANSLATIONS[text]) {
    return SPANISH_TRANSLATIONS[text];
  }
  
  // Try partial replacements
  let result = text;
  
  // Sort keys by length (longest first) to avoid partial replacements
  const keys = Object.keys(SPANISH_TRANSLATIONS).sort((a, b) => b.length - a.length);
  
  for (const key of keys) {
    if (result.includes(key)) {
      result = result.replace(new RegExp(key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), SPANISH_TRANSLATIONS[key]);
    }
  }
  
  // If no change, return original
  if (result === text) {
    console.log(`  WARNING: No translation found for: "${text.substring(0, 60)}..."`);
    return text; // Return original if no translation found
  }
  
  return result;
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

async function log(message) {
  const timestamp = new Date().toISOString();
  const logLine = `[${timestamp}] ${message}\n`;
  try {
    fs.appendFileSync(LOG_FILE, logLine);
  } catch (e) {}
  console.log(message);
}

async function findToolsToTranslate(lastId) {
  let query = supabase
    .from('tools')
    .select('id,name,pros,cons,best_for,pros_es,cons_es,best_for_es')
    .limit(50);
  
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
      !tool.pros_es || 
      tool.pros_es.length === 0 ||
      JSON.stringify(tool.pros) === JSON.stringify(tool.pros_es);
    
    const consNeedTranslation = 
      !tool.cons_es || 
      tool.cons_es.length === 0 ||
      JSON.stringify(tool.cons) === JSON.stringify(tool.cons_es);
    
    const bestForNeedTranslation = 
      !tool.best_for_es || 
      tool.best_for_es.length === 0;
    
    return prosNeedTranslation || consNeedTranslation || bestForNeedTranslation;
  });
}

async function translateTool(tool) {
  const updates = {};
  
  // Translate pros
  if (!tool.pros_es || tool.pros_es.length === 0 || JSON.stringify(tool.pros) === JSON.stringify(tool.pros_es)) {
    if (tool.pros && Array.isArray(tool.pros)) {
      updates.pros_es = translateArray(tool.pros);
    }
  }
  
  // Translate cons
  if (!tool.cons_es || tool.cons_es.length === 0 || JSON.stringify(tool.cons) === JSON.stringify(tool.cons_es)) {
    if (tool.cons && Array.isArray(tool.cons)) {
      updates.cons_es = translateArray(tool.cons);
    }
  }
  
  // Translate best_for
  if (!tool.best_for_es || tool.best_for_es.length === 0) {
    if (tool.best_for) {
      updates.best_for_es = translateToSpanish(tool.best_for);
    }
  }
  
  if (Object.keys(updates).length > 0) {
    await supabase.from('tools').update(updates).eq('id', tool.id);
  }
  
  return Object.keys(updates).length;
}

async function main() {
  const lastId = await getLastId();
  const startTime = Date.now();
  
  log(`=== Iniciando traducción al español (lastId: ${lastId || 'ninguno'}) ===`);
  
  const tools = await findToolsToTranslate(lastId);
  
  if (tools.length === 0) {
    log('No hay herramientas para traducir en este lote.');
    return;
  }
  
  log(`Encontradas ${tools.length} herramientas para traducir. Procesando...`);
  
  let successCount = 0;
  let translatedFields = 0;
  
  for (const tool of tools) {
    try {
      console.log(`\nTraduciendo: ${tool.name}`);
      const fieldsUpdated = await translateTool(tool);
      if (fieldsUpdated > 0) {
        successCount++;
        translatedFields += fieldsUpdated;
        await saveLastId(tool.id);
        console.log(`  ✓ ${tool.name}: ${fieldsUpdated} campos traducidos`);
        console.log(`  pros_es[0]: ${(await getProsEs(tool)).substring(0, 80)}...`);
        console.log(`  cons_es[0]: ${(await getConsEs(tool)).substring(0, 80)}...`);
      }
    } catch (e) {
      log(`Error traduciendo ${tool.name}: ${e.message}`);
    }
  }
  
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  log(`\n=== Lote completado: ${successCount} herramientas, ${translatedFields} campos actualizados en ${elapsed}s ===`);
}

// Helper to get translated values for display
async function getProsEs(tool) {
  if (tool.pros && Array.isArray(tool.pros)) {
    const translated = translateArray(tool.pros);
    return translated[0] || '';
  }
  return '';
}

async function getConsEs(tool) {
  if (tool.cons && Array.isArray(tool.cons)) {
    const translated = translateArray(tool.cons);
    return translated[0] || '';
  }
  return '';
}

main().catch(e => {
  console.error('Error fatal:', e);
  process.exit(1);
});
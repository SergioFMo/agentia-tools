#!/usr/bin/env node
'use strict';

/**
 * Fix partially translated tools by doing complete direct translation
 * to proper Spanish using linguistic knowledge.
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Direct translations for common phrases (before colon)
const PHRASE_MAP = {
  // Pros
  'Enhanced Creativity': 'Creatividad Mejorada',
  'User-Friendly Interface': 'Interfaz Amigable',
  'Scalability': 'Escalabilidad',
  'Time Efficiency': 'Eficiencia de Tiempo',
  'Efficiency': 'Eficiencia',
  'Time-Saving': 'Ahorra Tiempo',
  'High Quality': 'Alta Calidad',
  'Fast Processing': 'Procesamiento Rápido',
  'Customizable': 'Personalizable',
  'Secure': 'Seguro',
  'Reliable': 'Fiable',
  'Cutting-edge': 'De Vanguardia',
  'State-of-the-art': 'Lo Más Avanzado',
  'Innovative': 'Innovador',
  'Versatile': 'Versátil',
  'All-in-One': 'Todo en Uno',
  'All-In-One': 'Todo en Uno',
  'All‑In‑One': 'Todo en Uno',
  'Cloud-based': 'Basado en la Nube',
  'API Access': 'Acceso API',
  'Multiple Languages': 'Múltiples Idiomas',
  'Accurate': 'Preciso',
  'Fast': 'Rápido',
  'Efficient': 'Eficiente',
  'Automatic': 'Automático',
  'Smart': 'Inteligente',
  'Seamless': 'Sin Interrupciones',
  'Flexible': 'Flexible',
  'Cost-effective': 'Rentable',
  'Cost-Effective': 'Rentable',
  'Easy to Use': 'Fácil de Usar',
  'Easy Integration': 'Integración Fácil',
  'User Empowerment': 'Empoderamiento del Usuario',
  'Educational Tool': 'Herramienta Educativa',
  'Rapid Prototyping': 'Prototipado Rápido',
  'Community Support': 'Soporte de la Comunidad',
  'Learning Curve': 'Curva de Aprendizaje',
  'Limited Free Features': 'Funciones Gratuitas Limitadas',
  'Dependency on Internet': 'Dependencia de Internet',
  'Internet Dependency': 'Dependencia de Internet',
  'Global Reach': 'Alcance Global',
  'Authenticity in Localization': 'Autenticidad en la Localización',
  'Advanced AI Models': 'Modelos de IA Avanzados',
  'Extensive Language Coverage': 'Amplia Cobertura de Idiomas',
  'Comprehensive Tool': 'Herramienta Completa',
  'Intuitive Design': 'Diseño Intuitivo',
  'Saves Time': 'Ahorra Tiempo',
  'Improves Productivity': 'Mejora la Productividad',
  'Seamlessly Scales': 'Se Adapta sin Problemas',
  'Dramatically Reduces': 'Reduce Significativamente',
  'Significant Cost Reduction': 'Reducción Significativa de Costes',
  'Enhanced Productivity': 'Productividad Mejorada',
  'Wide Language Support': 'Amplio Soporte de Idiomas',
  'Real-time': 'Tiempo Real',
  'Real-Time': 'Tiempo Real',
  '24/7 Availability': 'Disponibilidad 24/7',
  'Always-On Availability': 'Disponibilidad Permanente',
  'Automated Workflows': 'Flujos de Trabajo Automatizados',
  'Automated Portfolio Management': 'Gestión Automatizada de Portafolio',
  'Enhanced Risk Mitigation': 'Mitigación de Riesgo Mejorada',
  'Customizable Investment Profiles': 'Perfiles de Inversión Personalizables',
  'Real-Time Market Responsiveness': 'Capacidad de Respuesta en Tiempo Real',
  'Initial Learning Curve': 'Curva de Aprendizaje Inicial',
  'Initial Setup': 'Configuración Inicial',
  'Initial Setup Time': 'Tiempo de Configuración Inicial',
  'Learning Curve Reduction': 'Reducción de la Curva de Aprendizaje',
  'Limited Asset Classes': 'Clases de Activos Limitadas',
  'Free Access': 'Acceso Gratuito',
  'Versatility': 'Versatilidad',
  'No Installation Required': 'No Requiere Instalación',
  'Productivity Gains': 'Mejoras en la Productividad',
  'Enhanced Security': 'Seguridad Mejorada',
  'Enhanced Communication': 'Comunicación Mejorada',
  'Privacy Protection': 'Protección de la Privacidad',
  'Stress-Free Communication': 'Comunicación Sin Estrés',
  'User-Friendly': 'Fácil de Usar',
  'Knowledge-Trained Responses': 'Respuestas Capacitadas con Conocimiento',
  'Workflow Integration': 'Integración de Flujo de Trabajo',
  'Credit-Based Usage': 'Uso Basado en Créditos',
  'Niche Focus': 'Enfoque de Nicho',
  'Ease of Installation': 'Facilidad de Instalación',
  'Real-Time Operational Insights': 'Información Operacional en Tiempo Real',
  'Cost-Effective': 'Rentable',
  'Broad Access': 'Acceso Amplio',
  'Empowerment': 'Empoderamiento',
  'Innovation and Support': 'Innovación y Soporte',
  'AI Assistance': 'Asistencia de IA',
  'Good Fit For': 'Buena Opción Para',
  'Comprehensive Security': 'Seguridad Integral',
  'Ease of Use': 'Facilidad de Uso',
  'Pre-Built Workflows': 'Flujos de Trabajo Preconstruidos',
  'Strategy Optimization': 'Optimización de Estrategia',
  'Risk Management': 'Gestión de Riesgos',
  'Speed and Efficiency': 'Velocidad y Eficiencia',
  'Speed of Service': 'Velocidad del Servicio',
  'Enhanced Accuracy': 'Precisión Mejorada',
  'Cost Efficiency': 'Eficiencia de Costes',
  'Enhanced Code Quality': 'Calidad de Código Mejorada',
  'Comprehensive Analytics': 'Análisis Integral',
  'Enhanced Feedback': 'Retroalimentación Mejorada',
  'High realism': 'Alto Realismo',
  'Deep feedback': 'Retroalimentación Profunda',
  'Role coverage': 'Cobertura de Roles',
  'Flexible usage': 'Uso Flexible',
  'Data-Driven Insights': 'Perspectivas Basadas en Datos',
  'Creative Freedom': 'Libertad Creativa',
  'Scalable Solutions': 'Soluciones Escalables',
  'Ease of Creation': 'Facilidad de Creación',
  'Rapid Deployment': 'Despliegue Rápido',
  'Enhanced Interoperability': 'Interoperabilidad Mejorada',
  'Time Efficiency': 'Eficiencia de Tiempo',
  'All-in-one Planning': 'Planificación Todo en Uno',
  'Strong Value': 'Gran Valor',
  'Personalization': 'Personalización',
  'Mobile Friendly': 'Compatible con Móviles',
  'Booking Flow Fragmentation': 'Fragmentación del Flujo de Reserva',
  'Web-first Experience': 'Experiencia Primero Web',
  'AI Limitations': 'Limitaciones de la IA',
  'Complex Initial Setup': 'Configuración Inicial Compleja',
  'Advanced Technical Requirement': 'Requisito Técnico Avanzado',
  'Complexity in Integration': 'Complejidad en la Integración',
  'Enhanced Visual Sales Tools': 'Herramientas de Ventas Visuales Mejoradas',
  'Time-Saving': 'Ahorro de Tiempo',
  'High Customizability': 'Alta Personalización',
  'All-in-One Environment': 'Entorno Todo en Uno',
  'End‑to‑end workflow': 'Flujo de trabajo de extremo a extremo',
  'Beginner friendly': 'Amigable para Principiantes',
  'Production‑oriented outputs': 'Resultados Orientados a Producción',
  'Ownership and portability': 'Propiedad y Portabilidad',
  'Credit system learning curve': 'Curva de Aprendizaje del Sistema de Créditos',
  'AI output still needs review': 'La Salida de IA Aún Necesita Revisión',
  'Ecosystem still maturing': 'Ecosistema Aún en Maduración',
  'Speed': 'Velocidad',
  'Personalized': 'Personalizado',
  'Tailored Experiences': 'Experiencias Personalizadas',
  'Ease of Use': 'Facilidad de Uso',
  'Data Security': 'Seguridad de los Datos',
  'Limited Language Support': 'Soporte de Idiomas Limitado',
  'Customization Constraints': 'Restricciones de Personalización',
  'Internet Dependency': 'Dependencia de Internet',
  'Saves Time': 'Ahorra Tiempo',
  'Diverse Selection': 'Selección Diversa',
  'Stress Reduction': 'Reducción del Estrés',
  'Convenient Access': 'Acceso Conveniente',
  'Internet Dependent': 'Dependiente de Internet',
  'Limited Physical Inspection': 'Inspección Física Limitada',
  'Potential Overwhelm': 'Posible Abundancia',
  'Efficiency in Management': 'Eficiencia en la Gestión',
  'Enhanced Analytics': 'Análisis Mejorados',
  'Responsive Customer Support': 'Soporte al Cliente Responsivo',
  'Pricing Flexibility': 'Flexibilidad de Precios',
  'Integration Limitations': 'Limitaciones de Integración',
  'Time Efficiency': 'Eficiencia de Tiempo',
  'Comprehensive Toolset': 'Conjunto de Herramientas Integral',
  'Data Accuracy': 'Precisión de Datos',
  'Steep Learning Curve': 'Curva de Aprendizaje Pronunciada',
  'High-Quality Output': 'Salida de Alta Calidad',
  'Versatile Workflows': 'Flujos de Trabajo Versátiles',
  'Time and Cost Efficiency': 'Eficiencia de Tiempo y Costes',
  'Creative Collaboration': 'Colaboración Creativa',
  'Credit Consumption': 'Consumo de Créditos',
  'Performance Bugs': 'Errores de Rendimiento',
  'Limited Customization': 'Personalización Limitada',
  'Time Efficiency': 'Eficiencia de Tiempo',
  'Tailored Experiences': 'Experiencias Personalizadas',
  'Ease of Use': 'Facilidad de Uso',
  'Data Security': 'Seguridad de Datos',
  'Limited Language Support': 'Soporte de Idiomas Limitado',
  'Internet Dependency': 'Dependencia de Internet',
  'Customization Constraints': 'Restricciones de Personalización',
  'Rapid Application Development': 'Desarrollo Rápido de Aplicaciones',
  'Accessibility': 'Accesibilidad',
  'Customization and Flexibility': 'Personalización y Flexibilidad',
  'Cost-Effective': 'Rentable',
  'Learning Curve': 'Curva de Aprendizaje',
  'Integration Limits': 'Límites de Integración',
  'Dependence on Internet Connectivity': 'Dependencia de la Conectividad a Internet',
  'Enhanced Productivity': 'Productividad Mejorada',
  'Seamless Integration': 'Integración Sin Problemas',
  'User-Friendly Interface': 'Interfaz Amigable',
  'Cost-Effective': 'Rentable',
  'Browser Limitation': 'Limitación del Navegador',
  'Query Limit': 'Límite de Consultas',
  'Language Limit on Queries': 'Límite de Idioma en Consultas',
  '24/7 Accessibility': 'Accesibilidad 24/7',
  'Customized Learning Experience': 'Experiencia de Aprendizaje Personalizada',
  'Comprehensive Grammar Review': 'Revisión Gramatical Integral',
  'Community Support': 'Soporte de la Comunidad',
  'Over-reliance on AI': 'Dependencia Excesiva de la IA',
  'Adaptation Time': 'Tiempo de Adaptación',
  'Initial Learning Curve': 'Curva de Aprendizaje Inicial',
  'Huge time saver': 'Gran Ahorro de Tiempo',
  'AI-agent ready': 'Listo para Agentes de IA',
  'Strong for multi-brand setups': 'Fuerte para Configuraciones de Múltiples Marcas',
  'Inbox and DM automations': 'Automatizaciones de Bandeja de Entrada y Mensajes Directos',
  'AI-credit model': 'Modelo de Créditos de IA',
  'Platform scope': 'Alcance de la Plataforma',
  'Younger ecosystem': 'Ecosistema Más Reciente',
  'Enhanced AI Performance': 'Rendimiento de IA Mejorado',
  'Cost-Effective': 'Rentable',
  'Scalability': 'Escalabilidad',
  'Initial Learning Curve': 'Curva de Aprendizaje Inicial',
  'Language Limitations': 'Limitaciones de Idiomas',
  'Dependency on Internet Connection': 'Dependencia de la Conexión a Internet',
  'All-in-One Platform': 'Plataforma Todo en Uno',
  'User-Friendly Interface': 'Interfaz Amigable',
  'Customizable Branding Options': 'Opciones de Personalización de Marca',
  'Expert Support': 'Soporte Experto',
  'Overwhelming Options': 'Opciones Abundantes',
  'Cost Implications': 'Implicaciones de Costes',
  'Limited Physical Presence': 'Presencia Física Limitada',
  'High-Quality Output': 'Salida de Alta Calidad',
  'SEO Optimization': 'Optimización SEO',
  'Brand Voice Consistency': 'Consistencia de Voz de Marca',
  'Scalability': 'Escalabilidad',
  'Learning Curve': 'Curva de Aprendizaje',
  'Dependency on AI': 'Dependencia de la IA',
  'Cost Consideration': 'Consideración de Costes',
  'Initial Setup Required': 'Configuración Inicial Requerida',
  'Limited Offline Capabilities': 'Capacidades Sin Conexión Limitadas',
  'Creative Inspiration': 'Inspiración Creativa',
  'Accessibility': 'Accesibilidad',
  'Speed': 'Velocidad',
  'Novelty': 'Novedad',
  'Output Variation': 'Variación de Salida',
  'Learning Curve': 'Curva de Aprendizaje',
  'Internet Dependency': 'Dependencia de Internet',
  'Time-Saving': 'Ahorro de Tiempo',
  'User-Friendly Interface': 'Interfaz Amigable',
  'High-Quality Output': 'Salida de Alta Calidad',
  'Flexibility': 'Flexibilidad',
  'Initial Learning Curve': 'Curva de Aprendizaje Inicial',
  'Limited Offline Access': 'Acceso Sin Conexión Limitado',
  'User-Friendly': 'Fácil de Usar',
  'Free Access': 'Acceso Gratuito',
  'Engagement Booster': 'Impulsor de Compromiso',
  'Versatile Application': 'Aplicación Versátil',
  'Platform Limitation': 'Limitación de Plataforma',
  'Image Quality': 'Calidad de Imagen',
  'Enhanced Search Efficiency': 'Eficiencia de Búsqueda Mejorada',
  'User-Centric Design': 'Diseño Centrado en el Usuario',
  'AI-Driven Insights': 'Perspectivas Impulsadas por IA',
  'Accessibility': 'Accesibilidad',
  'JavaScript Dependency': 'Dependencia de JavaScript',
  'Learning Curve': 'Curva de Aprendizaje',
  'Browser Limitations': 'Limitaciones del Navegador',
  'Unlimited Generations': 'Generaciones Ilimitadas',
  'High‑end Models In One Place': 'Modelos de Alta Gama en Un Solo Lugar',
  'Creator‑Friendly Presets': 'Preajustes Amigables para Creadores',
  'Aggressive Pricing': 'Precios Agresivos',
  'Monetization Angle': 'Ángulo de Monetización',
  'Feature Overload': 'Exceso de Funciones',
  'Consumer‑Oriented Privacy': 'Privacidad Orientada al Consumidor',
  'Cloud Dependence': 'Dependencia de la Nube',
  'Efficiency in Production': 'Eficiencia en la Producción',
  'Cost-Effective': 'Rentable',
  'Accessibility': 'Accesibilidad',
  'Versatility': 'Versatilidad',
  'Dependency on Internet': 'Dependencia de Internet',
  'Limited Creative Control': 'Control Creativo Limitado',
  'Voice Over Limitations': 'Limitaciones de Voz en Off',
  'Time Efficiency': 'Eficiencia de Tiempo',
  'Increased Sales Potential': 'Potencial de Ventas Aumentado',
  'Cost Savings': 'Ahorro de Costes',
  'Improved SEO': 'SEO Mejorado',
  'Limited to WiziShop': 'Limitado a WiziShop',
  'Feature Limitations': 'Limitaciones de Funciones',
  'Dependence on Photo Quality': 'Dependencia de la Calidad de la Foto',
  'Efficiency in Content Creation': 'Eficiencia en la Creación de Contenido',
  'SEO Optimization': 'Optimización SEO',
  'Brand Voice Consistency': 'Consistencia de Voz de Marca',
  'Scalability': 'Escalabilidad',
  'Learning Curve': 'Curva de Aprendizaje',
  'Dependency on AI': 'Dependencia de la IA',
  'Cost Consideration': 'Consideración de Costes',
};

// Sort by length descending to handle overlapping patterns
const SORTED_PHRASES = Object.entries(PHRASE_MAP).sort((a, b) => b[0].length - a[0].length);

function translateText(text) {
  if (!text || typeof text !== 'string') return text;
  
  let result = text;
  
  // Replace phrase patterns (before colon, at start, or after space)
  for (const [eng, esp] of SORTED_PHRASES) {
    const regex = new RegExp('(^|:|\\s)' + eng.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    result = result.replace(regex, (match, prefix) => {
      return prefix + esp;
    });
  }
  
  return result;
}

function translateArray(items) {
  if (!Array.isArray(items)) return items;
  return items.map(item => {
    if (typeof item === 'string') {
      return translateText(item);
    }
    return item;
  });
}

// Common word translations for post-processing
const WORD_REPLACEMENTS = [
  // Time-related
  ['hours', 'horas'], ['minutes', 'minutos'], ['seconds', 'segundos'], ['days', 'días'],
  ['weeks', 'semanas'], ['months', 'meses'],
  // Common English words that leak through
  ['the platform', 'la plataforma'], ['The platform', 'La plataforma'],
  ['users', 'usuarios'], ['User', 'Usuario'], ['user', 'usuario'],
  ['can be', 'puede ser'], ['may be', 'puede ser'], ['might be', 'podría ser'],
  ['are able to', 'pueden'], ['is able to', 'puede'],
  ['allows to', 'permite'], ['allows users', 'permite a los usuarios'],
  ['helps to', 'ayuda a'], ['helps users', 'ayuda a los usuarios'],
  ['enables to', 'permite'], ['enables users', 'permite a los usuarios'],
  ['provides the ability', 'proporciona la capacidad'],
  ['provides', 'proporciona'], ['provides a', 'proporciona un'],
  ['offers a', 'ofrece un'], ['offers', 'ofrece'],
  ['and ', 'y '], ['and the', 'y el'], ['and their', 'y sus'],
  ['for ', 'para '], ['for a', 'para un'], ['for the', 'para el'],
  ['in ', 'en '], ['in a', 'en un'], ['in the', 'en el'],
  ['with ', 'con '], ['with a', 'con un'], ['with the', 'con el'],
  ['to ', 'a '], ['to a', 'a un'], ['to the', 'al'],
  ['of ', 'de '], ['of a', 'de un'], ['of the', 'del'],
  ['by ', 'por '], ['by a', 'por un'], ['by the', 'por el'],
  ['from ', 'desde '], ['through ', 'a través de '],
  ['that ', 'que '], ['this ', 'este '], ['these ', 'estos '],
  ['which ', 'que '], ['where ', 'donde '], ['when ', 'cuando '],
  ['not ', 'no '], ['no ', 'sin '],
  ['or ', 'o '],
  ['as ', 'como '],
  ['is ', 'es '], ['are ', 'son '], ['was ', 'era '], ['were ', 'eran '],
  ['has ', 'tiene '], ['have ', 'tienen '], ['had ', 'tenía '],
  ['will ', ' '], ['would ', ' '], ['could ', 'podría '], ['should ', 'debería '],
  ['can ', 'puede '], ['may ', 'puede '], ['might ', 'podría '],
  ['need ', 'necesita '], ['needs ', 'necesita '], ['required', 'requerido'],
  ['used', 'utilizado'], ['using', 'utilizando'], ['use', 'utilizar'],
  ['based', 'basado'], ['driven', 'impulsado'],
  ['than', 'que'], ['then', 'entonces'],
  ['very', 'muy'], ['more', 'más'], ['most', 'más'],
  ['only', 'solo'], ['just', 'solo'], ['also', 'también'],
  ['such', 'tal'], ['some', 'algunos'], ['many', 'muchos'], ['much', 'mucho'],
  ['other', 'otro'], ['another', 'otro'], ['others', 'otros'],
  ['all ', 'todo '], ['each ', 'cada '], ['every ', 'cada '],
  ['both', 'ambos'], ['either', 'cualquiera'],
  ['any', 'cualquier'], ['many', 'muchos'], ['few', 'pocos'],
  ['various', 'varios'], ['different', 'diferentes'], ['same', 'mismo'],
  ['own', 'propio'], ['new', 'nuevo'], ['old', 'antiguo'],
  ['high', 'alto'], ['low', 'bajo'], ['big', 'grande'], ['small', 'pequeño'],
  ['large', 'grande'], ['long', 'largo'], ['short', 'corto'],
  ['good', 'bueno'], ['better', 'mejor'], ['best', 'mejor'],
  ['bad', 'malo'], ['worse', 'peor'], ['worst', 'peor'],
  ['easy', 'fácil'], ['hard', 'difícil'], ['simple', 'simple'],
  ['fast', 'rápido'], ['slow', 'lento'], ['quick', 'rápido'],
  ['real', 'real'], ['true', 'verdadero'], ['false', 'falso'],
  ['full', 'completo'], ['empty', 'vacío'], ['clear', 'claro'],
  ['known', 'conocido'], ['unknown', 'desconocido'],
  ['certain', 'cierto'], ['specific', 'específico'],
  ['particular', 'particular'], ['general', 'general'],
  ['wide', 'amplio'], ['narrow', 'estrecho'],
  ['able', 'capaz'], ['unable', 'incapaz'],
  ['about', 'acerca de'], ['around', 'alrededor de'],
  ['between', 'entre'], ['among', 'entre'],
  ['after', 'después'], ['before', 'antes'], ['during', 'durante'],
  ['since', 'desde'], ['until', 'hasta'],
  ['because', 'porque'], ['therefore', 'por lo tanto'],
  ['however', 'sin embargo'], ['although', 'aunque'],
  ['instead', 'en lugar'], ['rather', 'más bien'],
  ['especially', 'especialmente'], ['particularly', 'particularmente'],
  ['mainly', 'principalmente'], ['mostly', 'mayormente'],
  ['however', 'sin embargo'], ['whatever', 'lo que sea'],
  ['while', 'mientras'], ['once', 'una vez'], ['ever', 'alguna vez'],
  ['never', 'nunca'], ['always', 'siempre'], ['often', 'a menudo'],
  ['sometimes', 'a veces'], ['usually', 'generalmente'],
  ['actually', 'realmente'], ['really', 'realmente'], ['truly', 'verdaderamente'],
  ['maybe', 'quizás'], ['perhaps', 'quizás'], ['probably', 'probablemente'],
  ['certainly', 'ciertamente'], ['definitely', 'definitivamente'],
  ['already', 'ya'], ['still', 'todavía'], ['yet', 'todavía'],
  ['here', 'aquí'], ['there', 'allí'], ['where', 'donde'],
  ['how', 'cómo'], ['what', 'qué'], ['who', 'quién'], ['why', 'por qué'],
  ['this is', 'esto es'], ['that is', 'eso es'], ['it is', 'es'],
  ['there is', 'hay'], ['there are', 'hay'],
  ['not only', 'no solo'], ['but also', 'sino también'],
  ['either or', 'o bien o'], ['neither nor', 'ni ni'],
  ['instead of', 'en lugar de'], ['in addition to', 'además de'],
  ['according to', 'según'], ['due to', 'debido a'], ['thanks to', 'gracias a'],
  ['in order to', 'para'], ['so that', 'para que'],
  ['even if', 'incluso si'], ['even though', 'incluso aunque'],
  ['as well as', 'así como'], ['along with', 'junto con'],
  ['rather than', 'en lugar de'], ['more than', 'más que'],
  ['less than', 'menos que'], ['at least', 'al menos'],
  ['no longer', 'ya no'], ['any more', 'ya no'],
  ['each other', 'entre sí'], ['one another', 'entre sí'],
  ['first', 'primero'], ['second', 'segundo'], ['third', 'tercero'],
  ['next', 'siguiente'], ['last', 'último'], ['final', 'final'],
  ['previous', 'anterior'], ['early', 'temprano'], ['late', 'tarde'],
  ['now', 'ahora'], ['then', 'entonces'], ['later', 'más tarde'],
  ['soon', 'pronto'], ['immediately', 'inmediatamente'],
  ['recently', 'recentemente'], ['currently', 'actualmente'],
  ['originally', 'originalmente'], ['previously', 'previamente'],
  ['essentially', 'esencialmente'], ['basically', 'básicamente'],
  ['particularly', 'particularmente'], ['especially', 'especialmente'],
  ['generally', 'generalmente'], ['typically', 'típicamente'],
  ['usually', 'usualmente'], ['often', 'frecuentemente'],
  ['sometimes', 'a veces'], ['occasionally', 'ocasionalmente'],
  ['rarely', 'raramente'], ['seldom', 'rara vez'], ['never', 'nunca'],
  ['always', 'siempre'], ['constantly', 'constantemente'],
  ['continuously', 'continuamente'], ['repeatedly', 'repetidamente'],
  ['gradually', 'gradualmente'], ['suddenly', 'de repente'],
  ['slowly', 'lentamente'], ['quickly', 'rápidamente'],
  ['easily', 'fácilmente'], ['directly', 'directamente'],
  ['indirectly', 'indirectamente'], ['separately', 'separadamente'],
  ['together', 'juntos'], ['apart', 'aparte'],
  ['elsewhere', 'en otra parte'], ['somewhere', 'en algún lugar'],
  ['anywhere', 'en cualquier lugar'], ['nowhere', 'en ninguna parte'],
  ['everywhere', 'en todas partes'], ['here and there', 'aquí y allá'],
];

function postProcess(text) {
  if (!text || typeof text !== 'string') return text;
  
  let result = text;
  
  // Apply word replacements (only within phrases, not standalone)
  // Skip if already Spanish
  if (/[áéíóúñü]/i.test(result)) return result;
  
  for (const [eng, esp] of WORD_REPLACEMENTS) {
    const regex = new RegExp('\\b' + eng + '\\b', 'gi');
    result = result.replace(regex, esp);
  }
  
  return result;
}

function fullTranslateItem(item) {
  if (typeof item !== 'string') return item;
  
  // First apply phrase translations
  let result = translateText(item);
  
  // If result has no Spanish accents, try post-processing
  if (!/[áéíóúñü]/i.test(result)) {
    result = postProcess(result);
  }
  
  return result;
}

function fullTranslateArray(items) {
  if (!Array.isArray(items)) return items;
  return items.map(item => fullTranslateItem(item));
}

async function main() {
  console.log('=== Fixing partially translated tools ===\n');
  
  // Find tools with hybrid English/Spanish in pros_es or cons_es
  const { data } = await supabase
    .from('tools')
    .select('id,name,pros,cons,best_for,use_cases,pros_es,cons_es,best_for_es,use_cases_es')
    .limit(500);
  
  let toFix = [];
  
  for (const tool of data) {
    // Check if pros_es has English without Spanish accents (hybrid or pure English)
    const hasEnglishPros = Array.isArray(tool.pros_es) && tool.pros_es.some(p => 
      typeof p === 'string' && /^[A-Z][a-z]/.test(p) && /[.?]$/.test(p) && !/[áéíóúñü]/i.test(p)
    );
    
    const hasSpanishPros = Array.isArray(tool.pros_es) && tool.pros_es.some(p => /[áéíóúñü]/i.test(p));
    
    const hasEnglishCons = Array.isArray(tool.cons_es) && tool.cons_es.some(p => 
      typeof p === 'string' && /^[A-Z][a-z]/.test(p) && /[.?]$/.test(p) && !/[áéíóúñü]/i.test(p)
    );
    
    if (hasEnglishPros || hasEnglishCons) {
      toFix.push(tool);
    }
  }
  
  console.log(`Found ${toFix.length} tools with English content needing fix`);
  
  let updated = 0;
  
  for (const tool of toFix) {
    const updates = {};
    
    // Re-translate from English pros/cons to proper Spanish
    if (Array.isArray(tool.pros) && tool.pros.length > 0) {
      updates.pros_es = fullTranslateArray(tool.pros);
    }
    
    if (Array.isArray(tool.cons) && tool.cons.length > 0) {
      updates.cons_es = fullTranslateArray(tool.cons);
    }
    
    if (tool.best_for && typeof tool.best_for === 'string') {
      updates.best_for_es = fullTranslateItem(tool.best_for);
    }
    
    if (Array.isArray(tool.use_cases) && tool.use_cases.length > 0) {
      updates.use_cases_es = fullTranslateArray(tool.use_cases);
    }
    
    if (Object.keys(updates).length > 0) {
      await supabase.from('tools').update(updates).eq('id', tool.id);
      updated++;
      console.log(`  Fixed: ${tool.name}`);
    }
  }
  
  console.log(`\n=== Done: ${updated} tools updated ===`);
}

main().catch(console.error);
#!/usr/bin/env node
'use strict';

/**
 * Enhanced translation with proper Spanish content translation
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Phrase translations (before colon)
const PHRASES = {
  'Time Efficiency': 'Eficiencia de Tiempo',
  'Efficiency': 'Eficiencia',
  'User-Friendly Interface': 'Interfaz Amigable',
  'User-Friendly': 'Fácil de Usar',
  'Easy to Use': 'Fácil de Usar',
  'Scalability': 'Escalabilidad',
  'Customizable': 'Personalizable',
  'Secure': 'Seguro',
  'Reliable': 'Fiable',
  'Innovative': 'Innovador',
  'Versatile': 'Versátil',
  'All-in-One': 'Todo en Uno',
  'All-In-One': 'Todo en Uno',
  'All‑In‑One': 'Todo en Uno',
  'Cloud-based': 'Basado en la Nube',
  'API Access': 'Acceso API',
  'Multiple Languages': 'Múltiples Idiomas',
  'Fast': 'Rápido',
  'Accurate': 'Preciso',
  'Automatic': 'Automático',
  'Smart': 'Inteligente',
  'Seamless': 'Sin Interrupciones',
  'Flexible': 'Flexible',
  'Cost-effective': 'Rentable',
  'Cost-Effective': 'Rentable',
  'Intuitive Design': 'Diseño Intuitivo',
  'Enhanced Productivity': 'Productividad Mejorada',
  '24/7 Availability': 'Disponibilidad 24/7',
  'Always-On Availability': 'Disponibilidad Permanente',
  'Real-Time': 'Tiempo Real',
  'Real-time': 'Tiempo Real',
  'Automated Workflows': 'Flujos de Trabajo Automatizados',
  'Automated Portfolio Management': 'Gestión Automatizada de Portafolio',
  'Enhanced Risk Mitigation': 'Mitigación de Riesgo Mejorada',
  'Customizable Investment Profiles': 'Perfiles de Inversión Personalizables',
  'Real-Time Market Responsiveness': 'Capacidad de Respuesta en Tiempo Real',
  'Initial Learning Curve': 'Curva de Aprendizaje Inicial',
  'Learning Curve': 'Curva de Aprendizaje',
  'Limited Free Features': 'Funciones Gratuitas Limitadas',
  'Dependency on Internet': 'Dependencia de Internet',
  'Internet Dependency': 'Dependencia de Internet',
  'Limited Asset Classes': 'Clases de Activos Limitadas',
  'Free Access': 'Acceso Gratuito',
  'Versatility': 'Versatilidad',
  'No Installation Required': 'No Requiere Instalación',
  'Enhanced Security': 'Seguridad Mejorada',
  'Enhanced Communication': 'Comunicación Mejorada',
  'Privacy Protection': 'Protección de la Privacidad',
  'Knowledge-Trained Responses': 'Respuestas Capacitadas con Conocimiento',
  'Workflow Integration': 'Integración de Flujo de Trabajo',
  'Credit-Based Usage': 'Uso Basado en Créditos',
  'Niche Focus': 'Enfoque de Nicho',
  'Ease of Installation': 'Facilidad de Instalación',
  'Cost-Effective': 'Rentable',
  'Speed': 'Velocidad',
  'Personalized': 'Personalizado',
  'Tailored Experiences': 'Experiencias Personalizadas',
  'Data Security': 'Seguridad de Datos',
  'Limited Language Support': 'Soporte de Idiomas Limitado',
  'Customization Constraints': 'Restricciones de Personalización',
  'Saves Time': 'Ahorra Tiempo',
  'Diverse Selection': 'Selección Diversa',
  'Stress Reduction': 'Reducción del Estrés',
  'Convenient Access': 'Acceso Conveniente',
  'Enhanced Analytics': 'Análisis Mejorados',
  'Responsive Customer Support': 'Soporte al Cliente Responsivo',
  'Pricing Flexibility': 'Flexibilidad de Precios',
  'Integration Limitations': 'Limitaciones de Integración',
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
  'Rapid Application Development': 'Desarrollo Rápido de Aplicaciones',
  'Accessibility': 'Accesibilidad',
  'Customization and Flexibility': 'Personalización y Flexibilidad',
  'Integration Limits': 'Límites de Integración',
  'Seamless Integration': 'Integración Sin Problemas',
  'Browser Limitation': 'Limitación del Navegador',
  'Query Limit': 'Límite de Consultas',
  '24/7 Accessibility': 'Accesibilidad 24/7',
  'Customized Learning Experience': 'Experiencia de Aprendizaje Personalizada',
  'Comprehensive Grammar Review': 'Revisión Gramatical Integral',
  'Community Support': 'Soporte de la Comunidad',
  'Over-reliance on AI': 'Dependencia Excesiva de la IA',
  'Adaptation Time': 'Tiempo de Adaptación',
  'Huge time saver': 'Gran Ahorro de Tiempo',
  'AI-agent ready': 'Listo para Agentes de IA',
  'Inbox and DM automations': 'Automatizaciones de Bandeja de Entrada y MD',
  'AI-credit model': 'Modelo de Créditos de IA',
  'Platform scope': 'Alcance de la Plataforma',
  'Younger ecosystem': 'Ecosistema Más Reciente',
  'Enhanced AI Performance': 'Rendimiento de IA Mejorado',
  'Language Limitations': 'Limitaciones de Idiomas',
  'Dependency on Internet Connection': 'Dependencia de la Conexión a Internet',
  'All-in-One Platform': 'Plataforma Todo en Uno',
  'Customizable Branding Options': 'Opciones de Personalización de Marca',
  'Expert Support': 'Soporte Experto',
  'Overwhelming Options': 'Opciones Abundantes',
  'Cost Implications': 'Implicaciones de Costes',
  'Limited Physical Presence': 'Presencia Física Limitada',
  'SEO Optimization': 'Optimización SEO',
  'Brand Voice Consistency': 'Consistencia de Voz de Marca',
  'Dependency on AI': 'Dependencia de la IA',
  'Cost Consideration': 'Consideración de Costes',
  'Initial Setup Required': 'Configuración Inicial Requerida',
  'Limited Offline Capabilities': 'Capacidades Sin Conexión Limitadas',
  'Creative Inspiration': 'Inspiración Creativa',
  'Novelty': 'Novedad',
  'Output Variation': 'Variación de Salida',
  'Internet Dependency': 'Dependencia de Internet',
  'User-Friendly': 'Fácil de Usar',
  'Free Access': 'Acceso Gratuito',
  'Engagement Booster': 'Impulsor de Compromiso',
  'Versatile Application': 'Aplicación Versátil',
  'Platform Limitation': 'Limitación de Plataforma',
  'Image Quality': 'Calidad de Imagen',
  'Enhanced Search Efficiency': 'Eficiencia de Búsqueda Mejorada',
  'User-Centric Design': 'Diseño Centrado en el Usuario',
  'AI-Driven Insights': 'Perspectivas Impulsadas por IA',
  'JavaScript Dependency': 'Dependencia de JavaScript',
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
  'Dependency on Internet': 'Dependencia de Internet',
  'Limited Creative Control': 'Control Creativo Limitado',
  'Voice Over Limitations': 'Limitaciones de Voz en Off',
  'Increased Sales Potential': 'Potencial de Ventas Aumentado',
  'Cost Savings': 'Ahorro de Costes',
  'Improved SEO': 'SEO Mejorado',
  'Limited to WiziShop': 'Limitado a WiziShop',
  'Feature Limitations': 'Limitaciones de Funciones',
  'Dependence on Photo Quality': 'Dependencia de la Calidad de la Foto',
  'Efficiency in Content Creation': 'Eficiencia en la Creación de Contenido',
  'Productivity Gains': 'Mejoras en la Productividad',
  'Enhanced Visual Sales Tools': 'Herramientas de Ventas Visuales Mejoradas',
  'Time-Saving': 'Ahorro de Tiempo',
  'High Customizability': 'Alta Personalización',
  'Enhanced Code Quality': 'Calidad de Código Mejorada',
  'Comprehensive Security': 'Seguridad Integral',
  'Pre-Built Workflows': 'Flujos de Trabajo Preconstruidos',
  'Strategy Optimization': 'Optimización de Estrategia',
  'Risk Management': 'Gestión de Riesgos',
  'Speed and Efficiency': 'Velocidad y Eficiencia',
  'Speed of Service': 'Velocidad del Servicio',
  'Enhanced Accuracy': 'Precisión Mejorada',
  'Cost Efficiency': 'Eficiencia de Costes',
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
  'Mobile Friendly': 'Compatible con Móviles',
  'Booking Flow Fragmentation': 'Fragmentación del Flujo de Reserva',
  'Web-first Experience': 'Experiencia Primero Web',
  'AI Limitations': 'Limitaciones de la IA',
  'Complex Initial Setup': 'Configuración Inicial Compleja',
  'Advanced Technical Requirement': 'Requisito Técnico Avanzado',
  'Complexity in Integration': 'Complejidad en la Integración',
  'End‑to‑end workflow': 'Flujo de trabajo de extremo a extremo',
  'Beginner friendly': 'Amigable para Principiantes',
  'Production‑oriented outputs': 'Resultados Orientados a Producción',
  'Ownership and portability': 'Propiedad y Portabilidad',
  'Credit system learning curve': 'Curva de Aprendizaje del Sistema de Créditos',
  'AI output still needs review': 'La Salida de IA Aún Necesita Revisión',
  'Ecosystem still maturing': 'Ecosistema Aún en Maduración',
};

// Sort by length descending
const SORTED_PHRASES = Object.entries(PHRASES).sort((a, b) => b[0].length - a[0].length);

// Word-level translations for content (after colon)
const CONTENT_WORDS = {
  // Common English words -> Spanish
  'the': 'el', 'The': 'El', 'a': 'un', 'an': 'un',
  'and': 'y', 'or': 'o', 'but': 'pero', 'not': 'no', 'so': 'así que',
  'in': 'en', 'on': 'en', 'at': 'en', 'by': 'por', 'for': 'para',
  'with': 'con', 'without': 'sin', 'from': 'desde', 'to': 'a',
  'of': 'de', 'as': 'como', 'is': 'es', 'are': 'son', 'was': 'era',
  'were': 'eran', 'will': ' ', 'would': ' ', 'could': 'podría',
  'should': 'debería', 'can': 'puede', 'may': 'puede', 'might': 'podría',
  'this': 'este', 'that': 'eso', 'these': 'estos', 'those': 'esos',
  'it': 'lo', 'its': 'su', 'their': 'sus', 'they': 'ellos',
  'we': 'nosotros', 'you': 'usted', 'your': 'su', 'our': 'nuestro',
  'be': 'ser', 'have': 'tener', 'has': 'tiene', 'had': 'tenía',
  'do': 'hacer', 'does': 'hace', 'did': 'hizo', 'done': 'hecho',
  'use': 'usar', 'using': 'usando', 'used': 'usado', 'users': 'usuarios',
  'user': 'usuario', 'make': 'hacer', 'making': 'haciendo',
  'get': 'obtener', 'getting': 'obteniendo', 'got': 'obtuvo',
  'take': 'tomar', 'taking': 'tomando', 'took': 'tomó',
  'see': 'ver', 'seeing': 'viendo', 'saw': 'vio', 'seen': 'visto',
  'know': 'saber', 'knowing': 'sabiendo', 'knew': 'supo',
  'think': 'pensar', 'thinking': 'pensando', 'thought': 'pensó',
  'want': 'querer', 'wanting': 'queriendo', 'wanted': 'quería',
  'need': 'necesitar', 'needing': 'necesitando', 'needed': 'necesitaba',
  'feel': 'sentir', 'feeling': 'sintiendo', 'felt': 'sintió',
  'become': 'convertirse', 'becoming': 'convirtiéndose',
  'leave': 'salir', 'leaving': 'saliendo', 'left': 'salió',
  'call': 'llamar', 'calling': 'llamando', 'called': 'llamó',
  'keep': 'mantener', 'keeping': 'manteniendo', 'kept': 'mantuvo',
  'let': 'dejar', 'letting': 'dejando', 'let': 'dejó',
  'begin': 'comenzar', 'beginning': 'comenzando', 'began': 'comenzó',
  'seem': 'parecer', 'seeming': 'pareciendo', 'seemed': 'pareció',
  'help': 'ayudar', 'helping': 'ayudando', 'helped': 'ayudó',
  'show': 'mostrar', 'showing': 'mostrando', 'showed': 'mostró',
  'hear': 'oir', 'hearing': 'oyendo', 'heard': 'oyó',
  'play': 'jugar', 'playing': 'jugando', 'played': 'jugó',
  'run': 'ejecutar', 'running': 'ejecutando', 'ran': 'ejecutó',
  'move': 'mover', 'moving': 'moviendo', 'moved': 'movió',
  'live': 'vivir', 'living': 'viviendo', 'lived': 'vivió',
  'believe': 'creer', 'believing': 'creyendo', 'believed': 'creyó',
  'hold': 'mantener', 'holding': 'manteniendo', 'held': 'mantuvo',
  'bring': 'traer', 'bringing': 'trayendo', 'brought': 'trajo',
  'happen': 'suceder', 'happening': 'sucediendo', 'happened': 'sucedió',
  'write': 'escribir', 'writing': 'escribiendo', 'wrote': 'escribió',
  'provide': 'proporcionar', 'providing': 'proporcionando',
  'sit': 'sentarse', 'sitting': 'sentándose', 'sat': 'se sentó',
  'stand': 'levantarse', 'standing': 'levantándose', 'stood': 'se levantó',
  'lose': 'perder', 'losing': 'perdiendo', 'lost': 'perdió',
  'pay': 'pagar', 'paying': 'pagando', 'paid': 'pagó',
  'meet': 'conocer', 'meeting': 'conociendo', 'met': 'conoció',
  'include': 'incluir', 'including': 'incluyendo', 'included': 'incluyó',
  'continue': 'continuar', 'continuing': 'continuando',
  'set': 'establecer', 'setting': 'estableciendo', 'set': 'estableció',
  'learn': 'aprender', 'learning': 'aprendiendo', 'learned': 'aprendió',
  'change': 'cambiar', 'changing': 'cambiando', 'changed': 'cambió',
  'lead': 'liderar', 'leading': 'liderando', 'led': 'lideró',
  'understand': 'entender', 'understanding': 'entendiendo',
  'watch': 'ver', 'watching': 'viendo', 'watched': 'vio',
  'follow': 'seguir', 'following': 'siguiendo', 'followed': 'siguió',
  'stop': 'parar', 'stopping': 'parando', 'stopped': 'paró',
  'create': 'crear', 'creating': 'creando', 'created': 'creó',
  'speak': 'hablar', 'speaking': 'hablando', 'spoke': 'habló',
  'read': 'leer', 'reading': 'leyendo', 'read': 'leyó',
  'spend': 'gastar', 'spending': 'gastando', 'spent': 'gastó',
  'grow': 'crecer', 'growing': 'creciendo', 'grew': 'creció',
  'open': 'abrir', 'opening': 'abriendo', 'opened': 'abrió',
  'walk': 'caminar', 'walking': 'caminando', 'walked': 'caminó',
  'win': 'ganar', 'winning': 'ganando', 'won': 'ganó',
  'offer': 'ofrecer', 'offering': 'ofreciendo', 'offered': 'ofreció',
  'remember': 'recordar', 'remembering': 'recordando',
  'consider': 'considerar', 'considering': 'considerando',
  'appear': 'aparecer', 'appearing': 'apareciendo',
  'buy': 'comprar', 'buying': 'comprando', 'bought': 'compró',
  'wait': 'esperar', 'waiting': 'esperando', 'waited': 'esperó',
  'serve': 'servir', 'serving': 'serviendo', 'served': 'servyó',
  'die': 'morir', 'dying': 'muriendo', 'died': 'murió',
  'send': 'enviar', 'sending': 'enviando', 'sent': 'envió',
  'expect': 'esperar', 'expecting': 'esperando', 'expected': 'esperó',
  'build': 'construir', 'building': 'construyendo', 'built': 'construyó',
  'stay': 'quedarse', 'staying': 'quedándose', 'stayed': 'se quedó',
  'fall': 'caer', 'falling': 'cayendo', 'fell': 'cayó',
  'cut': 'cortar', 'cutting': 'cortando', 'cut': 'cortó',
  'reach': 'alcanzar', 'reaching': 'alcanzando', 'reached': 'alcanzó',
  'kill': 'matar', 'killing': 'matando', 'killed': 'mató',
  'remain': 'permanecer', 'remaining': 'permaneciendo',
  'suggest': 'sugerir', 'suggesting': 'sugiriendo',
  'raise': 'elevar', 'raising': 'elevando', 'raised': 'elevó',
  'pass': 'pasar', 'passing': 'pasando', 'passed': 'pasó',
  'sell': 'vender', 'selling': 'vendiendo', 'sold': 'vendió',
  'require': 'requerir', 'requiring': 'requiriendo', 'required': 'requerido',
  'report': 'informar', 'reporting': 'informando', 'reported': 'informó',
  'decide': 'decidir', 'deciding': 'decidiendo', 'decided': 'decidió',
  'pull': 'tirar', 'pulling': 'tirando', 'pulled': 'tiró',
  // Common verbs
  'allows': 'permite', 'allow': 'permitir', 'enables': 'permite',
  'helps': 'ayuda', 'help': 'ayudar', 'provides': 'proporciona',
  'offers': 'ofrece', 'gives': 'da', 'makes': 'hace',
  'lets': 'deja', 'enables to': 'permite',
  // Common nouns
  'time': 'tiempo', 'people': 'personas', 'way': 'manera',
  'day': 'día', 'week': 'semana', 'month': 'mes', 'year': 'año',
  'work': 'trabajo', 'thing': 'cosa', 'right': 'derecho',
  'world': 'mundo', 'life': 'vida', 'hand': 'mano',
  'part': 'parte', 'place': 'lugar', 'case': 'caso',
  'point': 'punto', 'company': 'empresa', 'system': 'sistema',
  'program': 'programa', 'question': 'pregunta', 'work': 'trabajo',
  'number': 'número', 'night': 'noche', 'area': 'área',
  'name': 'nombre', 'really': 'realmente', 'important': 'importante',
  'order': 'orden', 'food': 'comida', 'level': 'nivel',
  'office': 'oficina', 'body': 'cuerpo', 'information': 'información',
  'something': 'algo', 'everything': 'todo', 'nothing': 'nada',
  'anything': 'cualquier cosa', 'someone': 'alguien',
  'everyone': 'todos', 'anyone': 'cualquiera',
  // Adjectives
  'new': 'nuevo', 'good': 'bueno', 'high': 'alto', 'small': 'pequeño',
  'large': 'grande', 'long': 'largo', 'little': 'pequeño',
  'old': 'antiguo', 'great': 'gran', 'little': 'poco',
  'next': 'siguiente', 'early': 'temprano', 'young': 'joven',
  'important': 'importante', 'few': 'pocos', 'public': 'público',
  'bad': 'malo', 'same': 'mismo', 'able': 'capaz',
  // Adverbs
  'also': 'también', 'well': 'bien', 'only': 'solo',
  'very': 'muy', 'still': 'todavía', 'already': 'ya',
  'even': 'incluso', 'most': 'más', 'just': 'solo',
  'then': 'entonces', 'back': 'atrás', 'here': 'aquí',
  'there': 'allí', 'where': 'donde', 'why': 'por qué',
  'how': 'cómo', 'what': 'qué', 'who': 'quién',
  'which': 'que', 'when': 'cuando', 'because': 'porque',
  'although': 'aunque', 'however': 'sin embargo',
  // Prepositions
  'through': 'a través de', 'within': 'dentro de',
  'against': 'contra', 'during': 'durante', 'before': 'antes',
  'after': 'después', 'between': 'entre', 'under': 'bajo',
  'again': 'de nuevo', 'further': 'más lejos', 'once': 'una vez',
  // Numbers
  'one': 'uno', 'two': 'dos', 'three': 'tres', 'four': 'cuatro',
  'five': 'cinco', 'six': 'seis', 'seven': 'siete', 'eight': 'ocho',
  'nine': 'nueve', 'ten': 'diez', 'first': 'primero',
  'second': 'segundo', 'third': 'tercero', 'both': 'ambos',
  'many': 'muchos', 'much': 'mucho', 'more': 'más', 'less': 'menos',
  // Business/tech terms
  'platform': 'plataforma', 'tool': 'herramienta', 'feature': 'función',
  'service': 'servicio', 'product': 'producto', 'content': 'contenido',
  'data': 'datos', 'process': 'proceso', 'option': 'opción',
  'type': 'tipo', 'kind': 'tipo', 'form': 'formulario',
  'based': 'basado', 'driven': 'impulsado', 'focused': 'enfocado',
  'oriented': 'orientado', 'centered': 'centrado',
  // More content words
  'able to': 'capacidad de', 'can be': 'puede ser',
  'may be': 'puede ser', 'might be': 'podría ser',
  'needs to': 'necesita', 'have to': 'tienen que',
  'want to': 'quiere', 'going to': 'va a',
  'trying to': 'tratando de', 'need to': 'necesita',
  'helps to': 'ayuda a', 'allows to': 'permite',
  'enable to': 'permitir', 'allows users': 'permite a los usuarios',
  'helps users': 'ayuda a los usuarios', 'enables users': 'permite a los usuarios',
  'users can': 'los usuarios pueden', 'you can': 'puede',
  'it can': 'puede', 'this can': 'esto puede',
  'allows you': 'le permite', 'helps you': 'le ayuda',
  'makes it': 'lo hace', 'lets you': 'le permite',
  'provides you': 'le proporciona', 'gives you': 'le da',
  'across': 'a través de', 'among': 'entre',
  'available': 'disponible', 'different': 'diferente',
  'various': 'varios', 'specific': 'específico',
  'certain': 'cierto', 'particular': 'particular',
  'general': 'general', 'various': 'varios',
  'multiple': 'múltiple', 'wide': 'amplio',
  // Common phrases
  'in order to': 'para', 'in addition to': 'además de',
  'due to': 'debido a', 'thanks to': 'gracias a',
  'according to': 'según', 'instead of': 'en lugar de',
  'such as': 'tal como', 'along with': 'junto con',
  'rather than': 'en lugar de', 'as well as': 'así como',
  // Time expressions
  'hours': 'horas', 'minutes': 'minutos', 'seconds': 'segundos',
  'days': 'días', 'weeks': 'semanas', 'months': 'meses',
  // More business terms
  'team': 'equipo', 'teams': 'equipos', 'management': 'gestión',
  'customer': 'cliente', 'customers': 'clientes', 'client': 'cliente',
  'business': 'negocio', 'market': 'mercado', 'industry': 'industria',
  'results': 'resultados', 'performance': 'rendimiento',
  'experience': 'experiencia', 'opportunity': 'oportunidad',
  'challenge': 'desafío', 'solution': 'solución',
  'feature': 'función', 'benefit': 'beneficio', 'advantage': 'ventaja',
  'disadvantage': 'desventaja', 'limitation': 'limitación',
  'advantage': 'ventaja', 'drawback': 'inconveniente',
  // Tech terms
  'website': 'sitio web', 'web': 'web', 'online': 'en línea',
  'app': 'aplicación', 'application': 'aplicación', 'software': 'software',
  'version': 'versión', 'updates': 'actualizaciones', 'update': 'actualización',
  'integration': 'integración', 'api': 'API', 'apis': 'APIs',
  // Quality terms
  'quality': 'calidad', 'high quality': 'alta calidad',
  'low quality': 'baja calidad', 'improved': 'mejorado',
  'better': 'mejor', 'best': 'mejor', 'worse': 'peor',
  // Common content words that leak through
  'learning': 'aprendizaje', 'management': 'gestión',
  'development': 'desarrollo', 'design': 'diseño',
  'analysis': 'análisis', 'generation': 'generación',
  'creation': 'creación', 'automation': 'automatización',
  'customization': 'personalización', 'optimization': 'optimización',
  'personalization': 'personalización', 'organization': 'organización',
  'collaboration': 'colaboración', 'communication': 'comunicación',
  // More verbs and phrases
  'starting': 'comenzando', 'starting at': 'comenzando en',
  'starting from': 'desde', 'ending': 'terminando',
  'including': 'incluyendo', 'excluding': 'excluyendo',
  'depending on': 'dependiendo de', 'based on': 'basado en',
  'focused on': 'enfocado en', 'centered on': 'centrado en',
  'aimed at': 'dirigido a', 'oriented towards': 'orientado hacia',
  // More business content
  'monthly': 'mensual', 'yearly': 'anual', 'weekly': 'semanal',
  'daily': 'diario', 'annually': 'anualmente',
  'subscription': 'suscripción', 'plan': 'plan',
  'pricing': 'precios', 'free': 'gratis', 'paid': 'de pago',
  'premium': 'premium', 'basic': 'básico', 'pro': 'profesional',
  'enterprise': 'empresarial', 'team': 'equipo',
  'individual': 'individual', 'personal': 'personal',
  'business': 'empresarial', 'commercial': 'comercial',
  // Common phrases that leak
  'not only': 'no solo', 'but also': 'sino también',
  'either or': 'o bien o', 'neither nor': 'ni ni',
  'whether or': 'si o', 'if then': 'si entonces',
  // More content
  'support': 'soporte', 'customer support': 'soporte al cliente',
  'technical support': 'soporte técnico', 'assistance': 'asistencia',
  'help': 'ayuda', 'aid': 'ayuda', 'guidance': 'guía',
  'resources': 'recursos', 'materials': 'materiales',
  'tools': 'herramientas', 'features': 'funciones',
  'capabilities': 'capacidades', 'functionalities': 'funcionalidades',
  // Even more words
  'simple': 'simple', 'complex': 'complejo', 'basic': 'básico',
  'advanced': 'avanzado', 'easy': 'fácil', 'difficult': 'difícil',
  'quick': 'rápido', 'fast': 'rápido', 'slow': 'lento',
  'efficient': 'eficiente', 'inefficient': 'ineficiente',
  'effective': 'efectivo', 'ineffective': 'inefectivo',
  // More nouns
  'access': 'acceso', 'entry': 'entrada', 'exit': 'salida',
  'input': 'entrada', 'output': 'salida', 'entry': 'entrada',
  'view': 'vista', 'viewing': 'visualización', 'edition': 'edición',
  'editing': 'edición', 'creation': 'creación', 'generation': 'generación',
  'production': 'producción', 'operation': 'operación', 'usage': 'uso',
  'utilization': 'utilización', 'employment': 'empleo',
};

// Sort by length descending to match longer phrases first
const SORTED_WORDS = Object.entries(CONTENT_WORDS).sort((a, b) => b[0].length - a[0].length);

function translatePhrase(text) {
  if (!text || typeof text !== 'string') return text;
  
  let result = text;
  
  // First, translate the phrase before the colon
  for (const [eng, esp] of SORTED_PHRASES) {
    const regex = new RegExp('(^|:|\\s)' + eng.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    result = result.replace(regex, (match, prefix) => {
      return prefix + esp;
    });
  }
  
  return result;
}

function translateContent(content) {
  if (!content || typeof content !== 'string') return content;
  
  let result = content;
  
  // Apply word replacements, but be careful with context
  // Skip words that are part of Spanish already
  for (const [eng, esp] of SORTED_WORDS) {
    // Only replace if it's a standalone word
    const regex = new RegExp('\\b' + eng.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
    result = result.replace(regex, esp);
  }
  
  return result;
}

function fullTranslateItem(item) {
  if (typeof item !== 'string') return item;
  
  // Split by colon
  const colonIndex = item.indexOf(':');
  
  if (colonIndex > 0) {
    const phrase = item.substring(0, colonIndex).trim();
    const content = item.substring(colonIndex + 1).trim();
    
    // Translate phrase
    const translatedPhrase = translatePhrase(phrase);
    
    // Translate content
    const translatedContent = translateContent(content);
    
    return translatedPhrase + ': ' + translatedContent;
  }
  
  // No colon, just translate as a whole
  return translatePhrase(item);
}

function translateArray(items) {
  if (!Array.isArray(items)) return items;
  return items.map(item => fullTranslateItem(item));
}

async function main() {
  console.log('=== Enhanced translation batch ===\n');
  
  // Find tools with English content in pros_es or cons_es
  const { data } = await supabase
    .from('tools')
    .select('id,name,pros,cons,best_for,use_cases,pros_es,cons_es,best_for_es,use_cases_es')
    .limit(500);
  
  let toFix = [];
  
  for (const tool of data) {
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
  
  console.log(`Found ${toFix.length} tools needing translation`);
  
  let updated = 0;
  
  for (const tool of toFix) {
    const updates = {};
    
    if (Array.isArray(tool.pros) && tool.pros.length > 0) {
      updates.pros_es = translateArray(tool.pros);
    }
    
    if (Array.isArray(tool.cons) && tool.cons.length > 0) {
      updates.cons_es = translateArray(tool.cons);
    }
    
    if (tool.best_for && typeof tool.best_for === 'string') {
      updates.best_for_es = fullTranslateItem(tool.best_for);
    }
    
    if (Array.isArray(tool.use_cases) && tool.use_cases.length > 0) {
      updates.use_cases_es = translateArray(tool.use_cases);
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
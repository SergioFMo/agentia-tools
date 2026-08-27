#!/usr/bin/env node
'use strict';

/**
 * Fix hybrid tools where pros_es has both Spanish and English content
 * The issue: detection flagges items with no Spanish accents as "needing translation"
 * but some items ARE properly translated (just no accents in content)
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Check if phrase (before colon) is in Spanish
const SPANISH_PHRASES = new Set([
  'Eficiencia de Tiempo', 'Versatilidad', 'Interfaz Amigable', 'Fácil de Usar',
  'Escalabilidad', 'Personalizable', 'Seguro', 'Fiable', 'Innovador', 'Versátil',
  'Todo en Uno', 'Basado en la Nube', 'Acceso API', 'Múltiples Idiomas', 'Rápido',
  'Preciso', 'Automático', 'Inteligente', 'Sin Interrupciones', 'Flexible', 'Rentable',
  'Diseño Intuitivo', 'Productividad Mejorada', 'Disponibilidad 24/7',
  'Disponibilidad Permanente', 'Tiempo Real', 'Flujos de Trabajo Automatizados',
  'Gestión Automatizada de Portafolio', 'Mitigación de Riesgo Mejorada',
  'Perfiles de Inversión Personalizables', 'Capacidad de Respuesta en Tiempo Real',
  'Curva de Aprendizaje Inicial', 'Curva de Aprendizaje', 'Funciones Gratuitas Limitadas',
  'Dependencia de Internet', 'Clases de Activos Limitadas', 'Acceso Gratuito',
  'No Requiere Instalación', 'Seguridad Mejorada', 'Comunicación Mejorada',
  'Protección de la Privacidad', 'Respuestas Capacitadas con Conocimiento',
  'Integración de Flujo de Trabajo', 'Uso Basado en Créditos', 'Enfoque de Nicho',
  'Facilidad de Instalación', 'Velocidad', 'Personalizado', 'Experiencias Personalizadas',
  'Seguridad de Datos', 'Soporte de Idiomas Limitado', 'Restricciones de Personalización',
  'Ahorra Tiempo', 'Selección Diversa', 'Reducción del Estrés', 'Acceso Conveniente',
  'Análisis Mejorados', 'Soporte al Cliente Responsivo', 'Flexibilidad de Precios',
  'Limitaciones de Integración', 'Conjunto de Herramientas Integral', 'Precisión de Datos',
  'Curva de Aprendizaje Pronunciada', 'Salida de Alta Calidad',
  'Flujos de Trabajo Versátiles', 'Eficiencia de Tiempo y Costes',
  'Colaboración Creativa', 'Consumo de Créditos', 'Errores de Rendimiento',
  'Personalización Limitada', 'Desarrollo Rápido de Aplicaciones', 'Accesibilidad',
  'Personalización y Flexibilidad', 'Límites de Integración',
  'Integración Sin Problemas', 'Limitación del Navegador', 'Límite de Consultas',
  'Accesibilidad 24/7', 'Experiencia de Aprendizaje Personalizada',
  'Revisión Gramatical Integral', 'Soporte de la Comunidad',
  'Dependencia Excesiva de la IA', 'Tiempo de Adaptación', 'Gran Ahorro de Tiempo',
  'Listo para Agentes de IA', 'Automatizaciones de Bandeja de Entrada y MD',
  'Modelo de Créditos de IA', 'Alcance de la Plataforma', 'Ecosistema Más Reciente',
  'Rendimiento de IA Mejorado', 'Limitaciones de Idiomas',
  'Dependencia de la Conexión a Internet', 'Plataforma Todo en Uno',
  'Opciones de Personalización de Marca', 'Soporte Experto', 'Opciones Abundantes',
  'Implicaciones de Costes', 'Presencia Física Limitada', 'Optimización SEO',
  'Consistencia de Voz de Marca', 'Dependencia de la IA', 'Consideración de Costes',
  'Configuración Inicial Requerida', 'Capacidades Sin Conexión Limitadas',
  'Inspiración Creativa', 'Novedad', 'Variación de Salida', 'Impulsor de Compromiso',
  'Aplicación Versátil', 'Eficiencia de Búsqueda Mejorada', 'Diseño Centrado en el Usuario',
  'Perspectivas Impulsadas por IA', 'Dependencia de JavaScript', 'Calidad de Imagen',
  'Limitado a WiziShop', 'Dependencia de la Calidad de la Foto',
  'Potencial de Ventas Aumentado', 'Eficiencia en la Creación de Contenido',
  'Mejoras en la Productividad', 'Herramientas de Ventas Visuales Mejoradas',
  'Alta Personalización', 'Calidad de Código Mejorada', 'Seguridad Integral',
  'Flujos de Trabajo Preconstruidos', 'Optimización de Estrategia', 'Gestión de Riesgos',
  'Velocidad y Eficiencia', 'Velocidad del Servicio', 'Precisión Mejorada',
  'Eficiencia de Costes', 'Asistencia de IA Para No Expertos',
  'Planificación Todo en Uno', 'Gran Valor', 'Compatible con Móviles',
  'Fragmentación del Flujo de Reserva', 'Experiencia Primero Web',
  'Limitaciones de la IA', 'Configuración Inicial Compleja', 'Requisito Técnico Avanzado',
  'Complejidad en la Integración', 'Flujo de trabajo de extremo a extremo',
  'Amigable para Principiantes', 'Resultados Orientados a Producción',
  'Propiedad y Portabilidad', 'Curva de Aprendizaje del Sistema de Créditos',
  'La Salida de IA Aún Necesita Revisión', 'Ecosistema Aún en Maduración',
  'Entorno Todo en Uno', 'Buena Opción Para Equipos de IA/ML',
  'Futuro Incierto del Producto', 'Esfuerzo de Migración', 'Requiere Almacén Moderno',
  'Creatividad Mejorada', 'Empoderamiento del Usuario', 'Herramienta Educativa',
  'Prototipado Rápido', 'Complejidad Limitada', 'Privacidad de Datos',
  'Dependencia de Internet', 'Edición Avanzada Limitada', 'Limitaciones de Plataforma',
  'Dependencia Potencial de la IA', 'Opciones de Integración Limitadas',
  'Localización', 'Dependencia de Palabras Clave', 'Barrera de Costo para Firms Pequeñas',
  'Personalización Limitada', 'Detalle Público Limitado sobre Extras',
  'Sin Integraciones Claras Advertidas', 'Brecha de Coaching Humano',
  'Complejidad de Configuración Inicial', 'Dependencia de la Calidad de los Datos',
  'Potencial de Malentendidos', 'Abundancia Potencial', 'Inspección Física Limitada',
  'Dependiente de Internet', 'Limitado a Números de EE.UU.',
  'Curva de Aprendizaje para Funciones Avanzadas', 'Funciones de Accesibilidad',
  'Herramientas de Ventas Visuales Mejoradas', 'Análisis Integral',
  'Retroalimentación Mejorada', 'Alto Realismo',
]);

function getPhrase(text) {
  if (typeof text !== 'string') return null;
  const colonIndex = text.indexOf(':');
  if (colonIndex > 0) {
    return text.substring(0, colonIndex).trim();
  }
  return null;
}

function isPhraseSpanish(text) {
  const phrase = getPhrase(text);
  if (!phrase) return false;
  
  // Check if phrase is in our Spanish phrases set
  if (SPANISH_PHRASES.has(phrase)) return true;
  
  // Check if phrase has Spanish accents
  if (/[áéíóúñü]/i.test(phrase)) return true;
  
  // Check if phrase is English (contains common English patterns)
  const englishPatterns = ['the', 'and', 'for', 'with', 'from', 'this', 'that', 'your', 'our'];
  const lowerPhrase = phrase.toLowerCase();
  for (const pattern of englishPatterns) {
    if (lowerPhrase.includes(pattern)) return false;
  }
  
  // If phrase doesn't start with common English words and has capital letter, it's likely Spanish
  if (/^[A-Z][a-z]/.test(phrase) && !/(the|and|for|with|from|this|that|your|our)/i.test(phrase)) {
    return true;
  }
  
  return false;
}

function needsTranslation(pros_es) {
  if (!Array.isArray(pros_es) || pros_es.length === 0) return false;
  
  for (const item of pros_es) {
    if (!isPhraseSpanish(item)) return true;
  }
  return false;
}

async function main() {
  console.log('=== Finding hybrid tools that need phrase-level fix ===\n');
  
  // Get all tools
  const { data } = await supabase
    .from('tools')
    .select('id,name,pros,cons,best_for,use_cases,pros_es,cons_es,best_for_es,use_cases_es')
    .limit(1335);
  
  let toFix = [];
  
  for (const tool of data) {
    // Check if pros_es needs fixing
    if (needsTranslation(tool.pros_es)) {
      toFix.push(tool);
    }
  }
  
  console.log(`Found ${toFix.length} tools needing phrase-level fix`);
  
  let updated = 0;
  
  for (const tool of toFix) {
    const updates = {};
    
    // Fix pros_es by re-translating from pros (which should be English)
    if (Array.isArray(tool.pros) && tool.pros.length > 0) {
      updates.pros_es = tool.pros.map(item => {
        if (!item || typeof item !== 'string') return item;
        const phrase = getPhrase(item);
        if (!phrase) return item;
        // Translate phrase to Spanish
        let translatedPhrase = phrase;
        for (const sp of SPANISH_PHRASES) {
          if (phrase.toLowerCase().includes(sp.toLowerCase()) || 
              sp.toLowerCase().includes(phrase.toLowerCase())) {
            translatedPhrase = sp;
            break;
          }
        }
        
        // If phrase wasn't found, try to find similar
        const phrase_lower = phrase.toLowerCase();
        if (phrase_lower.includes('time efficiency')) translatedPhrase = 'Eficiencia de Tiempo';
        else if (phrase_lower.includes('user-friendly')) translatedPhrase = 'Fácil de Usar';
        else if (phrase_lower.includes('cost-effective')) translatedPhrase = 'Rentable';
        else if (phrase_lower.includes('scalability')) translatedPhrase = 'Escalabilidad';
        else if (phrase_lower.includes('learning curve')) translatedPhrase = 'Curva de Aprendizaje';
        else if (phrase_lower.includes('internet dependency')) translatedPhrase = 'Dependencia de Internet';
        else if (phrase_lower.includes('free access')) translatedPhrase = 'Acceso Gratuito';
        else if (phrase_lower.includes('versatility')) translatedPhrase = 'Versatilidad';
        else if (phrase_lower.includes('enhanced productivity')) translatedPhrase = 'Productividad Mejorada';
        else if (phrase_lower.includes('all-in-one')) translatedPhrase = 'Todo en Uno';
        else if (phrase_lower.includes('comprehensive toolset')) translatedPhrase = 'Conjunto de Herramientas Integral';
        else if (phrase_lower.includes('data accuracy')) translatedPhrase = 'Precisión de Datos';
        else if (phrase_lower.includes('automated workflow')) translatedPhrase = 'Flujos de Trabajo Automatizados';
        else if (phrase_lower.includes('seamless integration')) translatedPhrase = 'Integración Sin Problemas';
        else if (phrase_lower.includes('real-time')) translatedPhrase = 'Tiempo Real';
        else if (phrase_lower.includes('24/7')) translatedPhrase = 'Disponibilidad 24/7';
        else if (phrase_lower.includes('high-quality')) translatedPhrase = 'Salida de Alta Calidad';
        else if (phrase_lower.includes('credit-based')) translatedPhrase = 'Uso Basado en Créditos';
        else if (phrase_lower.includes('niche focus')) translatedPhrase = 'Enfoque de Nicho';
        else if (phrase_lower.includes('personalized')) translatedPhrase = 'Personalizado';
        else if (phrase_lower.includes('easy to use')) translatedPhrase = 'Fácil de Usar';
        else if (phrase_lower.includes('secure')) translatedPhrase = 'Seguro';
        else if (phrase_lower.includes('innovative')) translatedPhrase = 'Innovador';
        else if (phrase_lower.includes('versatile')) translatedPhrase = 'Versátil';
        else if (phrase_lower.includes('flexible')) translatedPhrase = 'Flexible';
        else if (phrase_lower.includes('fast')) translatedPhrase = 'Rápido';
        else if (phrase_lower.includes('accurate')) translatedPhrase = 'Preciso';
        else if (phrase_lower.includes('automatic')) translatedPhrase = 'Automático';
        else if (phrase_lower.includes('smart')) translatedPhrase = 'Inteligente';
        else if (phrase_lower.includes('reliable')) translatedPhrase = 'Fiable';
        else if (phrase_lower.includes('customizable')) translatedPhrase = 'Personalizable';
        
        // Get content (after colon)
        const colonIndex = item.indexOf(':');
        const content = colonIndex > 0 ? item.substring(colonIndex + 1).trim() : item;
        
        // Translate content using full-translate.cjs logic
        let translatedContent = translateContent(content);
        
        return translatedPhrase + ': ' + translatedContent;
      });
    }
    
    if (Object.keys(updates).length > 0) {
      await supabase.from('tools').update(updates).eq('id', tool.id);
      updated++;
      if (updated <= 10) {
        console.log(`  Fixed: ${tool.name}`);
      }
    }
  }
  
  console.log(`\n=== Done: ${updated} tools updated ===`);
}

function translateContent(content) {
  if (!content) return content;
  
  let result = content;
  
  // Common translations
  const translations = [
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
    ['whatever', 'lo que sea'],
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
    ['generally', 'generalmente'], ['typically', 'típicamente'],
    ['usurally', 'usualmente'], ['frequently', 'frecuentemente'],
    ['occasionally', 'ocasionalmente'], ['rarely', 'raramente'],
    ['seldom', 'rara vez'], ['constantly', 'constantemente'],
    ['continuously', 'continuamente'], ['repeatedly', 'repetidamente'],
    ['gradually', 'gradualmente'], ['suddenly', 'de repente'],
    ['slowly', 'lentamente'], ['quickly', 'rápidamente'],
    ['easily', 'fácilmente'], ['directly', 'directamente'],
    ['indirectly', 'indirectamente'], ['separately', 'separadamente'],
    ['together', 'juntos'], ['apart', 'aparte'],
    ['elsewhere', 'en otra parte'], ['somewhere', 'en algún lugar'],
    ['anywhere', 'en cualquier lugar'], ['nowhere', 'en ninguna parte'],
    ['everywhere', 'en todas partes'], ['here and there', 'aquí y allá'],
    // Content-specific
    ['hours', 'horas'], ['minutes', 'minutos'], ['seconds', 'segundos'], ['days', 'días'],
    ['weeks', 'semanas'], ['months', 'meses'],
    ['time', 'tiempo'], ['people', 'personas'], ['way', 'manera'],
    ['day', 'día'], ['week', 'semana'], ['month', 'mes'], ['year', 'año'],
    ['work', 'trabajo'], ['thing', 'cosa'], ['right', 'derecho'],
    ['world', 'mundo'], ['life', 'vida'], ['hand', 'mano'],
    ['part', 'parte'], ['place', 'lugar'], ['case', 'caso'],
    ['point', 'punto'], ['company', 'empresa'], ['system', 'sistema'],
    ['program', 'programa'], ['question', 'pregunta'],
    ['number', 'número'], ['night', 'noche'], ['area', 'área'],
    ['name', 'nombre'], ['really', 'realmente'], ['important', 'importante'],
    ['order', 'orden'], ['food', 'comida'], ['level', 'nivel'],
    ['office', 'oficina'], ['body', 'cuerpo'], ['information', 'información'],
    ['something', 'algo'], ['everything', 'todo'], ['nothing', 'nada'],
    ['anything', 'cualquier cosa'], ['someone', 'alguien'],
    ['everyone', 'todos'], ['anyone', 'cualquiera'],
    // Adjectives
    ['new', 'nuevo'], ['good', 'bueno'], ['small', 'pequeño'],
    ['large', 'grande'], ['long', 'largo'],
    ['old', 'antiguo'], ['great', 'gran'],
    ['next', 'siguiente'], ['early', 'temprano'], ['young', 'joven'],
    ['few', 'pocos'], ['public', 'público'],
    ['same', 'mismo'],
    // Business/tech terms
    ['platform', 'plataforma'], ['tool', 'herramienta'], ['feature', 'función'],
    ['service', 'servicio'], ['product', 'producto'], ['content', 'contenido'],
    ['data', 'datos'], ['process', 'proceso'], ['option', 'opción'],
    ['type', 'tipo'], ['kind', 'tipo'], ['form', 'formulario'],
    ['based', 'basado'], ['focused', 'enfocado'],
    ['oriented', 'orientado'], ['centered', 'centrado'],
    // More content words
    ['able to', 'capacidad de'], ['can be', 'puede ser'],
    ['needs to', 'necesita'], ['have to', 'tienen que'],
    ['want to', 'quiere'], ['going to', 'va a'],
    ['trying to', 'tratando de'], ['need to', 'necesita'],
    ['helps to', 'ayuda a'], ['allows to', 'permite'],
    ['enable to', 'permitir'], ['allows users', 'permite a los usuarios'],
    ['helps users', 'ayuda a los usuarios'], ['enables users', 'permite a los usuarios'],
    ['users can', 'los usuarios pueden'], ['you can', 'puede'],
    ['it can', 'puede'], ['this can', 'esto puede'],
    ['allows you', 'le permite'], ['helps you', 'le ayuda'],
    ['makes it', 'lo hace'], ['lets you', 'le permite'],
    ['provides you', 'le proporciona'], ['gives you', 'le da'],
    ['across', 'a través de'], ['among', 'entre'],
    ['available', 'disponible'], ['different', 'diferente'],
    ['various', 'varios'], ['specific', 'específico'],
    ['certain', 'cierto'], ['particular', 'particular'],
    ['general', 'general'],
    ['multiple', 'múltiple'], ['wide', 'amplio'],
    // Common phrases
    ['in order to', 'para'], ['in addition to', 'además de'],
    ['due to', 'debido a'], ['thanks to', 'gracias a'],
    ['according to', 'según'], ['instead of', 'en lugar de'],
    ['such as', 'tal como'], ['along with', 'junto con'],
    ['rather than', 'en lugar de'], ['as well as', 'así como'],
    // Time expressions
    ['hours', 'horas'], ['minutes', 'minutos'], ['seconds', 'segundos'],
    ['days', 'días'], ['weeks', 'semanas'], ['months', 'meses'],
    // More business terms
    ['team', 'equipo'], ['teams', 'equipos'], ['management', 'gestión'],
    ['customer', 'cliente'], ['customers', 'clientes'], ['client', 'cliente'],
    ['business', 'negocio'], ['market', 'mercado'], ['industry', 'industria'],
    ['results', 'resultados'], ['performance', 'rendimiento'],
    ['experience', 'experiencia'], ['opportunity', 'oportunidad'],
    ['challenge', 'desafío'], ['solution', 'solución'],
    ['benefit', 'beneficio'], ['advantage', 'ventaja'],
    ['disadvantage', 'desventaja'], ['limitation', 'limitación'],
    // Tech terms
    ['website', 'sitio web'], ['web', 'web'], ['online', 'en línea'],
    ['app', 'aplicación'], ['application', 'aplicación'], ['software', 'software'],
    ['version', 'versión'], ['updates', 'actualizaciones'], ['update', 'actualización'],
    ['integration', 'integración'], ['api', 'API'], ['apis', 'APIs'],
    // Quality terms
    ['quality', 'calidad'], ['high quality', 'alta calidad'],
    ['low quality', 'baja calidad'], ['improved', 'mejorado'],
    ['better', 'mejor'], ['best', 'mejor'], ['worse', 'peor'],
    // More verbs
    ['learning', 'aprendizaje'],
    ['development', 'desarrollo'], ['design', 'diseño'],
    ['analysis', 'análisis'], ['generation', 'generación'],
    ['creation', 'creación'], ['automation', 'automatización'],
    ['customization', 'personalización'], ['optimization', 'optimización'],
    ['personalization', 'personalización'], ['organization', 'organización'],
    ['collaboration', 'colaboración'], ['communication', 'comunicación'],
    // More business content
    ['monthly', 'mensual'], ['yearly', 'anual'], ['weekly', 'semanal'],
    ['daily', 'diario'], ['annually', 'anualmente'],
    ['subscription', 'suscripción'], ['plan', 'plan'],
    ['pricing', 'precios'], ['free', 'gratis'], ['paid', 'de pago'],
    ['premium', 'premium'], ['basic', 'básico'], ['pro', 'profesional'],
    ['enterprise', 'empresarial'], ['team', 'equipo'],
    ['individual', 'individual'], ['personal', 'personal'],
    // Common phrases that leak
    ['not only', 'no solo'], ['but also', 'sino también'],
    ['either or', 'o bien o'], ['neither nor', 'ni ni'],
    ['whether or', 'si o'], ['if then', 'si entonces'],
    // More content
    ['support', 'soporte'], ['customer support', 'soporte al cliente'],
    ['technical support', 'soporte técnico'], ['assistance', 'asistencia'],
    ['help', 'ayuda'], ['aid', 'ayuda'], ['guidance', 'guía'],
    ['resources', 'recursos'], ['materials', 'materiales'],
    ['tools', 'herramientas'], ['features', 'funciones'],
    ['capabilities', 'capacidades'], ['functionalities', 'funcionalidades'],
    // Even more words
    ['simple', 'simple'], ['complex', 'complejo'],
    ['advanced', 'avanzado'], ['easy', 'fácil'], ['difficult', 'difícil'],
    ['quick', 'rápido'], ['slow', 'lento'],
    ['efficient', 'eficiente'], ['inefficient', 'ineficiente'],
    ['effective', 'efectivo'], ['ineffective', 'inefectivo'],
    // More nouns
    ['access', 'acceso'], ['entry', 'entrada'], ['exit', 'salida'],
    ['input', 'entrada'], ['output', 'salida'],
    ['view', 'vista'], ['viewing', 'visualización'], ['edition', 'edición'],
    ['editing', 'edición'], ['creation', 'creación'], ['generation', 'generación'],
    ['production', 'producción'], ['operation', 'operación'], ['usage', 'uso'],
    ['utilization', 'utilización'],
    // Even more common translations
    ['into', 'en'], ['over', 'sobre'], ['up', 'arriba'], ['down', 'abajo'],
    ['out', 'fuera'], ['off', 'desactivado'], ['on', 'encendido'],
    ['well', 'bien'], ['back', 'atrás'], ['now', 'ahora'],
    ['new', 'nuevo'], ['used', 'usado'], ['seen', 'visto'],
    ['found', 'encontrado'], ['given', 'dado'], ['known', 'conocido'],
    ['called', 'llamado'], ['named', 'nombrado'],
    ['looking', 'mirando'], ['showing', 'mostrando'], ['giving', 'dando'],
    ['taking', 'tomando'], ['making', 'haciendo'], ['putting', 'poniendo'],
    ['seeming', 'pareciendo'], ['leaving', 'saliendo'], ['calling', 'llamando'],
    // More
    ['rather', 'en lugar'], ['enough', 'suficiente'],
    ['quite', 'bastante'], ['pretty', 'bastante'],
    ['rather', 'más bien'], ['somewhat', 'algo'],
    ['throughout', 'a lo largo de'], ['through', 'a través de'],
    ['outside', 'fuera de'], ['inside', 'dentro de'],
    ['above', 'encima de'], ['below', 'debajo de'],
    ['within', 'dentro de'], ['without', 'sin'],
    ['along', 'a lo largo de'], ['around', 'alrededor de'],
    ['near', 'cerca de'], ['far', 'lejos de'],
    ['beside', 'junto a'], ['behind', 'detrás de'],
    ['between', 'entre'], ['among', 'entre'],
    // More business
    ['allows', 'permite'], ['enables', 'permite'],
    ['helps', 'ayuda'], ['provides', 'proporciona'],
    ['offers', 'ofrece'], ['gives', 'da'],
    ['makes', 'hace'], ['lets', 'permite'],
    ['limits', 'limita'], ['restricts', 'restringe'],
    ['improves', 'mejora'], ['enhances', 'mejora'],
    ['reduces', 'reduce'], ['increases', 'aumenta'],
    ['saves', 'ahorra'], ['helps', 'ayuda'],
    ['starts', 'comienza'], ['begins', 'comienza'],
    ['ends', 'termina'], ['finishes', 'termina'],
  ];
  
  for (const [eng, esp] of translations) {
    const regex = new RegExp('\\b' + eng.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
    result = result.replace(regex, esp);
  }
  
  return result;
}

main().catch(console.error);
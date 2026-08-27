import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Get OpenRouter key from ~/.hermes/.env or process.env
function getOpenRouterKey(): string | null {
  // Try ~/.hermes/.env first (legacy location)
  try {
    const homeDir = process.env.HOME || path.join(process.env.HOMEDRIVE || 'C:', '\\Users\\', process.env.USERNAME || '');
    const envPath = path.join(homeDir, '.hermes', '.env');
    const envContent = fs.readFileSync(envPath, 'utf8');
    // Match only NON-commented lines: line must NOT start with #
    for (const line of envContent.split('\n')) {
      const trimmed = line.trim();
      if (trimmed.startsWith('#')) continue;
      const m = trimmed.match(/^OPENROUTER_API_KEY=(.+)$/);
      if (m) {
        const k = m[1].trim().replace(/^["']|["']$/g, ''); // strip quotes
        if (k && k !== '***' && k.length > 10) return k;
      }
    }
  } catch { /* ignore */ }
  // Fallback to process.env (Next.js loads .env.local into process.env automatically)
  const fb = process.env.OPENROUTER_API_KEY;
  if (fb && fb !== '***' && fb.length > 10) return fb;
  return null;
}

// Z.ai Configuration (for re-ranking AND translation)
const Z_AI_API_KEY = process.env.Z_AI_API_KEY || 'be41e5d860074ec68b9c689099e69917.92MndZYHzaN6pfJN';
const Z_AI_ENDPOINT = 'https://api.z.ai/api/paas/v4/chat/completions';
const Z_AI_MODEL = 'glm-4.7-flash';

/**
 * Translate text to target locale using Z.ai
 * Used as fallback when description_es / features_es are empty in DB
 */
async function translateWithZai(text: string, targetLocale: string): Promise<string> {
  if (!text || text.trim().length === 0) return text;
  if (targetLocale !== 'es') return text; // Only translate TO Spanish

  const systemPrompt = 'Traduce el siguiente texto al español de forma natural y profesional. Solo devuelve la traducción, sin explicaciones ni comentarios.';
  const userPrompt = `Traduce este texto al español:\n\n${text}`;

  return new Promise((resolve) => {
    const data = JSON.stringify({
      model: Z_AI_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.3,
      max_tokens: 2048
    });

    const options = {
      hostname: 'api.z.ai',
      port: 443,
      path: Z_AI_ENDPOINT.replace('https://api.z.ai', ''),
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Z_AI_API_KEY}`,
        'Content-Length': Buffer.byteLength(data)
      }
    };

    const req = require('https').request(options, (res: any) => {
      let body = '';
      res.on('data', (chunk: any) => body += chunk);
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          const translation = response.choices?.[0]?.message?.content?.trim() || text;
          resolve(translation);
        } catch {
          resolve(text); // Keep original on error
        }
      });
    });

    req.on('error', () => resolve(text));
    req.write(data);
    req.end();
  });
}

/**
 * Translate array of strings (features, pros, cons, use_cases) to Spanish
 */
async function translateArrayWithZai(items: string[], targetLocale: string): Promise<string[]> {
  if (!items || items.length === 0) return items;
  if (targetLocale !== 'es') return items;

  const systemPrompt = 'Traduce cada línea al español. Devuelve SOLO las traducciones, una por línea, sin números ni explicaciones.';
  const input = items.join('\n');

  return new Promise((resolve) => {
    const data = JSON.stringify({
      model: Z_AI_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Traduce estas ${items.length} líneas al español:\n${input}` }
      ],
      temperature: 0.3,
      max_tokens: 2048
    });

    const options = {
      hostname: 'api.z.ai',
      port: 443,
      path: Z_AI_ENDPOINT.replace('https://api.z.ai', ''),
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Z_AI_API_KEY}`,
        'Content-Length': Buffer.byteLength(data)
      }
    };

    const req = require('https').request(options, (res: any) => {
      let body = '';
      res.on('data', (chunk: any) => body += chunk);
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          const translations = response.choices?.[0]?.message?.content?.trim() || input;
          const lines = translations.split('\n').filter((l: string) => l.trim().length > 0);
          // Ensure we return same count
          if (lines.length >= items.length) {
            resolve(lines.slice(0, items.length));
          } else {
            resolve([...lines, ...items.slice(lines.length)]);
          }
        } catch {
          resolve(items);
        }
      });
    });

    req.on('error', () => resolve(items));
    req.write(data);
    req.end();
  });
}

/**
 * Re-rank results using Z.ai chat model
 * Takes vector search results and re-orders by relevance using LLM
 */
async function rerankWithZai(query: string, results: any[], locale: string): Promise<any[]> {
  if (results.length === 0) return results;

  const topResults = results.slice(0, 10); // Re-rank top 10 max
  const toolsList = topResults.map((r, i) =>
    `${i + 1}. ${r.name} - ${r.best_for || r.tagline || 'Sin descripción'}`
  ).join('\n');

  const systemPrompt = locale === 'es'
    ? 'Eres un experto en evaluar herramientas de IA. Recibes una lista de herramientas y una consulta del usuario. Ordena las herramientas por relevancia para la consulta dada. Devuelve SOLO los números de las herramientas en orden (ej: "1, 3, 2") separados por comas.'
    : 'You are an expert in evaluating AI tools. You receive a list of tools and a user query. Rank the tools by relevance to the query. Return ONLY the tool numbers in order (e.g.: "1, 3, 2") separated by commas.';

  const userPrompt = locale === 'es'
    ? `Consulta: "${query}"\n\nHerramientas:\n${toolsList}\n\nOrdena las herramientas por relevancia para esta consulta. Devuelve solo los números en orden:`
    : `Query: "${query}"\n\nTools:\n${toolsList}\n\nRank the tools by relevance for this query. Return only the numbers in order:`;

  return new Promise((resolve) => {
    const data = JSON.stringify({
      model: Z_AI_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.1
    });

    const options = {
      hostname: 'api.z.ai',
      port: 443,
      path: Z_AI_ENDPOINT.replace('https://api.z.ai', ''),
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Z_AI_API_KEY}`,
        'Content-Length': Buffer.byteLength(data)
      }
    };

    const req = require('https').request(options, (res: any) => {
      let body = '';
      res.on('data', (chunk: any) => body += chunk);
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          const rankingStr = response.choices?.[0]?.message?.content || '';
          // Parse "1, 3, 2" format
          const rankedOrder = rankingStr.split(',').map((n: string) => parseInt(n.trim()) - 1).filter((n: number) => !isNaN(n) && n >= 0 && n < topResults.length);

          if (rankedOrder.length > 0) {
            const reranked = rankedOrder.map((idx: number) => topResults[idx]).filter(Boolean);
            // Add remaining results that weren't in the ranking
            const rankedIds = new Set(reranked.map((r: any) => r.id));
            const remaining = topResults.filter(r => !rankedIds.has(r.id));
            resolve([...reranked, ...remaining]);
          } else {
            resolve(results); // Keep original order if parsing failed
          }
        } catch {
          resolve(results); // Keep original if re-ranking failed
        }
      });
    });

    req.on('error', () => resolve(results));
    req.write(data);
    req.end();
  });
}

const OPENROUTER_API_KEY = getOpenRouterKey();
const EMBEDDING_MODEL = 'qwen/qwen3-embedding-8b';

/**
 * Helper de módulo: defensiva contra campos array que llegan como string en BD.
 * Algunos tools tienen features_es como JSON stringificado por bugs del script
 * de traducción masiva. Normaliza a array de strings.
 */
function toArr(v: any): string[] {
  if (Array.isArray(v)) return v.filter(x => typeof x === 'string');
  if (v == null) return [];
  if (typeof v === 'string') {
    const trimmed = v.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parsed.filter(x => typeof x === 'string');
      } catch { /* ignore */ }
    }
    return [v];
  }
  return [];
}

// Spanish to English term mapping for better search
const SPANISH_TO_ENGLISH: Record<string, string[]> = {
  'codificacion': ['code', 'coding', 'programming', 'developer'],
  'codificación': ['code', 'coding', 'programming', 'developer'],
  'codigo': ['code', 'coding', 'programming'],
  'diseño': ['design', 'creative', 'designing', 'graphic'],
  'diseno': ['design', 'creative', 'designing', 'graphic'],
  'marketing': ['marketing', 'content', 'social media', 'seo'],
  'soporte': ['support', 'customer service', 'helpdesk', 'chatbot'],
  'atencion': ['support', 'customer service', 'helpdesk'],
  'analisis': ['analytics', 'data', 'analysis', 'insights'],
  'ventas': ['sales', 'crm', 'lead', 'revenue'],
  'herramienta': ['tool', 'software', 'platform'],
  'ia': ['ai', 'artificial intelligence', 'machine learning'],
  'productividad': ['productivity', 'organization', 'efficiency'],
  'asistente': ['assistant', 'agent', 'chatbot', 'bot'],
  'creativo': ['creative', 'design', 'content creation'],
};

// Stopwords to remove from queries
const STOPWORDS_ES = [
  'necesito', 'una', 'herramienta', 'para', 'de', 'la', 'el', 'los', 'las',
  'un', 'una', 'con', 'en', 'que', 'es', 'son', 'y', 'para', 'como',
  'mi', 'mis', 'tu', 'tus', 'su', 'sus', 'del', 'al', 'lo', 'se', 'le',
  'me', 'nos', 'os', 'te', 'vos', 'si', 'no', 'si', 'también', 'pero',
  'más', 'menos', 'muy', 'mucho', 'poco', 'todo', 'toda', 'todos', 'todas',
  'otro', 'otra', 'otros', 'otras', 'ese', 'esa', 'esos', 'esas', 'esto',
  'esta', 'estos', 'estas', 'aquel', 'aquella', 'aquellos', 'aquellas',
  'tengo', 'tienen', 'tiene', 'tener', 'quiero', 'quieren', 'quiere', 'querer',
  'busco', 'buscan', 'busca', 'buscar', 'necesito', 'necesitan', 'necesita',
  ':', '"', "'", '?', '¿', '¡', '!', '.', ',', ';', '...'
];

const STOPWORDS_EN = [
  'i', 'need', 'a', 'an', 'the', 'for', 'to', 'with', 'in', 'on', 'at',
  'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had',
  'do', 'does', 'did', 'doing', 'will', 'would', 'could', 'should', 'may',
  'might', 'must', 'shall', 'can', 'need', 'want', 'like', 'and', 'or', 'but',
  'if', 'then', 'else', 'when', 'where', 'how', 'what', 'which', 'who', 'whom',
  'this', 'that', 'these', 'those', 'my', 'your', 'his', 'her', 'its', 'our',
  'their', 'me', 'him', 'her', 'us', 'them', 'you', 'it', 'be', 'have', 'do',
  '"', "'", ':', '?', '!', '.', ',', ';', '...'
];

/**
 * Normalize and clean query text
 */
function normalizeQuery(query: string): string {
  let cleaned = query.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove accents
    .replace(/[^a-z0-9\s]/g, ' ') // Remove special chars
    .replace(/\s+/g, ' ')
    .trim();

  // Remove stopwords
  const stopwords = STOPWORDS_ES.concat(STOPWORDS_EN);
  for (const word of stopwords) {
    const escaped = word.replace(/[.?*+^${}\[\]\\|()]/g, '\\$&');
    cleaned = cleaned.replace(new RegExp(`\\b${escaped}\\b`, 'gi'), ' ');
  }

  return cleaned.replace(/\s+/g, ' ').trim();
}

/**
 * Detect if query appears to be Spanish
 */
function isSpanishQuery(query: string): boolean {
  const spanishIndicators = ['necesito', 'herramienta', 'para', 'codificación', 'diseño',
    'soporte', 'atención', 'análisis', 'ventas', 'asistente', 'productividad',
    'marketing', 'creativo', 'gracias', 'busco', 'quiero'];
  const lowerQuery = query.toLowerCase();
  return spanishIndicators.some(indicator => lowerQuery.includes(indicator));
}

/**
 * Get English equivalents for Spanish terms in query
 */
function getSpanishMappings(query: string): string[] {
  const mappings: string[] = [];
  const lowerQuery = query.toLowerCase();

  for (const [es, enTerms] of Object.entries(SPANISH_TO_ENGLISH)) {
    if (lowerQuery.includes(es)) {
      mappings.push(...enTerms);
    }
  }

  return [...new Set(mappings)];
}

function generateEmbedding(text: string): Promise<number[]> {
  return new Promise((resolve, reject) => {
    if (!OPENROUTER_API_KEY) {
      reject(new Error('OPENROUTER_API_KEY not configured'));
      return;
    }

    const data = JSON.stringify({
      model: EMBEDDING_MODEL,
      input: text,
      encoding_format: 'float'
    });

    const options = {
      hostname: 'openrouter.ai',
      port: 443,
      path: '/api/v1/embeddings',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'https://agentia.tools',
        'X-Title': 'Agentia Tools'
      }
    };

    const req = require('https').request(options, (res: any) => {
      let body = '';
      res.on('data', (chunk: any) => body += chunk);
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          if (response.error) reject(new Error(response.error.message));
          else {
            const emb = response.data[0].embedding;
            // Truncate to 1024 (Qwen returns 4096 but DB is vector(1024))
            resolve(emb.length === 1024 ? emb : emb.slice(0, 1024));
          }
        } catch (e) {
          reject(new Error(`Failed to parse response: ${body}`));
        }
      });
    });

    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

/**
 * Advanced text-based search with language detection and Spanish->English mapping.
 * Used when embeddings are not available or as fallback.
 */
async function textSearch(query: string, limit: number, locale: string): Promise<{ tools: any[]; method: 'text' }> {
  // Normalize and clean the query
  const normalizedQuery = normalizeQuery(query);
  const queryIsSpanish = isSpanishQuery(query);
  const englishMappings = getSpanishMappings(query);

  // Build search terms: original cleaned query + English equivalents for Spanish terms
  const searchTerms = [normalizedQuery, ...englishMappings].filter(Boolean);

  console.log(`[textSearch] Query: "${query}" -> normalized: "${normalizedQuery}", spanish: ${queryIsSpanish}, mappings: ${englishMappings.join(', ')}`);

  // If no search terms after normalization, use a simple broad match
  if (searchTerms.length === 0 || searchTerms.every(t => t.trim() === '')) {
    console.log('[textSearch] No search terms, using broad search');
    const { data: broadTools } = await supabase
      .from('tools')
      .select(`
        id, name, slug, tagline,
        description, description_agentia, description_es,
        features, features_es, features_agentia,
        pros, pros_es, pros_agentia,
        cons, cons_es, cons_agentia, use_cases,
        category, pricing_type, price_monthly, price_yearly,
        logo_url, website_url, affiliate_url, is_featured, avg_rating,
        best_for, best_for_agentia
      `)
      .order('is_featured', { ascending: false })
      .order('avg_rating', { ascending: false })
      .limit(limit * 4);

    if (!broadTools || broadTools.length === 0) {
      return { tools: [], method: 'text' };
    }

    const scored = advancedScoreTools(broadTools, query, normalizedQuery, queryIsSpanish, englishMappings);
    scored.sort((a, b) => b.score - a.score);
    const results = scored.slice(0, limit).map(({ tool, score }) => formatTool({ tool, score }, locale));
    return { tools: results, method: 'text' };
  }

  // Build search conditions for each term - use ilike on description_agentia directly
  // Fetch all tools first, then score in JavaScript
  const { data: allTools, error } = await supabase
    .from('tools')
    .select(`
      id, name, slug, tagline,
      description, description_agentia, description_es,
      features, features_es, features_agentia,
      pros, pros_es, pros_agentia,
      cons, cons_es, cons_agentia, use_cases,
      category, pricing_type, price_monthly, price_yearly,
      logo_url, website_url, affiliate_url, is_featured, avg_rating,
      best_for, best_for_agentia
    `)
    .order('is_featured', { ascending: false })
    .order('avg_rating', { ascending: false })
    .limit(500);

  if (error || !allTools || allTools.length === 0) {
    console.log(`[textSearch] Error fetching tools:`, error?.message);
    return { tools: [], method: 'text' };
  }

  // Score all tools with the search terms
  const scored = advancedScoreTools(allTools, query, normalizedQuery, queryIsSpanish, englishMappings);
  scored.sort((a, b) => b.score - a.score);

  // Calibrar similarity: el score máximo del batch = 100%, el resto proporcional
  // Esto evita que todos los resultados salgan a 95-98%
  const maxScore = Math.max(1, scored[0]?.score || 1);

  console.log(`[textSearch] Scored ${allTools.length} tools, top scores:`, scored.slice(0, 3).map(s => `${s.tool.name}:${s.score}`));

  const results = scored.slice(0, limit).map(({ tool, score }) => formatTool({ tool, score, maxScore }, locale));
  console.log(`[textSearch] Returning ${results.length} results`);
  return { tools: results, method: 'text' };
}

/**
 * Advanced scoring with language-aware field weighting
 */
function advancedScoreTools(tools: any[], originalQuery: string, normalizedQuery: string, isSpanish: boolean, englishMappings: string[]) {
  // Get search terms from original query
  const searchTerms = originalQuery.toLowerCase().split(/\s+/).filter(w => w.length > 2);
  const normalizedTerms = normalizedQuery.split(/\s+/).filter(w => w.length > 2);
  const allTerms = [...new Set([...searchTerms, ...normalizedTerms, ...englishMappings])];

  // Detect intent from query: pricing and category hints
  const QUERY_INTENT_PRICING: Record<string, string[]> = {
    'free': ['gratis', 'gratuito', 'gratuita', 'sin costo', 'sin pagar', 'free', 'no cost', '0', 'cero'],
    'freemium': ['freemium', 'prueba', 'trial', 'gratis con limite'],
    'paid': ['pago', 'de pago', 'premium', 'pro', 'paid', 'premium', 'suscripcion', 'mensual'],
  };
  const QUERY_INTENT_CATEGORY: Record<string, string[]> = {
    'image': ['imagen', 'imágenes', 'imagenes', 'foto', 'fotos', 'image', 'images', 'photo', 'dibujo', 'ilustrac', 'picture'],
    'video': ['video', 'vídeo', 'videos', 'vídeos', 'animation', 'animacion'],
    'audio': ['audio', 'musica', 'música', 'voz', 'voice', 'music', 'sonido', 'sound'],
    'code': ['codigo', 'código', 'programacion', 'programación', 'developer', 'desarrollador', 'python', 'javascript', 'code', 'coding'],
    'writing': ['escribir', 'texto', 'redaccion', 'redacción', 'copywriting', 'articulo', 'artículo', 'blog', 'content', 'writing', 'copy'],
    'chatbots': ['chatbot', 'chat', 'asistente', 'assistant', 'conversation', 'conversac'],
    'productivity': ['productividad', 'organizar', 'tarea', 'notas', 'productivity', 'notes', 'task'],
    'marketing': ['marketing', 'seo', 'anuncio', 'publicidad', 'redes sociales', 'social media', 'ads'],
    'research': ['investigacion', 'investigación', 'research', 'analisis', 'análisis', 'data', 'datos'],
    'design': ['diseño', 'diseno', 'design', 'creative', 'creativo', 'grafico', 'gráfico', 'ui', 'ux'],
    'analytics': ['analytics', 'metricas', 'métricas', 'dashboard', 'estadistica', 'estadística', 'bi'],
    'business': ['negocio', 'ventas', 'sales', 'crm', 'cliente', 'empresa'],
  };

  const lowerQ = originalQuery.toLowerCase();
  const pricingIntent = Object.entries(QUERY_INTENT_PRICING).find(([_, kws]) => kws.some(k => lowerQ.includes(k)))?.[0];
  const categoryIntents: string[] = [];
  for (const [cat, kws] of Object.entries(QUERY_INTENT_CATEGORY)) {
    if (kws.some(k => lowerQ.includes(k))) categoryIntents.push(cat);
  }

  // Generic-tagline detector: penalizar taglines placeholder que no aportan info
  const GENERIC_TAGLINE_PATTERNS = /^(text generation with ai|image creation with ai|video production with ai|intelligent chatbots with ai|creative design with ai|ai[-\s]powered)/i;

  return tools.map(tool => {
    const name = tool.name.toLowerCase();
    const tagline = (tool.tagline || '').toLowerCase();
    const taglineOriginal = (tool.tagline || '');
    const description = (tool.description || '').toLowerCase();
    const descriptionAgentia = (tool.description_agentia || '').toLowerCase();
    const descriptionEs = (tool.description_es || '').toLowerCase();
    const bestFor = (tool.best_for || '').toLowerCase();
    const bestForAgentia = (tool.best_for_agentia || '').toLowerCase();
    const bestForEs = (tool.best_for_es || '').toLowerCase();
    const features = toArr(tool.features).map((f: string) => (f || '').toLowerCase());
    const featuresEs = toArr(tool.features_es).map((f: string) => (f || '').toLowerCase());

    let score = 0;

    for (const term of allTerms) {
      // Name matching (highest weight)
      if (name.includes(term)) score += 15;

      // Tagline matching
      if (tagline.includes(term)) score += 8;

      // Best for fields (high weight for relevance)
      if (bestFor.includes(term)) score += 10;
      if (bestForAgentia.includes(term)) score += 10;
      if (bestForEs.includes(term)) score += 12; // Slight boost for Spanish best_for

      // Description matching
      if (description.includes(term)) score += 3;
      if (descriptionAgentia.includes(term)) score += 4;
      if (descriptionEs.includes(term)) score += 5; // Boost Spanish description

      // Features matching
      if (features.some((f: string) => f.includes(term))) score += 6;
      if (featuresEs.some((f: string) => f.includes(term))) score += 7;

      // Category matching
      const category = (tool.category || '').toLowerCase();
      if (category.includes(term)) score += 5;
    }

    // Intent-based scoring boost
    if (pricingIntent && tool.pricing_type === pricingIntent) {
      score += 25; // Strong boost for matching pricing intent
    }
    if (categoryIntents.length > 0 && categoryIntents.includes((tool.category || '').toLowerCase())) {
      score += 30; // Very strong boost for exact category match
    }
    // Penalize if user wants 'free' but tool is paid
    if (pricingIntent === 'free' && tool.pricing_type === 'paid') {
      score -= 20;
    }

    // Bonus for exact phrase matches
    const fullQuery = originalQuery.toLowerCase();
    if (name.includes(fullQuery)) score += 20;
    if (tagline.includes(fullQuery)) score += 10;
    if (bestForAgentia.includes(fullQuery)) score += 15;
    if (bestForEs.includes(fullQuery)) score += 18;

    // Featured and rating bonuses
    if (tool.is_featured) score += 8;
    if (tool.avg_rating >= 4.5) score += 5;
    else if (tool.avg_rating >= 4.0) score += 2;

    // Penalty for tools with placeholder/garbage descriptions
    if (descriptionAgentia.startsWith('placeholder') || descriptionAgentia.includes('undefined')) {
      score -= 20;
    }
    // Penalty for generic taglines (no info for relevance)
    if (GENERIC_TAGLINE_PATTERNS.test(taglineOriginal)) {
      score -= 8;
    }

    return { tool, score };
  });
}

function looksLikeRealSpanish(text: string) {
  if (!text || typeof text !== 'string') return false;
  const trimmed = text.trim();
  // Must have accents and not be English-garbled
  const hasAccents = /[áéíóúñü]/i.test(trimmed);
  // Starts with English patterns → garbled
  const startsWithEnglish = /^(ChatGPT is|It is|This is|For |A |An |The |Designed to|Built to|Used for|Help | helps)/i.test(trimmed);
  return hasAccents && !startsWithEnglish;
}

function formatTool({ tool, score, maxScore = 100 }: { tool: any; score: number; maxScore?: number }, locale: string) {
  const isSpanish = locale === 'es';

  // For Spanish: use description_es ONLY if it has real Spanish (accents + no EN patterns)
  // Otherwise fall back to description_agentia (clean AI-generated EN descriptions)
  const getDescription = (t: any) => {
    if (isSpanish) {
      if (looksLikeRealSpanish(t.description_es)) return t.description_es;
      return t.description_agentia || t.description || '';
    }
    return t.description_agentia || t.description || '';
  };
  // Helper: defensiva contra campos que llegan como string en lugar de array.
  // Usa la función `toArr` del módulo (definida arriba).
  const getFeatures = (t: any): string[] => {
    if (isSpanish) {
      const esFeatures = toArr(t.features_es);
      if (esFeatures.length > 0 && looksLikeRealSpanish(esFeatures.join(' '))) {
        return esFeatures;
      }
      return toArr(t.features_agentia || t.features);
    }
    return toArr(t.features_agentia || t.features);
  };
  const getPros = (t: any) => {
    if (isSpanish) {
      const esPros = toArr(t.pros_es);
      if (esPros.length > 0 && looksLikeRealSpanish(esPros.join(' '))) return esPros;
      return toArr(t.pros_agentia || t.pros);
    }
    return toArr(t.pros_agentia || t.pros);
  };
  const getCons = (t: any) => {
    if (isSpanish) {
      const esCons = toArr(t.cons_es);
      if (esCons.length > 0 && looksLikeRealSpanish(esCons.join(' '))) return esCons;
      return toArr(t.cons_agentia || t.cons);
    }
    return toArr(t.cons_agentia || t.cons);
  };
  const getBestFor = (t: any) => {
    if (isSpanish) return t.best_for_es || t.best_for_agentia || t.best_for || '';
    return t.best_for_agentia || t.best_for || '';
  };

  return {
    id: tool.id,
    name: tool.name,
    slug: tool.slug,
    tagline: tool.tagline || tool.name,
    description: getDescription(tool),
    features: getFeatures(tool),
    pros: getPros(tool),
    cons: getCons(tool),
    best_for: getBestFor(tool),
    pricing: {
      type: tool.pricing_type,
      monthly: tool.price_monthly,
      yearly: tool.price_yearly
    },
    logo_url: tool.logo_url,
    website_url: tool.website_url,
    affiliate_url: tool.affiliate_url,
    category: tool.category,
    is_featured: tool.is_featured,
    rating: tool.avg_rating,
    // similarity: si maxScore es 1 (modo vector), mostrar el valor crudo (0..1) como %.
    // Si maxScore > 1 (modo text), calibrar relativo al maxScore del batch.
    similarity: maxScore <= 1
      ? Math.round(score * 100)
      : Math.max(40, Math.min(98, Math.round((score / Math.max(1, maxScore)) * 80 + 18)))
  };
}

export async function POST(request: NextRequest) {
  try {
    const { query, locale = 'es', limit = 5 } = await request.json();

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    let searchResults: any[] = [];
    let searchMethod: 'vector' | 'text' = 'vector';

    // Try vector search if API key is available
    if (OPENROUTER_API_KEY && OPENROUTER_API_KEY !== '***' && OPENROUTER_API_KEY.length > 10) {
      try {
        const queryEmbedding = await generateEmbedding(query);

        const { data: tools, error } = await supabase.rpc('search_tools_by_embedding', {
          query_embedding: queryEmbedding,
          match_threshold: 0.65,
          match_count: limit
        });

        if (!error && tools && tools.length > 0) {
          const toolIds = tools.map((t: { id: string }) => t.id);

          const { data: fullTools } = await supabase
            .from('tools')
            .select(`
              id, name, slug, tagline,
              description, description_agentia, description_es,
              features, features_es, features_agentia,
              pros, pros_es, pros_agentia,
              cons, cons_es, cons_agentia, use_cases,
              pricing_type, price_monthly, price_yearly,
              logo_url, website_url, affiliate_url,
              category, is_featured, avg_rating,
              best_for, best_for_agentia
            `)
            .in('id', toolIds);

          searchResults = toolIds.map((id: string) => {
            const similarity = tools.find((t: { id: string }) => t.id === id)?.similarity || 0;
            const tool = fullTools?.find(t => t.id === id);
            if (!tool) return null;
            // similarity viene como cosine similarity (0..1). Lo pasamos tal cual como score.
            return formatTool({ tool, score: similarity, maxScore: 1 }, locale);
          }).filter(Boolean);
          searchMethod = 'vector';

          // Re-rank top results with Z.ai
          if (searchResults.length > 1) {
            try {
              const reranked = await rerankWithZai(query, searchResults, locale);
              searchResults = reranked;
            } catch (e) {
              console.log('Z.ai reranking failed, keeping original order');
            }
          }
        }
      } catch (vectorError: any) {
        console.log('Vector search failed, falling back to text:', vectorError.message);
      }
    }

    // Fallback to text search if vector search failed or returned no results
    if (searchResults.length === 0) {
      const fallback = await textSearch(query, limit, locale);
      searchResults = fallback.tools;
      searchMethod = fallback.method;
    }

    if (searchResults.length === 0) {
      return NextResponse.json({
        tools: [],
        message: locale === 'es'
          ? 'No se encontraron herramientas para tu búsqueda. Prueba con otros términos.'
          : 'No tools found for your search. Try different terms.',
        searchMethod
      });
    }

    return NextResponse.json({
      tools: searchResults,
      count: searchResults.length,
      query,
      searchMethod
    });

  } catch (err: any) {
    console.error('Recommend API error:', err);
    return NextResponse.json(
      { error: 'Internal server error', details: err.message },
      { status: 500 }
    );
  }
}

// Health check
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    endpoint: '/api/recommend',
    method: 'POST',
    body: { query: 'string', locale: 'es|en', limit: 1-20 }
  });
}
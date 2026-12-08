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
const Z_AI_API_KEY = process.env.Z_AI_API_KEY || '***REMOVED***';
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

// The vectors stored in `tools.embedding` are generated with BAAI/bge-m3 (1024 dims)
// — see scripts/embeddings/generate_local.py. A query MUST be embedded with the same
// model or the cosine similarity is meaningless. The local embedding service
// (agentia-embed/embed_server.py) exposes an OpenAI-compatible endpoint for that.
const EMBEDDING_API_BASE = process.env.EMBEDDING_API_BASE_URL || '';
const EMBEDDING_API_KEY = process.env.EMBEDDING_API_KEY || '';
const EMBEDDING_API_MODEL = process.env.EMBEDDING_API_MODEL || 'BAAI/bge-m3';

// =====================================================
// RATE LIMITING (Fase 1.D)
// =====================================================
// Limita requests por IP. Token bucket: 30 req/min por IP, ventana deslizante.
// En serverless esto se reinicia por instancia; suficiente para protegerse
// de abuso casual en producción.
const RATE_LIMIT_MAX = 30; // requests
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minuto
const rateLimitMap = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const arr = rateLimitMap.get(ip) || [];
  // Filtrar timestamps fuera de la ventana
  const recent = arr.filter(t => now - t < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    rateLimitMap.set(ip, recent); // update
    return true;
  }
  recent.push(now);
  rateLimitMap.set(ip, recent);
  return false;
}

// =====================================================
// RETRY CON BACKOFF EXPONENCIAL (Fase 1.C)
// =====================================================
// Para llamadas externas (OpenRouter, Z.ai). Si falla, reintenta con backoff.
// Max 3 intentos. Solo reintenta en errores transitorios (network, 5xx, 429).
type RetryOptions = { maxAttempts?: number; baseDelayMs?: number; maxDelayMs?: number };
async function retry<T>(fn: () => Promise<T>, opts: RetryOptions = {}): Promise<T> {
  const maxAttempts = opts.maxAttempts ?? 3;
  const baseDelay = opts.baseDelayMs ?? 500;
  const maxDelay = opts.maxDelayMs ?? 5000;
  let lastError: any;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (e: any) {
      lastError = e;
      const transient = e.code === 'ECONNRESET' || e.code === 'ETIMEDOUT' ||
                       /Missing Authentication|401|429|5\d\d/.test(e.message || '');
      if (!transient || attempt === maxAttempts) throw e;
      // Exponential backoff con jitter
      const delay = Math.min(maxDelay, baseDelay * Math.pow(2, attempt - 1)) + Math.random() * 200;
      await new Promise(r => setTimeout(r, delay));
    }
  }
  throw lastError;
}

// =====================================================
// CACHÉ LRU PARA EMBEDDINGS (Fase 1.A)
// =====================================================
// Evita recalcular embeddings para queries repetidas.
// Keys son (query_normalized, locale), values son embeddings.
// LRU con tamaño máximo para evitar crecimiento ilimitado en memoria.
const EMBEDDING_CACHE_MAX = 500; // ~500 queries únicas cacheadas
const embeddingCache = new Map<string, { emb: number[]; ts: number }>();

function cacheKey(query: string, locale: string): string {
  return `${locale}::${query.trim().toLowerCase()}`;
}

function getCachedEmbedding(query: string, locale: string): number[] | null {
  const key = cacheKey(query, locale);
  const entry = embeddingCache.get(key);
  if (!entry) return null;
  // Hit: move to end (LRU semantics)
  embeddingCache.delete(key);
  embeddingCache.set(key, entry);
  return entry.emb;
}

function setCachedEmbedding(query: string, locale: string, emb: number[]): void {
  const key = cacheKey(query, locale);
  if (embeddingCache.has(key)) embeddingCache.delete(key);
  embeddingCache.set(key, { emb, ts: Date.now() });
  // Evict oldest if over capacity
  if (embeddingCache.size > EMBEDDING_CACHE_MAX) {
    const firstKey = embeddingCache.keys().next().value;
    if (firstKey) embeddingCache.delete(firstKey);
  }
}

// =====================================================
// CACHÉ DE RESPUESTAS (Fase 1.B)
// =====================================================
// Cache full response (query, locale, limit) → {tools, searchMethod}
// TTL = 5 minutos. Mismo query → mismo resultado en ese intervalo.
const RESPONSE_CACHE_TTL_MS = 5 * 60 * 1000;
type CachedResponse = { tools: any[]; count: number; searchMethod: 'vector' | 'text'; ts: number };
const responseCache = new Map<string, CachedResponse>();

function getCachedResponse(query: string, locale: string, limit: number): CachedResponse | null {
  const key = `${locale}::${limit}::${query.trim().toLowerCase()}`;
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > RESPONSE_CACHE_TTL_MS) {
    responseCache.delete(key);
    return null;
  }
  return entry;
}

function setCachedResponse(query: string, locale: string, limit: number, value: Omit<CachedResponse, 'ts'>): void {
  const key = `${locale}::${limit}::${query.trim().toLowerCase()}`;
  responseCache.set(key, { ...value, ts: Date.now() });
}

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

// =====================================================
// QUERY EXPANSION CON SINÓNIMOS (Fase 2.A)
// =====================================================
// Para mejorar recall del text search: cuando el usuario menciona un
// término, expandimos a sinónimos comunes. Aplicado en advancedScoreTools.
const QUERY_SYNONYMS: Record<string, string[]> = {
  // Programming
  'python': ['python', 'py', 'programming', 'developer', 'code', 'scripting'],
  'javascript': ['javascript', 'js', 'typescript', 'web', 'frontend', 'node'],
  'código': ['code', 'coding', 'programming', 'developer', 'script'],
  // Media
  'imagen': ['image', 'picture', 'photo', 'graphic', 'illustration'],
  'video': ['video', 'clip', 'film', 'animation', 'movie'],
  'audio': ['audio', 'sound', 'voice', 'music', 'podcast', 'speech'],
  // Marketing
  'marketing': ['marketing', 'seo', 'social media', 'campaign', 'ads', 'content'],
  'seo': ['seo', 'search', 'optimization', 'ranking', 'serp'],
  // Productivity
  'automatizar': ['automate', 'automation', 'workflow', 'automat', 'automatizar', 'automatización'],
  'automatización': ['automation', 'automate', 'workflow'],
  // AI
  'ia': ['ai', 'artificial intelligence', 'ml', 'machine learning', 'gpt'],
  'inteligencia artificial': ['ai', 'artificial intelligence', 'ml'],
  'chatbot': ['chatbot', 'chat', 'bot', 'assistant', 'conversational'],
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

/**
 * Búsqueda vectorial en proceso (fallback de la RPC `search_tools_by_embedding`).
 *
 * Motivo: la RPC quedó rota con `search_path = ''` aplicado sobre una función
 * que referencia `tools` sin cualificar -> PostgreSQL devuelve 42P01
 * ("relation tools does not exist"). Este fallback calcula la similitud coseno
 * sobre los vectores almacenados, sin necesidad de DDL.
 *
 * Nota: lee `id` + `embedding` de `tools` vía PostgREST y compara en memoria.
 */
async function fallbackVectorSearch(queryEmbedding: number[], matchCount: number) {
  try {
    // PAGINACIÓN + LÍMITE DE TIEMPO: PostgREST corta en 1.000 filas por
    // defecto, y el catálogo completo (1.935 fichas x 1.024 dims ≈ 12,8 MB)
    // provoca FUNCTION_INVOCATION_TIMEOUT en Vercel.
    //
    // Sin el índice IVFFlat, esta ruta es un plan B caro. El plan A es la RPC
    // `search_tools_by_embedding` (ver scripts/embeddings/fix-search-functions.sql).
    const PAGE = 500;
    const MAX_PAGES = 4;          // 2.000 fichas como máximo
    const DEADLINE_MS = 8000;     // corte de seguridad: mejor una búsqueda
    const rows: any[] = [];       // parcial que texto que un 504
    const t0 = Date.now();

    for (let start = 0; start < MAX_PAGES * PAGE; start += PAGE) {
      if (Date.now() - t0 > DEADLINE_MS) {
        console.warn('[recommend] fallback: deadline alcanzado, búsqueda parcial');
        break;
      }
      const { data, error } = await supabase
        .from('tools')
        .select('id, embedding')
        .not('embedding', 'is', null)
        .range(start, start + PAGE - 1);

      if (error) {
        console.error('[recommend] fallback vector search failed:', error.message);
        break;
      }
      if (!data || data.length === 0) break;
      rows.push(...data);
      if (data.length < PAGE) break;
    }

    if (rows.length === 0) return [];

    const q = queryEmbedding;
    const qNorm = Math.sqrt(q.reduce((s, x) => s + x * x, 0)) || 1;

    const scored = rows.map((row) => {
      let emb = row.embedding;
      if (typeof emb === 'string') {
        try { emb = JSON.parse(emb); } catch { return null; }
      }
      if (!Array.isArray(emb) || emb.length === 0) return null;
      if (emb.length !== q.length) return null;

      let dot = 0, n = 0;
      for (let i = 0; i < emb.length; i++) {
        dot += emb[i] * q[i];
        n += emb[i] * emb[i];
      }
      const cosine = dot / ((Math.sqrt(n) || 1) * qNorm);
      return { id: row.id, similarity: cosine };
    }).filter(Boolean) as { id: string; similarity: number }[];

    scored.sort((a, b) => b.similarity - a.similarity);
    return scored.slice(0, matchCount);
  } catch (e: any) {
    console.error('[recommend] fallback vector search exception:', e?.message);
    return [];
  }
}

function generateEmbeddingRaw(text: string): Promise<number[]> {
  return new Promise((resolve, reject) => {
    // Priority 1: local/self-hosted embedding service (same model as the stored
    // vectors, no third-party quota, works with 0 OpenRouter credits).
    if (EMBEDDING_API_BASE) {
      const localPayload = JSON.stringify({
        model: EMBEDDING_API_MODEL,
        input: text,
        encoding_format: 'float',
        dimensions: 1024
      });
      const localUrl = `${EMBEDDING_API_BASE.replace(/\/$/, '')}/api/v1/embeddings`;
      const localReq = require('https').request(localUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // OBLIGATORIO: sin Content-Length explícito, Node usa
          // Transfer-Encoding: chunked y el servidor lee 0 bytes -> input
          // vacío -> el embedding corresponde a la cadena "" y todas las
          // consultas devuelven los mismos resultados.
          'Content-Length': Buffer.byteLength(localPayload),
          ...(EMBEDDING_API_KEY ? { 'Authorization': `Bearer ${EMBEDDING_API_KEY}` } : {})
        }
      }, (res: any) => {
        let body = '';
        res.on('data', (c: any) => body += c);
        res.on('end', () => {
          try {
            const parsed = JSON.parse(body);
            if (parsed.error) {
              console.error('[embeddings] local service error:', parsed.error);
              reject(new Error(parsed.error.message || 'local embedding failed'));
            } else {
              const emb = parsed.data?.[0]?.embedding;
              if (!emb) reject(new Error('No embedding in local response'));
              else resolve(emb.length === 1024 ? emb : emb.slice(0, 1024));
            }
          } catch (e) {
            reject(new Error(`Failed to parse local response: ${body.slice(0, 200)}`));
          }
        });
      });
      localReq.on('error', reject);
      localReq.write(localPayload);
      localReq.end();
      return;
    }

    // Priority 2: OpenRouter fallback (requires credits on the account).
    if (!OPENROUTER_API_KEY) {
      reject(new Error('OPENROUTER_API_KEY not configured'));
      return;
    }

    const data = JSON.stringify({
      model: EMBEDDING_MODEL,
      input: text,
      encoding_format: 'float',
      dimensions: 1024
    });

    const options = {
      hostname: 'openrouter.ai',
      port: 443,
      path: '/api/v1/embeddings',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'https://tools.agentia.click',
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
          reject(new Error(`Failed to parse response: ${body.slice(0, 200)}`));
        }
      });
    });

    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

/**
 * Generate embedding with caching + retry (Fase 1.A + 1.C).
 * Cache hits skip the network call entirely.
 */
async function generateEmbedding(text: string, locale = 'es'): Promise<number[]> {
  // 1. Try cache
  const cached = getCachedEmbedding(text, locale);
  if (cached) return cached;
  // 2. Call API with retry
  const emb = await retry(() => generateEmbeddingRaw(text), { maxAttempts: 3, baseDelayMs: 500 });
  // 3. Store in cache
  setCachedEmbedding(text, locale, emb);
  return emb;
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
        id, name, slug, tagline, tagline_es,
        description, description_agentia, description_es,
        features, features_es, features_agentia,
        pros, pros_es, pros_agentia,
        cons, cons_es, cons_agentia, use_cases,
        category, pricing_type, price_monthly, price_yearly,
        logo_url, website_url, affiliate_url, is_featured, avg_rating, api_available, upvotes,
        best_for, best_for_es, best_for_agentia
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
      id, name, slug, tagline, tagline_es,
      description, description_agentia, description_es,
      features, features_es, features_agentia,
      pros, pros_es, pros_agentia,
      cons, cons_es, cons_agentia, use_cases,
      category, pricing_type, price_monthly, price_yearly,
      logo_url, website_url, affiliate_url, is_featured, avg_rating, api_available, upvotes,
      best_for, best_for_es, best_for_agentia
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

  const results = scored.slice(0, limit).map(({ tool, score }) =>
    formatTool({ tool, score, maxScore, matchReasons: generateMatchReasons(tool, false, score, locale) }, locale)
  );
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
  // Expansión de sinónimos: por cada término original, añadimos sus sinónimos
  const expandedSynonyms: string[] = [];
  for (const term of [...searchTerms, ...normalizedTerms]) {
    if (QUERY_SYNONYMS[term]) {
      expandedSynonyms.push(...QUERY_SYNONYMS[term]);
    }
  }
  const allTerms = [...new Set([...searchTerms, ...normalizedTerms, ...englishMappings, ...expandedSynonyms])];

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

/**
 * Fase 3.A: Genera razones legibles por las que un tool fue recomendado.
 * Devuelve 1-3 razones cortas que el frontend puede mostrar al usuario.
 */
function generateMatchReasons(tool: any, isVector: boolean, score: number, locale: string): string[] {
  const reasons: string[] = [];
  const isEs = locale === 'es';

  // Categoría
  if (tool.category) {
    const catMap: Record<string, { es: string; en: string }> = {
      'writing': { es: 'especializada en generación de texto', en: 'specialized in text generation' },
      'image': { es: 'especializada en creación de imágenes', en: 'specialized in image creation' },
      'video': { es: 'especializada en producción de vídeo', en: 'specialized in video production' },
      'audio': { es: 'especializada en audio y voz', en: 'specialized in audio and voice' },
      'code': { es: 'asistente de programación', en: 'code assistant' },
      'chatbots': { es: 'chatbot conversacional', en: 'conversational chatbot' },
      'productivity': { es: 'herramienta de productividad', en: 'productivity tool' },
      'marketing': { es: 'orientada a marketing y SEO', en: 'marketing and SEO oriented' },
      'research': { es: 'orientada a investigación', en: 'research oriented' },
      'design': { es: 'herramienta de diseño', en: 'design tool' },
      'analytics': { es: 'herramienta de analítica', en: 'analytics tool' },
      'business': { es: 'orientada a negocio y ventas', en: 'business and sales oriented' },
    };
    const catReason = catMap[tool.category];
    if (catReason) reasons.push(isEs ? catReason.es : catReason.en);
  }

  // Pricing
  if (tool.pricing_type === 'free') {
    reasons.push(isEs ? 'disponible gratis' : 'available for free');
  } else if (tool.pricing_type === 'freemium') {
    reasons.push(isEs ? 'versión gratuita disponible' : 'free tier available');
  }

  // Rating
  if (tool.avg_rating && tool.avg_rating >= 4.5) {
    reasons.push(isEs ? `valoración alta (${tool.avg_rating.toFixed(1)}/5)` : `highly rated (${tool.avg_rating.toFixed(1)}/5)`);
  }

  // Featured
  if (tool.is_featured) {
    reasons.push(isEs ? 'destacada por el equipo' : 'editor\'s pick');
  }

  // API
  if (tool.api_available) {
    reasons.push(isEs ? 'con API disponible' : 'API available');
  }

  // Tipo de búsqueda
  if (isVector) {
    const simPct = Math.round(score * 100);
    reasons.push(isEs
      ? `${simPct}% de similitud semántica con tu búsqueda`
      : `${simPct}% semantic similarity to your query`);
  }

  // Limitar a 3 razones
  return reasons.slice(0, 3);
}

function formatTool({ tool, score, maxScore = 100, matchReasons }: { tool: any; score: number; maxScore?: number; matchReasons?: string[] }, locale: string) {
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
  const getTagline = (t: any) => {
    if (isSpanish) {
      if (looksLikeRealSpanish(t.tagline_es || '')) return t.tagline_es;
      return t.tagline || t.name;
    }
    return t.tagline || t.name;
  };

  const getBestFor = (t: any) => {
    if (isSpanish) {
      if (looksLikeRealSpanish(t.best_for_es || '')) return t.best_for_es;
      if (looksLikeRealSpanish(t.best_for_agentia || '')) return t.best_for_agentia;
      if (looksLikeRealSpanish(t.best_for || '')) return t.best_for;
      // Si todo falla, devolver vacío (no mostrar EN en español)
      return '';
    }
    return t.best_for_agentia || t.best_for || '';
  };

  return {
    id: tool.id,
    name: tool.name,
    slug: tool.slug,
    tagline: getTagline(tool),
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
    api_available: !!tool.api_available,
    upvotes: tool.upvotes ?? 0,
    website_url: tool.website_url,
    affiliate_url: tool.affiliate_url,
    category: tool.category,
    is_featured: tool.is_featured,
    rating: tool.avg_rating,
    // similarity: si maxScore es 1 (modo vector), mostrar el valor crudo (0..1) como %.
    // Si maxScore > 1 (modo text), calibrar relativo al maxScore del batch.
    similarity: maxScore <= 1
      ? Math.round(score * 100)
      : Math.max(40, Math.min(98, Math.round((score / Math.max(1, maxScore)) * 80 + 18))),
    // Fase 3.A: Score explicativo - razones por las que se recomienda
    match_reasons: matchReasons || []
  };
}

// Vercel Hobby limita a 10s por defecto; la búsqueda vectorial (RPC + fallback
// en proceso sobre 1.935 vectores) necesita margen.
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  let logStatus = 'ok';
  let logError: string | null = null;

  try {
    // 1. Parseo y validación
    const body = await request.json();
    const query = body.query;
    const locale = body.locale || 'es';
    const limit = body.limit || 5;

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    // 2. Rate limiting por IP (Fase 1.D)
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
              || request.headers.get('x-real-ip')
              || 'unknown';
    if (isRateLimited(ip)) {
      logStatus = 'rate_limited';
      return NextResponse.json(
        { error: 'Too many requests', retryAfter: 60 },
        { status: 429, headers: { 'Retry-After': '60' } }
      );
    }

    // 3. Cache de respuestas (Fase 1.B)
    const cached = getCachedResponse(query, locale, limit);
    if (cached) {
      return NextResponse.json({
        tools: cached.tools,
        count: cached.count,
        query,
        searchMethod: cached.searchMethod,
        cached: true
      });
    }

    let searchResults: any[] = [];
    let searchMethod: 'vector' | 'text' = 'vector';

    // 4. Try vector search si hay key O servicio local de embeddings
    const hasEmbeddingProvider = (EMBEDDING_API_BASE && EMBEDDING_API_BASE.length > 0) ||
      (OPENROUTER_API_KEY && OPENROUTER_API_KEY !== '***' && OPENROUTER_API_KEY.length > 10);
    if (hasEmbeddingProvider) {
      try {
        const queryEmbedding = await generateEmbedding(query, locale);

        const { data: tools, error } = await supabase.rpc('search_tools_by_embedding', {
          p_query_embedding: queryEmbedding,
          // bge-m3 con textos cortos da similitudes de ~0.50-0.70. Con 0.65
          // muchas consultas legítimas se quedaban sin resultados.
          p_match_threshold: 0.35,
          p_match_count: Math.max(limit * 3, 15)
        });

        let matchedTools: any[] | null = (tools as any[]) || null;
        let rpcSource = error ? 'fallback' : 'rpc';
        let rpcError = error ? error.message : null;

        // La RPC con un indice ivfflat (probes=1) puede devolver un subconjunto
        // pequeño y con un ranking degradado. Si llegan menos resultados de los
        // pedidos, se complementan con el calculo vectorial en proceso (exacto).
        if (!error && matchedTools && matchedTools.length < Math.max(3, limit)) {
          const fb = await fallbackVectorSearch(queryEmbedding, limit);
          if (fb && fb.length > matchedTools.length) {
            matchedTools = fb as any[];
            rpcSource = 'rpc+fallback';
            rpcError = null;
          }
        }

        // Si la RPC falla por un cambio en los nombres de los parámetros
        // (p. ej. la función viva usa `query_embedding` en vez de
        // `p_query_embedding`), se reintenta con los nombres legacy para no
        // depender de una migración aplicada en un momento concreto.
        if (error && /parameter|function .* does not exist|schema cache/i.test(error.message)) {
          const legacy = await supabase.rpc('search_tools_by_embedding', {
            query_embedding: queryEmbedding,
            match_threshold: 0.35,
            match_count: Math.max(limit * 3, 15)
          });
          if (!legacy.error && legacy.data && legacy.data.length > 0) {
            matchedTools = legacy.data as any[];
            (rpcSource as any) = 'rpc';
            (rpcError as any) = null;
          }
        }

        // Fallback: the RPC is broken when `search_path = ''` is applied to a
        // function referencing an unqualified `tools` (42P01). Instead of waiting
        // for the SQL fix, compute the cosine similarity in-process over the
        // stored vectors. Same math, no DDL required.
        if (error || !matchedTools || matchedTools.length === 0) {
          if (error) console.error('[recommend] RPC vector search failed, using in-process fallback:', error.message);
          matchedTools = await fallbackVectorSearch(queryEmbedding, limit);
        }

        // Diagnóstico: permite ver en producción con qué vector y contra qué
        // fuente se calcularon los resultados.
        (globalThis as any).__vecDebug = {
          source: rpcSource,
          rpcError,
          dims: queryEmbedding?.length ?? 0,
          first3: Array.isArray(queryEmbedding) ? queryEmbedding.slice(0, 3).map((x: any) => Number(x?.toFixed?.(5) ?? x)) : null,
          matched: matchedTools?.length ?? 0,
          sims: (matchedTools || []).slice(0, 5).map((t: any) => Number(Number(t?.similarity ?? 0).toFixed(4)))
        };
        if (matchedTools && matchedTools.length > 0) {
          const toolIds = matchedTools.map((t: { id: string }) => t.id);

          const { data: fullTools } = await supabase
            .from('tools')
            .select(`
              id, name, slug, tagline, tagline_es,
              description, description_agentia, description_es,
              features, features_es, features_agentia,
              pros, pros_es, pros_agentia,
              cons, cons_es, cons_agentia, use_cases,
              pricing_type, price_monthly, price_yearly,
              logo_url, website_url, affiliate_url, api_available, upvotes,
              category, is_featured, avg_rating,
              best_for, best_for_es, best_for_agentia
            `)
            .in('id', toolIds);

          searchResults = toolIds.map((id: string) => {
            // Use `matchedTools` (RPC result OR in-process fallback) so the
            // similarity is not silently 0 when the RPC is unavailable.
            const similarity = matchedTools?.find((t: { id: string }) => t.id === id)?.similarity || 0;
            const tool = fullTools?.find(t => t.id === id);
            if (!tool) return null;
            // similarity viene como cosine similarity (0..1). Lo pasamos tal cual como score.
            return formatTool({
              tool,
              score: similarity,
              maxScore: 1,
              matchReasons: generateMatchReasons(tool, true, similarity, locale)
            }, locale);
          }).filter(Boolean);
          searchMethod = 'vector';

          // Re-rank top results with Z.ai
          if (searchResults.length > 1) {
            try {
              const reranked = await rerankWithZai(query, searchResults, locale);
              searchResults = reranked;
            } catch (e) {
              // Z.ai fallback silencioso
            }
          }
        }
      } catch (vectorError: any) {
        logError = `vector: ${vectorError.message}`;
        // Vector search failed, will fall back to text
      }
    }

    // 5. Fallback text search
    if (searchResults.length === 0) {
      const fallback = await textSearch(query, limit, locale);
      searchResults = fallback.tools;
      searchMethod = fallback.method;
    }

    if (searchResults.length === 0) {
      // Sugerencias cuando no hay resultados (Fase 2.E)
      const suggestions = await getSuggestionQueries(query, locale);
      logStatus = 'no_results';
      return NextResponse.json({
        tools: [],
        suggestions,
        message: locale === 'es'
          ? 'No se encontraron herramientas para tu búsqueda. Prueba con otros términos.'
          : 'No tools found for your search. Try different terms.',
        searchMethod
      });
    }

    // 6. Cache de respuesta (5 min TTL)
    setCachedResponse(query, locale, limit, {
      tools: searchResults,
      count: searchResults.length,
      searchMethod
    });

    return NextResponse.json({
      tools: searchResults,
      count: searchResults.length,
      query,
      searchMethod,
      // Diagnóstico opt-in: ?debug=1
      ...(body.debug ? { debug: (globalThis as any).__vecDebug ?? null } : {})
    });

  } catch (err: any) {
    logStatus = 'error';
    logError = err.message;
    console.error('[recommend] API error:', err);
    return NextResponse.json(
      { error: 'Internal server error', details: err.message },
      { status: 500 }
    );
  } finally {
    // Logging estructurado (Fase 1.E) - no bloquea el response
    const ms = Date.now() - startTime;
    if (process.env.NODE_ENV !== 'production' || Math.random() < 0.1) {
      console.log(`[recommend] ${logStatus} ${ms}ms${logError ? ' err=' + logError : ''}`);
    }
  }
}

/**
 * Sugerencias de queries alternativas (Fase 2.E).
 * Si no hay resultados, devuelve queries populares relacionadas.
 */
async function getSuggestionQueries(originalQuery: string, locale: string): Promise<string[]> {
  const popular = locale === 'es'
    ? ['chatbot', 'crear imágenes', 'escribir código', 'marketing', 'video editing', 'traductor']
    : ['chatbot', 'AI image generator', 'code assistant', 'marketing automation', 'video editor', 'translator'];
  // Solo devolvemos las 3 primeras como sugerencias
  return popular.slice(0, 3);
}

// Health check
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const mode = url.searchParams.get('mode');

  // Fase 3.C: Trending tools
  if (mode === 'trending') {
    try {
      const { data: tools, error } = await supabase
        .from('tools')
        .select('id, name, slug, tagline, category, pricing_type, price_monthly, logo_url, website_url, is_featured, avg_rating')
        .order('avg_rating', { ascending: false })
        .limit(8);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({ trending: tools || [], mode: 'trending' });
    } catch (e: any) {
      return NextResponse.json({ error: e.message }, { status: 500 });
    }
  }

  // Default: health check
  return NextResponse.json({
    status: 'ok',
    endpoint: '/api/recommend',
    method: 'POST',
    body: { query: 'string', locale: 'es|en', limit: '1-20' },
    trending: 'GET ?mode=trending → top tools'
  });
}
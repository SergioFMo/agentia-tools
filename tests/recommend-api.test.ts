/**
 * Live API tests for POST /api/recommend.
 *
 * These tests talk to a REAL instance of the app that must already be running;
 * the suite never starts a server.
 *
 *   BASE_URL=http://localhost:3100 npx playwright test --grep @live
 *
 * The route has three degradation levels:
 *   1. local self-hosted embeddings (BAAI/bge-m3, 1024 dims) + Supabase RPC
 *   2. OpenRouter remote embeddings
 *   3. textual search (textSearch())
 *
 * `debug: true` in the request body exposes which path ran (`debug.source`,
 * `debug.dims`, `debug.matched`), which is what lets these tests tell a
 * vector search apart from a textual fallback without guessing.
 */
import { test, expect } from '@playwright/test';
import { requestWithRetry } from './helpers/rate-limit';

const BASE = process.env.BASE_URL ?? 'http://localhost:3100';

/** Set to "1" when the server under test has NO embedding provider (text mode). */
const EXPECT_TEXT_SEARCH = process.env.RECOMMEND_EXPECT_TEXT === '1';

interface RecommendTool {
  id: string;
  name: string;
  match_reasons: string[];
  similarity: number;
}

interface RecommendResponse {
  tools: RecommendTool[];
  count: number;
  query?: string;
  searchMethod: 'vector' | 'text';
  cached?: boolean;
  suggestions?: string[];
  debug?: {
    source: string;
    rpcError: string | null;
    dims: number;
    matched: number;
    sims: number[];
  } | null;
}

/**
 * POST /api/recommend with a retry that waits out the 429 rate-limit window.
 *
 * The route rate-limits to 30 requests/minute per IP, so a consecutive run of
 * the suite can hit the limit. The shared helper honours `Retry-After`.
 */
async function postRecommend(
  request: import('@playwright/test').APIRequestContext,
  data: Record<string, unknown>,
): Promise<{ status: number; body: RecommendResponse }> {
  // The shared helper waits out the 429 rate-limit window (up to three
  // attempts, honouring Retry-After) instead of retrying only once.
  const { status, body } = await requestWithRetry(request, `${BASE}/api/recommend`, { data });
  return { status, body: body as RecommendResponse };
}

test.describe('/api/recommend (live API)', () => {
  // The route may need up to a minute to answer once the rate limit kicks in.
  test.setTimeout(120_000);

  test('responds 200 with a well formed payload', { tag: '@live' }, async ({ request }) => {
    const { status, body } = await postRecommend(request, { query: 'AI image generator', locale: 'en', limit: 3 });

    expect(status).toBe(200);
    expect(Array.isArray(body.tools)).toBe(true);
    expect(body.count).toBe(body.tools.length);
    expect(body.query).toBe('AI image generator');
    expect(['vector', 'text']).toContain(body.searchMethod);
    expect(body.tools.length).toBeGreaterThan(0);
    expect(body.tools.length).toBeLessThanOrEqual(3);
  });

  test('performs a vector search with a 1024-dimension query embedding', { tag: '@live' }, async ({ request }) => {
    const { status, body } = await postRecommend(request, {
      query: 'video editor AI',
      locale: 'en',
      limit: 5,
      debug: true,
    });

    expect(status).toBe(200);

    // `debug` is only present when the vector branch actually ran.
    const debug = body.debug;
    if (!debug) {
      test.skip(true, 'the server has no embedding provider configured → the vector path cannot run');
      return;
    }

    expect(debug.dims).toBe(1024);
    expect(['rpc', 'fallback', 'rpc+fallback']).toContain(debug.source);
    expect(debug.matched).toBeGreaterThanOrEqual(0);

    // When the vector path produced matches the response must say so.
    if (debug.matched > 0) {
      expect(body.searchMethod).toBe('vector');
      for (const tool of body.tools) {
        expect(tool.similarity).toBeGreaterThan(0);
        expect(tool.similarity).toBeLessThanOrEqual(100);
      }
    }
  });

  test('different queries return different tools', { tag: '@live' }, async ({ request }) => {
    // Regression for the chunked-body bug: every query used to be embedded as
    // the empty string, so ALL of them returned the same 5 tools.
    const first = await postRecommend(request, { query: 'AI image generator', locale: 'en', limit: 5 });
    const second = await postRecommend(request, { query: 'video editor', locale: 'en', limit: 5 });

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(first.body.tools.length).toBeGreaterThan(0);
    expect(second.body.tools.length).toBeGreaterThan(0);

    const firstIds = first.body.tools.map((tool) => tool.id).sort();
    const secondIds = second.body.tools.map((tool) => tool.id).sort();

    expect(firstIds).not.toEqual(secondIds);
  });

  test('returns match_reasons for the recommended tools', { tag: '@live' }, async ({ request }) => {
    const { status, body } = await postRecommend(request, { query: 'chatbot customer support', locale: 'en', limit: 3 });

    expect(status).toBe(200);
    expect(body.tools.length).toBeGreaterThan(0);

    for (const tool of body.tools) {
      expect(Array.isArray(tool.match_reasons)).toBe(true);
      for (const reason of tool.match_reasons) {
        expect(typeof reason).toBe('string');
        expect(reason.length).toBeGreaterThan(0);
      }
    }

    // At least one tool must explain why it was recommended.
    expect(body.tools.some((tool) => tool.match_reasons.length > 0)).toBe(true);
  });

  test('degrades to the textual search instead of failing', { tag: '@live' }, async ({ request }) => {
    const { status, body } = await postRecommend(request, {
      query: 'chatbot customer support',
      locale: 'en',
      limit: 3,
      debug: true,
    });

    expect(status).toBe(200);
    expect(['vector', 'text']).toContain(body.searchMethod);

    if (EXPECT_TEXT_SEARCH) {
      expect(body.searchMethod).toBe('text');
    }

    // No embedding provider → the route must have fallen back to textSearch().
    if (!body.debug) {
      expect(body.searchMethod).toBe('text');
    }


    // Degraded or not, the payload stays usable.
    expect(body.tools.length).toBeGreaterThan(0);
    for (const tool of body.tools) {
      expect(Array.isArray(tool.match_reasons)).toBe(true);
      expect(tool.similarity).toBeGreaterThanOrEqual(0);
      expect(tool.similarity).toBeLessThanOrEqual(100);
    }
  });

  test('never answers 5xx, even for a query that matches nothing', { tag: '@live' }, async ({ request }) => {
    const { status, body } = await postRecommend(request, {
      query: 'zzqqxx nonsense gibberish 4711',
      locale: 'en',
      limit: 3,
    });

    expect(status).toBe(200);
    expect(Array.isArray(body.tools)).toBe(true);
    if (body.tools.length === 0) {
      // The "no results" payload has no `count`, it offers suggestions instead.
      expect(Array.isArray(body.suggestions)).toBe(true);
    } else {
      expect(body.count).toBe(body.tools.length);
    }
  });

  test('exposes diagnostics only when debug is requested', { tag: '@live' }, async ({ request }) => {
    const withDebug = await postRecommend(request, { query: 'marketing automation', locale: 'en', limit: 2, debug: true });
    expect(withDebug.status).toBe(200);
    if (withDebug.body.debug) {
      expect(withDebug.body.debug.dims).toBe(1024);
      expect(Array.isArray(withDebug.body.debug.sims)).toBe(true);
    }

    const withoutDebug = await postRecommend(request, { query: 'marketing automation', locale: 'en', limit: 2 });
    expect(withoutDebug.status).toBe(200);
    expect('debug' in withoutDebug.body).toBe(false);
  });

  test('rejects a request without a query', { tag: '@live' }, async ({ request }) => {
    const res = await request.post(`${BASE}/api/recommend`, { data: { locale: 'es' } });
    expect(res.status()).toBe(400);
  });

  test('returns the trending tools', { tag: '@live' }, async ({ request }) => {
    const res = await request.get(`${BASE}/api/recommend?mode=trending`);
    expect(res.status()).toBe(200);
    const body = (await res.json()) as { trending: unknown[]; mode?: string };
    expect(Array.isArray(body.trending)).toBe(true);
    expect(body.trending.length).toBeGreaterThan(0);
  });
});

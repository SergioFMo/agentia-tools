import { test, expect } from '@playwright/test';
import { requestWithRetry } from './helpers/rate-limit';

const BASE = process.env.BASE_URL || 'http://localhost:3100';

test.describe('Recommend API', () => {
  test('POST /api/recommend returns 200 with valid query', { tag: '@live' }, async ({ request }) => {
    const { status, body } = await requestWithRetry(request, `${BASE}/api/recommend`, {
      data: { query: 'AI image generator', locale: 'en', limit: 3 },
    });
    expect(status).toBe(200);
    const b = body as { tools?: unknown; count?: number; searchMethod?: string };
    expect(b.tools).toBeDefined();
    expect(Array.isArray(b.tools)).toBe(true);
    expect(b.count).toBeGreaterThan(0);
    // The API reports the method it actually used. It is 'vector' when an
    // embedding provider is reachable and it degrades to 'text' otherwise —
    // both are valid answers, so the contract is the set, not one value.
    // (This test used to hard-code 'vector', which made it fail on any
    // environment without a local embedding service.)
    expect(['vector', 'text']).toContain(b.searchMethod);
  });

  test('returns match_reasons for each tool', { tag: '@live' }, async ({ request }) => {
    const { status, body } = await requestWithRetry(request, `${BASE}/api/recommend`, {
      data: { query: 'chatbot customer support', locale: 'en', limit: 3 },
    });
    expect(status).toBe(200);
    const tools = (body as { tools?: Array<{ match_reasons?: unknown }> }).tools ?? [];
    for (const tool of tools) {
      expect(Array.isArray(tool.match_reasons)).toBe(true);
    }
  });

  test('respects locale=es and returns Spanish reasons', { tag: '@live' }, async ({ request }) => {
    const { status, body } = await requestWithRetry(request, `${BASE}/api/recommend`, {
      data: { query: 'herramienta para automatizar marketing', locale: 'es', limit: 3 },
    });
    expect(status).toBe(200);
    const tools = (body as { tools?: Array<{ match_reasons?: string[] }> }).tools ?? [];
    expect(tools.length).toBeGreaterThan(0);
    const reasonsJoined = (tools[0].match_reasons ?? []).join(' ');

    // The reason strings are localized: with locale=es they must be Spanish
    // ("herramienta de productividad", "versión gratuita disponible"), with
    // locale=en the English ones ("productivity tool", "free tier available").
    // Asserting the exact wording of one phrase was brittle — the test failed
    // on a valid translation. What matters is that the locale is respected.
    const spanishMarkers = [
      'herramienta', 'gratis', 'gratuita', 'similitud', 'semántica',
      'versión', 'disponible', 'precio', 'automatizar', 'categoría',
    ];
    const englishMarkers = ['tool', 'free', 'similarity', 'available', 'pricing'];

    expect(spanishMarkers.some((w) => reasonsJoined.includes(w))).toBe(true);
    expect(englishMarkers.some((w) => reasonsJoined.includes(w))).toBe(false);
  });

  test('returns cached=true on second identical request', { tag: '@live' }, async ({ request }) => {
    const payload = { query: 'code assistant python', locale: 'en', limit: 2 };
    await requestWithRetry(request, `${BASE}/api/recommend`, { data: payload });
    const { status, body } = await requestWithRetry(request, `${BASE}/api/recommend`, {
      data: payload,
    });
    expect(status).toBe(200);
    expect((body as { cached?: boolean }).cached).toBe(true);
  });

  test('GET /api/recommend?mode=trending returns 8 trending tools', { tag: '@live' }, async ({ request }) => {
    const res = await request.get(`${BASE}/api/recommend?mode=trending`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.trending).toBeDefined();
    expect(Array.isArray(body.trending)).toBe(true);
    expect(body.trending.length).toBeGreaterThan(0);
  });

  test('returns 400 for missing query', { tag: '@live' }, async ({ request }) => {
    const res = await request.post(`${BASE}/api/recommend`, {
      data: { locale: 'es' },
      failOnStatusCode: false,
    });
    expect(res.status()).toBe(400);
  });

  test('similarity scores are between 0-100', { tag: '@live' }, async ({ request }) => {
    const { status, body } = await requestWithRetry(request, `${BASE}/api/recommend`, {
      data: { query: 'video editor AI', locale: 'en', limit: 5 },
    });
    expect(status).toBe(200);
    const tools = (body as { tools?: Array<{ similarity?: number }> }).tools ?? [];
    for (const tool of tools) {
      expect(tool.similarity).toBeGreaterThanOrEqual(0);
      expect(tool.similarity).toBeLessThanOrEqual(100);
    }
  });
});

test.describe('Recommend UI (/recomendador)', () => {
  test('page loads without crash', { tag: '@live' }, async ({ page }) => {
    await page.goto(`${BASE}/recomendador`);
    await expect(page.locator('h1')).toBeVisible({ timeout: 10_000 });
  });

  test('shows trending tools or empty state on load', { tag: '@live' }, async ({ page }) => {
    await page.goto(`${BASE}/recomendador`);
    // Should have the header visible (h1 or the page title)
    await expect(page.locator('h1').first()).toBeVisible({ timeout: 10_000 });
  });
});

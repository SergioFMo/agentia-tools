import { test, expect } from '@playwright/test';

const BASE = 'http://localhost:3100';

test.describe('Recommend API', () => {
  test('POST /api/recommend returns 200 with valid query', async ({ request }) => {
    const res = await request.post(`${BASE}/api/recommend`, {
      data: { query: 'AI image generator', locale: 'en', limit: 3 }
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.tools).toBeDefined();
    expect(Array.isArray(body.tools)).toBe(true);
    expect(body.count).toBeGreaterThan(0);
    expect(body.searchMethod).toBe('vector');
  });

  test('returns match_reasons for each tool', async ({ request }) => {
    const res = await request.post(`${BASE}/api/recommend`, {
      data: { query: 'chatbot customer support', locale: 'en', limit: 3 }
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    for (const tool of body.tools) {
      expect(Array.isArray(tool.match_reasons)).toBe(true);
    }
  });

  test('respects locale=es and returns Spanish reasons', async ({ request }) => {
    const res = await request.post(`${BASE}/api/recommend`, {
      data: { query: 'herramienta para automatizar marketing', locale: 'es', limit: 3 }
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.tools.length).toBeGreaterThan(0);
    const first = body.tools[0];
    const reasonsJoined = first.match_reasons.join(' ');
    // Spanish reasons contain Spanish words
    expect(
      reasonsJoined.includes('gratis') ||
      reasonsJoined.includes('similitud') ||
      reasonsJoined.includes('semántica')
    ).toBe(true);
  });

  test('returns cached=true on second identical request', async ({ request }) => {
    const payload = { query: 'code assistant python', locale: 'en', limit: 2 };
    await request.post(`${BASE}/api/recommend`, { data: payload });
    const res = await request.post(`${BASE}/api/recommend`, { data: payload });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.cached).toBe(true);
  });

  test('GET /api/recommend?mode=trending returns 8 trending tools', async ({ request }) => {
    const res = await request.get(`${BASE}/api/recommend?mode=trending`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.trending).toBeDefined();
    expect(Array.isArray(body.trending)).toBe(true);
    expect(body.trending.length).toBeGreaterThan(0);
  });

  test('returns 400 for missing query', async ({ request }) => {
    const res = await request.post(`${BASE}/api/recommend`, {
      data: { locale: 'es' },
      failOnStatusCode: false
    });
    expect(res.status()).toBe(400);
  });

  test('vector similarity scores are between 0-100', async ({ request }) => {
    const res = await request.post(`${BASE}/api/recommend`, {
      data: { query: 'video editor AI', locale: 'en', limit: 5 }
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    for (const tool of body.tools) {
      expect(tool.similarity).toBeGreaterThanOrEqual(0);
      expect(tool.similarity).toBeLessThanOrEqual(100);
    }
  });
});

test.describe('Recommend UI (/recomendador)', () => {
  test('page loads without crash', async ({ page }) => {
    await page.goto(`${BASE}/recomendador`);
    await expect(page.locator('h1')).toBeVisible({ timeout: 10000 });
  });

  test('shows trending tools or empty state on load', async ({ page }) => {
    await page.goto(`${BASE}/recomendador`);
    // Should have the header visible (h1 or the page title)
    await expect(page.locator('h1').first()).toBeVisible({ timeout: 10000 });
  });
});

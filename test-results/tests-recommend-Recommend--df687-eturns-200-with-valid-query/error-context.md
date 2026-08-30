# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests/recommend.test.ts >> Recommend API >> POST /api/recommend returns 200 with valid query
- Location: tests/recommend.test.ts:6:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: "vector"
Received: "text"
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | const BASE = 'http://localhost:3100';
  4  | 
  5  | test.describe('Recommend API', () => {
  6  |   test('POST /api/recommend returns 200 with valid query', async ({ request }) => {
  7  |     const res = await request.post(`${BASE}/api/recommend`, {
  8  |       data: { query: 'AI image generator', locale: 'en', limit: 3 }
  9  |     });
  10 |     expect(res.status()).toBe(200);
  11 |     const body = await res.json();
  12 |     expect(body.tools).toBeDefined();
  13 |     expect(Array.isArray(body.tools)).toBe(true);
  14 |     expect(body.count).toBeGreaterThan(0);
> 15 |     expect(body.searchMethod).toBe('vector');
     |                               ^ Error: expect(received).toBe(expected) // Object.is equality
  16 |   });
  17 | 
  18 |   test('returns match_reasons for each tool', async ({ request }) => {
  19 |     const res = await request.post(`${BASE}/api/recommend`, {
  20 |       data: { query: 'chatbot customer support', locale: 'en', limit: 3 }
  21 |     });
  22 |     expect(res.status()).toBe(200);
  23 |     const body = await res.json();
  24 |     for (const tool of body.tools) {
  25 |       expect(Array.isArray(tool.match_reasons)).toBe(true);
  26 |     }
  27 |   });
  28 | 
  29 |   test('respects locale=es and returns Spanish reasons', async ({ request }) => {
  30 |     const res = await request.post(`${BASE}/api/recommend`, {
  31 |       data: { query: 'herramienta para automatizar marketing', locale: 'es', limit: 3 }
  32 |     });
  33 |     expect(res.status()).toBe(200);
  34 |     const body = await res.json();
  35 |     expect(body.tools.length).toBeGreaterThan(0);
  36 |     const first = body.tools[0];
  37 |     const reasonsJoined = first.match_reasons.join(' ');
  38 |     // Spanish reasons contain Spanish words
  39 |     expect(
  40 |       reasonsJoined.includes('gratis') ||
  41 |       reasonsJoined.includes('similitud') ||
  42 |       reasonsJoined.includes('semántica')
  43 |     ).toBe(true);
  44 |   });
  45 | 
  46 |   test('returns cached=true on second identical request', async ({ request }) => {
  47 |     const payload = { query: 'code assistant python', locale: 'en', limit: 2 };
  48 |     await request.post(`${BASE}/api/recommend`, { data: payload });
  49 |     const res = await request.post(`${BASE}/api/recommend`, { data: payload });
  50 |     expect(res.status()).toBe(200);
  51 |     const body = await res.json();
  52 |     expect(body.cached).toBe(true);
  53 |   });
  54 | 
  55 |   test('GET /api/recommend?mode=trending returns 8 trending tools', async ({ request }) => {
  56 |     const res = await request.get(`${BASE}/api/recommend?mode=trending`);
  57 |     expect(res.status()).toBe(200);
  58 |     const body = await res.json();
  59 |     expect(body.trending).toBeDefined();
  60 |     expect(Array.isArray(body.trending)).toBe(true);
  61 |     expect(body.trending.length).toBeGreaterThan(0);
  62 |   });
  63 | 
  64 |   test('returns 400 for missing query', async ({ request }) => {
  65 |     const res = await request.post(`${BASE}/api/recommend`, {
  66 |       data: { locale: 'es' },
  67 |       failOnStatusCode: false
  68 |     });
  69 |     expect(res.status()).toBe(400);
  70 |   });
  71 | 
  72 |   test('vector similarity scores are between 0-100', async ({ request }) => {
  73 |     const res = await request.post(`${BASE}/api/recommend`, {
  74 |       data: { query: 'video editor AI', locale: 'en', limit: 5 }
  75 |     });
  76 |     expect(res.status()).toBe(200);
  77 |     const body = await res.json();
  78 |     for (const tool of body.tools) {
  79 |       expect(tool.similarity).toBeGreaterThanOrEqual(0);
  80 |       expect(tool.similarity).toBeLessThanOrEqual(100);
  81 |     }
  82 |   });
  83 | });
  84 | 
  85 | test.describe('Recommend UI (/recomendador)', () => {
  86 |   test('page loads without crash', async ({ page }) => {
  87 |     await page.goto(`${BASE}/recomendador`);
  88 |     await expect(page.locator('h1')).toBeVisible({ timeout: 10000 });
  89 |   });
  90 | 
  91 |   test('shows trending tools or empty state on load', async ({ page }) => {
  92 |     await page.goto(`${BASE}/recomendador`);
  93 |     // Should have the header visible (h1 or the page title)
  94 |     await expect(page.locator('h1').first()).toBeVisible({ timeout: 10000 });
  95 |   });
  96 | });
  97 | 
```
/**
 * Catalog pagination tests.
 *
 * Regression: the tool counter used to be frozen at 2000 because the query
 * only asked for `range(0,999)` + `range(1000,1999)`. Everything beyond
 * position 2000 was invisible (the catalog has 2.045+ rows and grows every
 * day). The fix loops over batches of 1000 until the catalog is exhausted.
 *
 * The unit test runs the REAL `getTools()` from
 * src/app/(main)/herramientas/page.tsx against a fake Supabase client, so it
 * observes exactly which `.range()` windows are requested.
 */
import { test, expect } from '@playwright/test';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { createFakeSupabase, loadCatalogFetcher, repoRootFromTestInfo } from './helpers/source-harness';

const BASE = process.env.BASE_URL ?? 'http://localhost:3100';

/** Current size of the `tools` table (2.045 rows, growing every day). */
const CATALOG_SIZE = 2045;

test.describe('Catalog pagination', () => {
  test('requests the whole catalog in batches, not only the first 2000 rows', { tag: '@unit' }, async ({}, testInfo) => {
    const root = repoRootFromTestInfo(testInfo);
    const fake = createFakeSupabase(CATALOG_SIZE);
    const getTools = loadCatalogFetcher(root, fake);

    const tools = await getTools();

    // Every row of the catalog is returned.
    expect(tools).toHaveLength(CATALOG_SIZE);
    expect(tools.length).toBeGreaterThan(2000);

    // The rows beyond position 2000 are really there.
    expect(tools[CATALOG_SIZE - 1]?.id).toBe(`tool-${String(CATALOG_SIZE - 1).padStart(4, '0')}`);
    expect(tools.some((tool) => tool.id === 'tool-2000')).toBe(true);

    // The rows are requested in contiguous, ascending windows of 1000.
    const ranges = fake.calls.flatMap((call) => call.ranges);
    expect(ranges.length).toBeGreaterThanOrEqual(3);
    expect(ranges[0]).toEqual([0, 999]);
    expect(ranges[1]).toEqual([1000, 1999]);
    expect(ranges[2]).toEqual([2000, 2999]);

    for (let i = 1; i < ranges.length; i++) {
      expect(ranges[i][0]).toBe(ranges[i - 1][1] + 1);
    }

    // The loop stops on the first partial batch (end of the catalog).
    const last = ranges[ranges.length - 1];
    expect(last[0]).toBe(2000);
    expect(last[1]).toBe(2999);
  });

  test('stops paginating as soon as a batch comes back empty', { tag: '@unit' }, async ({}, testInfo) => {
    const root = repoRootFromTestInfo(testInfo);
    // A catalog that ends exactly on a batch boundary.
    const fake = createFakeSupabase(2000);
    const getTools = loadCatalogFetcher(root, fake);

    const tools = await getTools();

    expect(tools).toHaveLength(2000);
    const ranges = fake.calls.flatMap((call) => call.ranges);
    expect(ranges).toEqual([
      [0, 999],
      [1000, 1999],
      [2000, 2999],
    ]);
  });

  test('source guard: the catalog query is not frozen at two fixed ranges', { tag: '@unit' }, async ({}, testInfo) => {
    const root = repoRootFromTestInfo(testInfo);
    const source = fs.readFileSync(path.join(root, 'src/app/(main)/herramientas/page.tsx'), 'utf8');

    // The historical bug: two hardcoded windows covering only the first 2000 rows.
    expect(source).not.toContain('.range(1000, 1999)');
    expect(source).toContain('.range(');
    expect(source).toMatch(/for\s*\(/);
  });

  // Regression test for the unstable ordering. The catalog is sorted by
  // `is_featured` and `avg_rating`, and neither is unique: rows sharing a
  // rating could land on either side of a page boundary, so a row was
  // returned twice while another was skipped entirely (2.045 rows in, 1.809
  // unique ids out). The final `id` sort key — the primary key — makes the
  // ordering total and the pagination lossless.
  test('the catalog ordering is total, so no row is duplicated or skipped', { tag: '@unit' }, async ({}, testInfo) => {
    const root = repoRootFromTestInfo(testInfo);
    const source = fs.readFileSync(path.join(root, 'src/app/(main)/herramientas/page.tsx'), 'utf8');

    const orders = [...source.matchAll(/\.order\('([^']+)'/g)].map((m) => m[1]);
    expect(orders.length).toBeGreaterThanOrEqual(2);
    // The last sort key must be the primary key: unique, therefore total.
    expect(orders[orders.length - 1]).toBe('id');
  });

  test('the listing page shows the whole catalog, not 2000 tools', { tag: '@live' }, async ({ page }) => {
    await page.goto(`${BASE}/herramientas`);

    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible({ timeout: 30_000 });

    // The heading renders "Herramientas (2045)".
    const text = (await heading.textContent()) ?? '';
    const digits = text.replace(/[^\d]/g, '');
    const count = Number(digits);

    expect(Number.isFinite(count)).toBe(true);
    expect(count).toBeGreaterThan(2000);
  });

  test.describe('/api/tools returns the whole catalogue', () => {
    // src/app/api/tools/route.ts used to ask for range(0,999)+range(1000,1999),
    // so that endpoint was capped at 2,000 rows — the same cap the listing
    // page had before it was fixed. It now loops until a batch comes back
    // short, and this test guards that behaviour.
    test('GET /api/tools returns the whole catalog', { tag: '@live' }, async ({ request }) => {
      const res = await request.get(`${BASE}/api/tools`);
      expect(res.status()).toBe(200);

      const tools = (await res.json()) as Array<{ id: string }>;
      expect(Array.isArray(tools)).toBe(true);
      expect(tools.length).toBeGreaterThan(2000);

      // The historical data bug: with a non-deterministic ORDER BY, rows were
      // returned twice and others were skipped, so the endpoint answered
      // 2.045 rows containing only 1.809 distinct ids. Every row must be
      // present exactly once.
      const ids = tools.map((t) => t.id);
      expect(new Set(ids).size).toBe(ids.length);
    });
  });
});

import type { APIRequestContext } from '@playwright/test';

/**
 * Rate-limit helper for the @live tests.
 *
 * `/api/recommend` is protected by a per-IP rate limit (30 requests per
 * minute). The suite issues more than 30 requests, so a run that fires them
 * all inside one minute receives `429 Too Many Requests` — which is the API
 * behaving correctly, not a defect under test.
 *
 * Rather than asserting on a 429 (which would make the suite depend on the
 * limit being hit) the tests wait for the window to reopen and then retry.
 * The wait is bounded: if the server never stops rate limiting, the test
 * fails with the real error instead of hanging.
 */

/** Window the server enforces, plus a small safety margin. */
const WINDOW_MS = 61_000;

/** Maximum number of retries before giving up. */
const MAX_ATTEMPTS = 3;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export interface ThrottledResponse {
  status: number;
  body: unknown;
}

/**
 * Performs a request against a rate-limited endpoint, waiting out the limit
 * window when the server answers 429.
 */
export async function requestWithRetry(
  request: APIRequestContext,
  url: string,
  options: { data?: unknown; failOnStatusCode?: boolean }
): Promise<ThrottledResponse> {
  let last: ThrottledResponse = { status: 0, body: null };

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const res = await request.post(url, options);
    last = { status: res.status(), body: await res.json() };

    if (last.status !== 429) return last;

    // The server tells us when the window reopens via Retry-After.
    const retryAfter = res.headers()['retry-after'];
    const waitMs = retryAfter
      ? Math.min(Number(retryAfter) * 1000 + 2_000, WINDOW_MS)
      : WINDOW_MS;

    if (attempt < MAX_ATTEMPTS - 1) {
      await sleep(waitMs);
    }
  }

  return last;
}

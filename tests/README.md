# Tests — agentia-tools frontend

Playwright suite for the Next.js app. Two groups:

| Tag | What it needs | Files |
| --- | --- | --- |
| `@unit` | nothing (runs offline) | `embeddings-client.test.ts`, `catalog-pagination.test.ts` |
| `@live` | a running instance of the app | `recommend-api.test.ts`, `recommend.test.ts`, part of `catalog-pagination.test.ts` |

The suite **never starts a server**. The `@live` tests expect one to be
running already.

## Running

```bash
# list the tests without running them
npx playwright test --list

# offline tests only (no server needed)
npx playwright test --grep @unit

# against a local instance
BASE_URL=http://localhost:3100 npx playwright test --grep @live

# everything
BASE_URL=http://localhost:3100 npx playwright test
```

`BASE_URL` defaults to `http://localhost:3100`.

### Extra environment variables

| Variable | Effect |
| --- | --- |
| `BASE_URL` | Base URL of the app under test (default `http://localhost:3100`). |
| `RECOMMEND_EXPECT_TEXT=1` | Assert that `/api/recommend` answers with `searchMethod: "text"`. Use it against a server started **without** an embedding provider. |

The route rate-limits to 30 requests/minute per IP, and the suite runs with a
single worker (`workers: 1`, `fullyParallel: false`) on purpose.

## What each file covers

### `embeddings-client.test.ts` (unit, offline)

Runs the real `generateEmbeddingRaw()` extracted from
`src/app/api/recommend/route.ts` against a local fake that reproduces the
semantics of the self-hosted service (`scripts/embeddings/embed_server.py`:
the body is read using `Content-Length` only).

* the request always carries an explicit `Content-Length` and never
  `Transfer-Encoding: chunked` — the regression that made every query return
  the same 5 tools (the service read an empty body and embedded `""`);
* `Content-Length` counts UTF-8 **bytes**, not characters;
* different queries produce different payloads;
* a 1024-dim vector is returned as-is, a 4096-dim vector is normalised to
  1024, and a 768-dim vector must be rejected (currently an expected
  failure, see below);
* service errors are propagated instead of silently yielding an empty
  embedding;
* source guard: the local branch still sets `'Content-Length'`.

### `recommend-api.test.ts` (live)

`POST /api/recommend` against `BASE_URL`:

* returns 200 with a well formed payload;
* runs the vector search with a 1024-dimension query embedding (skipped when
  the server has no embedding provider — the `debug` payload tells us);
* different queries return different tools (the chunked-body regression);
* returns `match_reasons` for the recommended tools;
* degrades to the textual search instead of failing, and the degraded
  payload stays usable;
* never answers 5xx, even for a query that matches nothing;
* `debug: true` exposes diagnostics, without it the field is absent;
* 400 when the query is missing; trending tools are served.

### `catalog-pagination.test.ts` (unit + live)

* the real `getTools()` from `src/app/(main)/herramientas/page.tsx` is run
  against a fake Supabase client: it must request the whole catalog in
  contiguous batches of 1000 (2.045 rows ⇒ 3 windows: 0-999, 1000-1999,
  2000-2999) and stop on the first partial batch — not only the first 2000
  rows;
* source guard: the catalog query is not frozen at two fixed ranges;
* live: the listing page heading shows more than 2000 tools.

### `recommend.test.ts` (live, pre-existing)

The original suite. Only change: it reads `BASE_URL` from the environment
instead of hardcoding the host, and its tests are tagged `@live`.

## Known gaps (marked as "expected to fail")

Two behaviours are wrong in `src/` today. The tests that encode the correct
behaviour are marked with `test.fail(...)`, so the suite stays green while the
gap is open and Playwright reports "expected to fail, but passed" as soon as
`src/` is fixed (delete the `test.fail()` line then):

1. `generateEmbeddingRaw()` resolves `emb.slice(0, 1024)` for vectors with
   **fewer** than 1024 dims — `slice()` does not pad, so a 768-dim vector is
   handed back and cannot be compared against the 1024-dim vectors stored in
   `tools.embedding`.
2. `GET /api/tools` still asks for `range(0,999)` + `range(1000,1999)`, so
   that endpoint is capped at 2000 rows (the listing page was already fixed).

## npm scripts

`package.json` cannot be modified by this task, so add these by hand if you
want them:

```json
"test": "playwright test",
"test:unit": "playwright test --grep @unit",
"test:live": "playwright test --grep @live",
"test:list": "playwright test --list"
```

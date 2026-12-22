/**
 * Unit tests for the embeddings client used by /api/recommend.
 *
 * These tests run the REAL `generateEmbeddingRaw()` from
 * src/app/api/recommend/route.ts (extracted + transpiled by the harness)
 * against a local fake that reproduces the semantics of the real self-hosted
 * service (scripts/embeddings/embed_server.py).
 *
 * Regression they lock down:
 *   The request used to go out with `Transfer-Encoding: chunked` because
 *   `Content-Length` was missing. The python service reads the body using
 *   `Content-Length` only, so it received an EMPTY body, embedded the empty
 *   string and EVERY query returned the same 5 tools.
 *
 * No external server is required: the fake service runs in-process.
 */
import { test, expect } from '@playwright/test';
import {
  createEmbeddingClient,
  repoRootFromTestInfo,
  startFakeEmbeddingServer,
  type FakeEmbeddingServer,
} from './helpers/source-harness';

const EXPECTED_DIMS = 1024;

async function withServer<T>(
  run: (server: FakeEmbeddingServer) => Promise<T>,
  opts: Parameters<typeof startFakeEmbeddingServer>[0] = {},
): Promise<T> {
  const server = await startFakeEmbeddingServer(opts);
  try {
    return await run(server);
  } finally {
    await server.close();
  }
}

test.describe('Embeddings client (unit) — src/app/api/recommend/route.ts', () => {
  test('always sends an explicit Content-Length header and never chunked encoding', { tag: '@unit' }, async ({}, testInfo) => {
    const root = repoRootFromTestInfo(testInfo);

    await withServer(async (server) => {
      const client = createEmbeddingClient(root, { baseUrl: server.baseUrl });
      await client.generateEmbeddingRaw('AI image generator');

      expect(server.requests).toHaveLength(1);
      const req = server.requests[0];

      // 1. The header must exist and describe the body that was actually sent.
      expect(req.contentLengthHeader).toBeDefined();
      expect(req.contentLengthHeader).toBe(String(Buffer.byteLength(req.rawBody, 'utf8')));

      // 2. No chunked transfer encoding: that is exactly what broke the client.
      expect(req.transferEncoding).toBeUndefined();
      expect(String(req.transferEncoding)).not.toContain('chunked');

      // 3. The service must receive the real payload, not an empty body.
      expect(req.serverVisibleBody).not.toBe('{}');
      expect(req.serverVisibleInput).toBe('AI image generator');
      expect(req.emptyInputRejected).toBe(false);
    });
  });

  test('Content-Length counts UTF-8 bytes, not characters', { tag: '@unit' }, async ({}, testInfo) => {
    const root = repoRootFromTestInfo(testInfo);
    const query = 'generador de imágenes con café ☕ y ñ';

    await withServer(async (server) => {
      const client = createEmbeddingClient(root, { baseUrl: server.baseUrl });
      await client.generateEmbeddingRaw(query);

      const req = server.requests[0];
      const byteLength = Buffer.byteLength(req.rawBody, 'utf8');

      expect(req.contentLengthHeader).toBe(String(byteLength));
      // Sanity check that this test can actually distinguish bytes from chars.
      expect(byteLength).not.toBe(req.rawBody.length);
      expect(req.serverVisibleInput).toBe(query);
    });
  });

  test('the service receives a different payload for every query', { tag: '@unit' }, async ({}, testInfo) => {
    const root = repoRootFromTestInfo(testInfo);

    await withServer(async (server) => {
      const client = createEmbeddingClient(root, { baseUrl: server.baseUrl });
      await client.generateEmbeddingRaw('AI image generator');
      await client.generateEmbeddingRaw('video editor');

      expect(server.requests).toHaveLength(2);
      expect(server.requests[0].serverVisibleInput).not.toBe(server.requests[1].serverVisibleInput);
      expect(server.requests[0].rawBody).not.toBe(server.requests[1].rawBody);
    });
  });

  test('resolves a 1024-dimension vector', { tag: '@unit' }, async ({}, testInfo) => {
    const root = repoRootFromTestInfo(testInfo);

    await withServer(
      async (server) => {
        const client = createEmbeddingClient(root, { baseUrl: server.baseUrl });
        const embedding = await client.generateEmbeddingRaw('chatbot customer support');

        expect(Array.isArray(embedding)).toBe(true);
        expect(embedding).toHaveLength(EXPECTED_DIMS);
        expect(embedding.every((n) => typeof n === 'number' && Number.isFinite(n))).toBe(true);
      },
      { scenario: 'ok', dims: EXPECTED_DIMS },
    );
  });

  // A vector with MORE than 1024 dimensions must be rejected, not truncated.
  // The previous implementation did `emb.slice(0, 1024)`, but the dimensions
  // of an embedding are learned latent coordinates, not a prefix: the first
  // 1024 entries of a 4096-dim vector are not a 1024-dim vector, so the
  // cosine similarity computed against the stored catalogue would be
  // meaningless. The route now rejects any dimension that is not exactly
  // 1024 and lets the caller fall back to the next provider.
  test('rejects an oversized vector (4096 dims) instead of truncating it', { tag: '@unit' }, async ({}, testInfo) => {
    const root = repoRootFromTestInfo(testInfo);

    await withServer(
      async (server) => {
        const client = createEmbeddingClient(root, { baseUrl: server.baseUrl });

        await expect(client.generateEmbeddingRaw('chatbot customer support')).rejects.toThrow(
          /Invalid embedding dimension: expected 1024, got 4096/
        );
      },
      { scenario: 'oversized', dims: 4096 },
    );
  });

  // Regression test for the dimension contract. `generateEmbeddingRaw()`
  // used to resolve `emb.length === 1024 ? emb : emb.slice(0, 1024)`; slice()
  // does not pad, so a vector with FEWER than 1024 dims (e.g. 768) was handed
  // back as-is and could never be compared against the 1024-dim vectors
  // stored in `tools.embedding`. The route now validates the dimension and
  // rejects anything that is not exactly 1024.
  test.describe('embedding dimension validation', () => {
    test('rejects a vector whose dimension is not 1024', { tag: '@unit' }, async ({}, testInfo) => {
      const root = repoRootFromTestInfo(testInfo);

      await withServer(
        async (server) => {
          const client = createEmbeddingClient(root, { baseUrl: server.baseUrl });

          const outcome = await client
            .generateEmbeddingRaw('chatbot customer support')
            .then((embedding) => ({ rejected: false as const, dims: embedding.length }))
            .catch((error: unknown) => ({
              rejected: true as const,
              dims: 0,
              message: error instanceof Error ? error.message : String(error),
            }));

          // The client must never hand back a vector that cannot be compared
          // against the 1024-dim vectors stored in `tools.embedding`:
          // either it rejects the response, or it normalises it to 1024 dims.
          expect(
            outcome.rejected || outcome.dims === EXPECTED_DIMS,
            `client returned a vector with ${outcome.dims} dimensions (expected a rejection or exactly ${EXPECTED_DIMS})`,
          ).toBe(true);
        },
        { scenario: 'short', dims: 768 },
      );
    });
  });

  test('propagates the service error instead of returning an empty embedding', { tag: '@unit' }, async ({}, testInfo) => {
    const root = repoRootFromTestInfo(testInfo);

    await withServer(
      async (server) => {
        const client = createEmbeddingClient(root, { baseUrl: server.baseUrl });

        await expect(client.generateEmbeddingRaw('anything')).rejects.toThrow(/embedding service exploded/i);
      },
      { scenario: 'error' },
    );
  });

  test('source guard: the local branch sets Content-Length explicitly', { tag: '@unit' }, async ({}, testInfo) => {
    const root = repoRootFromTestInfo(testInfo);
    const client = createEmbeddingClient(root, { baseUrl: 'http://127.0.0.1:1' });

    expect(client.source).toContain("'Content-Length'");
    expect(client.source).toContain('Buffer.byteLength');
    // The comment above the header explains the chunked bug; what must not
    // exist is an actual `Transfer-Encoding` header being set.
    expect(client.source).not.toContain("'Transfer-Encoding'");
    expect(client.source).not.toContain('"Transfer-Encoding"');
  });
});
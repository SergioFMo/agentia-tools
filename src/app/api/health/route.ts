import { createClient } from '@supabase/supabase-js';

/**
 * GET /api/health
 *
 * Reports whether the two dependencies the recommender needs are actually
 * reachable: the Supabase database (catalogue + pgvector) and the embedding
 * service. A deploy can be "green" while the recommender is silently
 * degraded — that is exactly the class of failure this endpoint exists to
 * surface.
 *
 * It deliberately reports only *presence* and *reachability*, never values:
 * no key, no URL, no token is echoed back. The response is safe to expose.
 *
 * Both probes are hard-capped: a health check that hangs is worse than none,
 * because a monitor timing out says nothing about *which* dependency died
 * (a cold embedding model or a stalled connection must yield a fast,
 * honest `degraded`, not a 504 from the platform).
 */
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const EMBEDDING_DIMENSIONS = 1024;
/** Ceiling for the Supabase count probe. */
const SUPABASE_PROBE_MS = 5_000;
/** Ceiling for the embedding inference probe (bge-m3 can be cold). */
const EMBEDDINGS_PROBE_MS = 7_000;

type Check = {
  ok: boolean;
  /** Milliseconds the probe took. */
  latencyMs?: number;
  /** Why it failed, if it did. Never contains a secret. */
  error?: string;
  /** Catalogue size, when the probe could count it. */
  count?: number;
};

/**
 * Resolve `probe` unless `ms` elapses first, in which case resolve with
 * `onTimeout()`. A health check must always answer quickly: a hung probe
 * turns into a platform 504, which tells the monitor nothing about which
 * dependency is actually down.
 */
async function withDeadline<T>(probe: Promise<T>, ms: number, onTimeout: () => T): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<T>((resolve) => {
    timer = setTimeout(() => resolve(onTimeout()), ms);
  });
  try {
    return await Promise.race([probe, deadline]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function checkSupabase(): Promise<Check> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    return { ok: false, error: 'missing_env' };
  }

  const started = Date.now();
  const probe = (async (): Promise<Check> => {
    const supabase = createClient(url, key);
    // `head: true` asks for the row count only — no rows cross the wire.
    const { count, error } = await supabase
      .from('tools')
      .select('id', { count: 'exact', head: true });

    if (error) return { ok: false, error: error.message };
    return { ok: true, count: count ?? undefined };
  })();

  const result = await withDeadline(probe, SUPABASE_PROBE_MS, () => ({
    ok: false,
    error: 'timeout',
  } as Check));
  return { ...result, latencyMs: Date.now() - started };
}

async function checkEmbeddings(): Promise<Check> {
  const base = process.env.EMBEDDING_API_BASE_URL;
  const apiKey = process.env.EMBEDDING_API_KEY;
  if (!base) {
    return { ok: false, error: 'missing_env' };
  }

  const started = Date.now();
  const probe = (async (): Promise<Check> => {
    try {
      const response = await fetch(`${base.replace(/\/$/, '')}/api/v1/embeddings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
        },
        body: JSON.stringify({
          input: 'health check',
          model: process.env.EMBEDDING_API_MODEL || 'BAAI/bge-m3',
        }),
        // AbortSignal.timeout both cancels the request at the deadline and
        // lands in the catch below with a recognizable name.
        signal: AbortSignal.timeout(EMBEDDINGS_PROBE_MS),
      });

      if (!response.ok) {
        return { ok: false, error: `http_${response.status}` };
      }

      const parsed = (await response.json()) as {
        data?: Array<{ embedding?: number[] }>;
      };
      const dims = parsed.data?.[0]?.embedding?.length;

      // A dimension mismatch means the service is up but incompatible with the
      // stored vectors — degraded, not healthy.
      if (dims !== undefined && dims !== EMBEDDING_DIMENSIONS) {
        return { ok: false, error: `unexpected_dimension_${dims}` };
      }

      return { ok: true };
    } catch (err) {
      const timedOut =
        err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
      return {
        ok: false,
        error: timedOut ? 'timeout' : err instanceof Error ? err.message : String(err),
      };
    }
  })();

  // The abort signal fires first; this outer race is insurance against any
  // hang the signal cannot cover.
  const result = await withDeadline(
    probe,
    EMBEDDINGS_PROBE_MS + 1_000,
    () => ({ ok: false, error: 'timeout' } as Check)
  );
  return { ...result, latencyMs: Date.now() - started };
}

export async function GET() {
  const [supabase, embeddings] = await Promise.all([checkSupabase(), checkEmbeddings()]);

  const healthy = supabase.ok && embeddings.ok;

  return Response.json(
    {
      status: healthy ? 'ok' : 'degraded',
      checks: { supabase, embeddings },
      timestamp: new Date().toISOString(),
    },
    { status: healthy ? 200 : 503 }
  );
}

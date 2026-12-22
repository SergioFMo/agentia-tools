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
 */
export const dynamic = 'force-dynamic';

const EMBEDDING_DIMENSIONS = 1024;

type Check = {
  ok: boolean;
  /** Milliseconds the probe took. */
  latencyMs?: number;
  /** Why it failed, if it did. Never contains a secret. */
  error?: string;
  /** Catalogue size, when the probe could count it. */
  count?: number;
};

async function checkSupabase(): Promise<Check> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    return { ok: false, error: 'missing_env' };
  }

  const started = Date.now();
  try {
    const supabase = createClient(url, key);
    // `head: true` asks for the row count only — no rows cross the wire.
    const { count, error } = await supabase
      .from('tools')
      .select('id', { count: 'exact', head: true });

    if (error) return { ok: false, error: error.message };
    return { ok: true, latencyMs: Date.now() - started, count: count ?? undefined };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Date.now() - started,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

async function checkEmbeddings(): Promise<Check> {
  const base = process.env.EMBEDDING_API_BASE_URL;
  const apiKey = process.env.EMBEDDING_API_KEY;
  if (!base) {
    return { ok: false, error: 'missing_env' };
  }

  const started = Date.now();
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
    });

    if (!response.ok) {
      return { ok: false, latencyMs: Date.now() - started, error: `http_${response.status}` };
    }

    const parsed = (await response.json()) as {
      data?: Array<{ embedding?: number[] }>;
    };
    const dims = parsed.data?.[0]?.embedding?.length;

    // A dimension mismatch means the service is up but incompatible with the
    // stored vectors — degraded, not healthy.
    if (dims !== undefined && dims !== EMBEDDING_DIMENSIONS) {
      return {
        ok: false,
        latencyMs: Date.now() - started,
        error: `unexpected_dimension_${dims}`,
      };
    }

    return { ok: true, latencyMs: Date.now() - started };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Date.now() - started,
      error: err instanceof Error ? err.message : String(err),
    };
  }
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

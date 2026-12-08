-- ============================================================================
-- Agentia Tools — FIX de las funciones de búsqueda vectorial (v2, con índice)
-- Fecha: 2026-12-08
--
-- PROBLEMA 1 (42P01): con `search_path = ''` (migración 011) la referencia sin
--   cualificar `FROM tools` no resuelve y la RPC falla con:
--   42P01: relation "tools" does not exist
--
-- PROBLEMA 2 (FUNCTION_INVOCATION_TIMEOUT): sin índice vectorial, el fallback
--   en proceso descarga 1.935 x 1.024 dims ≈ 12,8 MB por request y Vercel
--   revienta el tiempo límite. Con el índice IVFFlat, la búsqueda en BD es
--   un ORDER BY <=> sobre el índice: milisegundos y sin transferencia masiva.
--
-- Ejecutar en: Supabase Dashboard → SQL Editor → New Query → Run
-- ============================================================================

DROP FUNCTION IF EXISTS public.search_tools_by_embedding(vector, double precision, integer);
DROP FUNCTION IF EXISTS public.match_recommend(vector, double precision, integer);

-- ---------------------------------------------------------------------------
-- 1) Índice vectorial (IVFFlat). 1.935 vectores -> lists=64 es un buen reparto.
--    Cosine distance para bge-m3 (ya normalizados).
-- ---------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_tools_embedding_ivfflat
  ON public.tools USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 64);

-- ---------------------------------------------------------------------------
-- 2) Función principal: búsqueda por similitud coseno
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.search_tools_by_embedding(
    query_embedding vector(1024),
    match_threshold float DEFAULT 0.5,
    match_count int DEFAULT 10
)
RETURNS TABLE(id uuid, similarity float)
LANGUAGE sql
STABLE
SET search_path = public, pg_temp
AS $$
    SELECT
        t.id,
        1 - (t.embedding <=> query_embedding) AS similarity
    FROM public.tools t
    WHERE t.embedding IS NOT NULL
      AND (1 - (t.embedding <=> query_embedding)) >= match_threshold
    ORDER BY t.embedding <=> query_embedding
    LIMIT match_count;
$$;

-- ---------------------------------------------------------------------------
-- 3) Alias retrocompatible
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.match_recommend(
    query_embedding vector(1024),
    match_threshold float DEFAULT 0.5,
    match_count int DEFAULT 10
)
RETURNS TABLE(id uuid, similarity float)
LANGUAGE sql
STABLE
SET search_path = public, pg_temp
AS $$
    SELECT
        t.id,
        1 - (t.embedding <=> query_embedding) AS similarity
    FROM public.tools t
    WHERE t.embedding IS NOT NULL
      AND (1 - (t.embedding <=> query_embedding)) >= match_threshold
    ORDER BY t.embedding <=> query_embedding
    LIMIT match_count;
$$;

-- ---------------------------------------------------------------------------
-- 4) Permisos
-- ---------------------------------------------------------------------------
GRANT EXECUTE ON FUNCTION public.search_tools_by_embedding(vector, double precision, integer) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.match_recommend(vector, double precision, integer) TO anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 5) VERIFICAR (debe devolver filas en milisegundos)
-- ---------------------------------------------------------------------------
-- SELECT * FROM public.search_tools_by_embedding(
--   (SELECT embedding FROM public.tools WHERE embedding IS NOT NULL LIMIT 1),
--   0.0, 5);

-- =============================================================================
-- FIX de las funciones de búsqueda vectorial + índice IVFFlat
-- Fecha: 2026-12-08
--
-- CAUSA RAÍZ del error 42P01:
--   la migración `supabase/011_security_increment_vote.sql` (línea 23) aplicó
--   `SET search_path = ''` a `search_tools_by_embedding`, que referencia
--   `FROM tools` SIN CUALIFICAR. Con el search_path vacío, PostgreSQL no
--   puede resolver la tabla -> 42P01: relation "tools" does not exist.
--
-- CONSECUENCIA en producción:
--   la RPC falla -> el runtime cae al fallback en proceso -> descarga
--   1.935 x 1.024 dims (~12,8 MB) -> FUNCTION_INVOCATION_TIMEOUT en Vercel.
--
-- SOLUCIÓN:
--   1. Cualificar la tabla como `public.tools`.
--   2. Fijar `search_path = public, pg_temp` (seguro y funcional).
--   3. Crear el índice IVFFlat para que la búsqueda sea de milisegundos.
--
-- Ejecutar desde: Supabase Dashboard → SQL Editor → New Query → Run
-- =============================================================================

DROP FUNCTION IF EXISTS public.search_tools_by_embedding(vector, double precision, integer);
DROP FUNCTION IF EXISTS public.match_recommend(vector, double precision, integer);

-- ----------------------------------------------------------------------------
-- 1) Índice vectorial. 1.935 vectores -> lists=64 es un reparto razonable.
--    Cosine distance: bge-m3 ya devuelve vectores normalizados.
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_tools_embedding_ivfflat
  ON public.tools USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 64);

-- ----------------------------------------------------------------------------
-- 2) Función principal
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- 3) Alias retrocompatible
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- 4) Permisos
-- ----------------------------------------------------------------------------
GRANT EXECUTE ON FUNCTION public.search_tools_by_embedding(vector, double precision, integer) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.match_recommend(vector, double precision, integer) TO anon, authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 5) VERIFICAR (debe devolver filas en milisegundos)
-- ----------------------------------------------------------------------------
-- SELECT * FROM public.search_tools_by_embedding(
--   (SELECT embedding FROM public.tools WHERE embedding IS NOT NULL LIMIT 1),
--   0.0, 5);

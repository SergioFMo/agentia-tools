-- =============================================================================
-- FIX de las funciones de búsqueda vectorial (migración 012) — v2 SIN ÍNDICE
-- Fecha: 2026-12-08
--
-- ⚠️ SITUACIÓN ACTUAL: los DROP FUNCTION de la v1 SÍ se ejecutaron antes de que
--   fallara el CREATE INDEX (error 54000: memory required is 41 MB,
--   maintenance_work_mem = 32 MB). Las funciones de búsqueda ya NO EXISTEN:
--   el catálogo expone solo `increment_upvotes`.
--   Por tanto, este script es OBLIGATORIO, no opcional: sin él, la RPC no
--   existe y el Recomendador no tiene búsqueda vectorial.
--
-- CAUSA RAÍZ del 42P01 original:
--   la migración `supabase/011_security_increment_vote.sql` (línea 23) aplicó
--   `SET search_path = ''` a `search_tools_by_embedding`, que referencia
--   `FROM tools` SIN CUALIFICAR. Con el search_path vacío, PostgreSQL no
--   puede resolver la tabla -> 42P01: relation "tools" does not exist.
--
-- DECISIÓN: sin índice vectorial.
--   Con 1.935 vectores, un seq scan + sort tarda unos pocos milisegundos.
--   El índice IVFFlat es una optimización, NO un requisito funcional. Y en el
--   plan de Supabase no se puede construir (memoria insuficiente).
--   Si en el futuro el catálogo crece a decenas de miles de fichas, entonces
--   sí compensa intentar el índice (ver sección 4 al final).
--
-- Ejecutar desde: Supabase Dashboard → SQL Editor → New Query → Run
--   -> TODO en una sola ejecución (un solo Run).
-- =============================================================================

DROP FUNCTION IF EXISTS public.search_tools_by_embedding(vector, double precision, integer);
DROP FUNCTION IF EXISTS public.match_recommend(vector, double precision, integer);

-- ----------------------------------------------------------------------------
-- 1) Función principal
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
-- 2) Alias retrocompatible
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
-- 3) Permisos
-- ----------------------------------------------------------------------------
GRANT EXECUTE ON FUNCTION public.search_tools_by_embedding(vector, double precision, integer) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.match_recommend(vector, double precision, integer) TO anon, authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 4) ÍNDICE (opcional, solo si el catálogo crece mucho)
-- ----------------------------------------------------------------------------
-- Con >50.000 fichas, esto empieza a merecer la pena. Requisitos:
--   1) Ejecutar como una sentencia SUELTA (el SET debe estar en la misma
--      sesión, así que va justo antes).
--   2) Requerirá memoria: en plan estándar de Supabase, 41 MB no caben.
--      Opciones: HNSW (menor memoria), lists=32, o un plan con más RAM.
--
-- SET maintenance_work_mem = '256MB';
-- CREATE INDEX IF NOT EXISTS idx_tools_embedding_ivfflat
--   ON public.tools USING ivfflat (embedding vector_cosine_ops)
--   WITH (lists = 32);
--
-- Alternativa con menos memoria:
-- CREATE INDEX IF NOT EXISTS idx_tools_embedding_hnsw
--   ON public.tools USING hnsw (embedding vector_cosine_ops);

-- ----------------------------------------------------------------------------
-- 5) VERIFICAR (debe devolver 5 filas con nombres reales)
-- ----------------------------------------------------------------------------
-- SELECT * FROM public.search_tools_by_embedding(
--   (SELECT embedding FROM public.tools WHERE embedding IS NOT NULL LIMIT 1),
--   0.0, 5);

-- ----------------------------------------------------------------------------
-- 6) DIAGNÓSTICO
-- ----------------------------------------------------------------------------
-- ¿Existen las funciones?
-- SELECT proname FROM pg_proc WHERE proname IN ('search_tools_by_embedding','match_recommend');

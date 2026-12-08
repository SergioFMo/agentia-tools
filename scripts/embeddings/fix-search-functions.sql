-- ============================================================================
-- Agentia Tools — FIX de las funciones de búsqueda vectorial
-- Fecha: 2026-12-08
-- Problema: con `search_path = ''` (migración 011), la referencia sin cualificar
--            `FROM tools` no resuelve y la RPC falla con:
--            42P01: relation "tools" does not exist
-- Solución: cualificar la tabla (public.tools) y fijar el search_path de forma
--            explícita y segura en lugar de dejarlo vacío.
-- Ejecutar en: Supabase Dashboard → SQL Editor → New Query → Run
-- ============================================================================

DROP FUNCTION IF EXISTS public.search_tools_by_embedding(vector, double precision, integer);
DROP FUNCTION IF EXISTS public.match_recommend(vector, double precision, integer);

-- ---------------------------------------------------------------------------
-- Función principal: búsqueda por similitud coseno
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.search_tools_by_embedding(
    query_embedding vector(1024),
    match_threshold float DEFAULT 0.7,
    match_count int DEFAULT 5
)
RETURNS TABLE(id uuid, similarity float)
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
    RETURN QUERY
    SELECT
        t.id,
        1 - (t.embedding <=> query_embedding) AS similarity
    FROM public.tools t
    WHERE
        t.embedding IS NOT NULL
        AND (1 - (t.embedding <=> query_embedding)) >= match_threshold
    ORDER BY t.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

-- ---------------------------------------------------------------------------
-- Alias retrocompatible
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.match_recommend(
    query_embedding vector(1024),
    match_threshold float DEFAULT 0.5,
    match_count int DEFAULT 5
)
RETURNS TABLE(id uuid, similarity float)
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
    RETURN QUERY
    SELECT
        t.id,
        1 - (t.embedding <=> query_embedding) AS similarity
    FROM public.tools t
    WHERE
        t.embedding IS NOT NULL
        AND (1 - (t.embedding <=> query_embedding)) >= match_threshold
    ORDER BY t.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

-- ---------------------------------------------------------------------------
-- Permisos (mismo criterio que 011: solo service_role escribe, lectura abierta)
-- ---------------------------------------------------------------------------
GRANT EXECUTE ON FUNCTION public.search_tools_by_embedding(vector, double precision, integer) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.match_recommend(vector, double precision, integer) TO anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- VERIFICAR (debe devolver filas con nombres de herramientas reales)
-- ---------------------------------------------------------------------------
-- SELECT * FROM public.search_tools_by_embedding(
--   (SELECT embedding FROM public.tools WHERE embedding IS NOT NULL LIMIT 1),
--   0.0, 5);

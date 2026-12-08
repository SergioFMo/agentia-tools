-- =============================================================================
-- Agentia Tools — migración 013: UNA sola función de búsqueda vectorial
-- Fecha: 2026-12-08
--
-- PROBLEMA QUE RESUELVE:
--   En la base de datos conviven VARIOS overloads de
--   public.search_tools_by_embedding y public.match_recommend:
--     · supabase/schema.sql          -> vector(1536), devuelve 8 columnas
--     · supabase/migrations/005_*    -> vector(1024), PL/pgSQL, y con la
--                                        comparación INVERTIDA:
--        AND (t.embedding <=> query_embedding) < match_threshold
--        (<=> es DISTANCIA: 0 = idéntico; pero se compara contra un umbral
--         que es SIMILITUD: 1 = idéntico. El filtro queda sin sentido.)
--     · supabase/012_fix_search_*    -> vector(1024), SQL, SET search_path
--
--   PostgREST expone una sola de ellas (la que coincide con el formato del
--   argumento `public.vector`). Esa versión ve un SUBCONJUNTO del catálogo y
--   por eso, para algunas consultas, devolvía solo 3 filas (p.ej. "herramienta
--   para crear imágenes con IA" en vez de las 15 mejores).
--
-- SOLUCIÓN:
--   1) DROP dinámico de TODOS los overloads existentes de las dos funciones
--      (iterando pg_proc, sin depender de adivinar las firmas).
--   2) Crear UNA única función, sin ambigüedad:
--        · firma única  -> vector(1024)  (la dimensión real de los datos)
--        · nombres de parámetro distintos (p_*) para que PostgREST no
--          pueda resolver a un overload equivocado
--        · comparación CORRECTA: similitud >= umbral
--        · SET search_path = public, pg_temp  (evita el 42P01)
--   3) Sin índice vectorial: con 1.935 filas un seq scan tarda milisegundos.
--      (El plan de Supabase no tiene memoria para construir IVFFlat:
--       "memory required is 41 MB, maintenance_work_mem is 32 MB".)
--
-- Ejecutar desde: Supabase Dashboard → SQL Editor → New Query → Run
--   -> TODO en una sola ejecución (un solo Run).
-- =============================================================================

-- ----------------------------------------------------------------------------
-- 1) Eliminar TODOS los overloads de las dos funciones
-- ----------------------------------------------------------------------------
DO $$
DECLARE
    r record;
BEGIN
    FOR r IN
        SELECT p.oid::regprocedure AS sig
        FROM pg_proc p
        JOIN pg_namespace n ON n.oid = p.pronamespace
        WHERE n.nspname = 'public'
          AND p.proname IN ('search_tools_by_embedding', 'match_recommend')
    LOOP
        EXECUTE format('DROP FUNCTION IF EXISTS %s CASCADE', r.sig);
        RAISE NOTICE 'eliminada: %', r.sig;
    END LOOP;
END $$;

-- ----------------------------------------------------------------------------
-- 2) Función principal (única)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.search_tools_by_embedding(
    p_query_embedding vector(1024),
    p_match_threshold double precision DEFAULT 0.35,
    p_match_count integer DEFAULT 20
)
RETURNS TABLE(id uuid, similarity float)
LANGUAGE sql
STABLE
SET search_path = public, pg_temp
AS $$
    SELECT
        t.id,
        (1 - (t.embedding <=> p_query_embedding))::float AS similarity
    FROM public.tools t
    WHERE t.embedding IS NOT NULL
      AND (1 - (t.embedding <=> p_query_embedding)) >= p_match_threshold
    ORDER BY t.embedding <=> p_query_embedding
    LIMIT p_match_count;
$$;

-- ----------------------------------------------------------------------------
-- 3) Alias retrocompatible (misma lógica, nombres de parámetro coherentes)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.match_recommend(
    p_query_embedding vector(1024),
    p_match_threshold double precision DEFAULT 0.35,
    p_match_count integer DEFAULT 20
)
RETURNS TABLE(id uuid, similarity float)
LANGUAGE sql
STABLE
SET search_path = public, pg_temp
AS $$
    SELECT
        t.id,
        (1 - (t.embedding <=> p_query_embedding))::float AS similarity
    FROM public.tools t
    WHERE t.embedding IS NOT NULL
      AND (1 - (t.embedding <=> p_query_embedding)) >= p_match_threshold
    ORDER BY t.embedding <=> p_query_embedding
    LIMIT p_match_count;
$$;

-- ----------------------------------------------------------------------------
-- 4) Permisos
-- ----------------------------------------------------------------------------
-- OJO: la firma debe llevar `vector(1024)`, NO `vector`. En PostgreSQL son
-- tipos distintos (vector sin typmod vs vector con typmod 1024) y el GRANT
-- fallaría con "function does not exist" si se escribe mal.
GRANT EXECUTE ON FUNCTION public.search_tools_by_embedding(vector(1024), double precision, integer) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.match_recommend(vector(1024), double precision, integer) TO anon, authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 5) DIAGNÓSTICO: imprime las funciones que quedan tras el DROP + CREATE
--    (debe mostrar exactamente 1 de cada una, con vector(1024))
-- ----------------------------------------------------------------------------
SELECT
    p.proname,
    pg_get_function_identity_arguments(p.oid) AS args,
    pg_get_function_result(p.oid) AS returns,
    pg_get_functiondef(p.oid) AS definition
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname IN ('search_tools_by_embedding', 'match_recommend');

-- ----------------------------------------------------------------------------
-- 6) VERIFICAR
-- ----------------------------------------------------------------------------
-- ¿Cuántas fichas hay en total?
-- SELECT count(*) FROM public.tools WHERE embedding IS NOT NULL;   -- 1935
--
-- ¿Devuelve las 15 mejores? (debe devolver 15 filas)
-- SELECT * FROM public.search_tools_by_embedding(
--   (SELECT embedding FROM public.tools WHERE embedding IS NOT NULL LIMIT 1),
--   0.0, 15);

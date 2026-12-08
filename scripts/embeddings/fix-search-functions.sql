-- =============================================================================
-- Agentia Tools — migración 014:.index IVFFlat que degrada la búsqueda
-- Fecha: 2026-12-08
--
-- EL BUG QUE RESUELVE (diagnosticado empíricamente el 8-dic-2026):
--
-- La RPC search_tools_by_embedding calcula la similitud COSENO de forma
-- EXACTA (medido: similarity 0.6268 == coseno calculado en Python 0.626789,
-- delta 0.000000). Eso significa que la FORMULA es correcta.
--
-- PERO devuelve solo 3 filas de 1.935 y su ranking no incluye las fichas que
-- el calculo local pone por encima (Ipic.ai 0.6794, getimg.ai 0.6581,
-- Photo AI 0.6556...). Medidas:
--   RPC con threshold=-1 y count=100000 -> 3 filas   (deberian ser ~1.900)
--   RPC con el embedding de una ficha ALMACENADA -> 11 / 65 / 141 / 352 filas
--   y similarity 1.0 EXACTA para esa misma ficha.
--
-- El numero de filas VARIA con la query y la similitud de las filas devueltas
-- es SIEMPRE correcta -> firma clasica de una busqueda APROXIMADA: el indice
-- ivfflat con probes=1 (por defecto) solo examina UNA de sus listas, asi que
-- las filas de las demas listas nunca se consideran. Por eso se le escapa el
-- verdadero mas cercano (Ipic.ai, en otra lista) y sale uno peor
-- (Artigen Pro AI, 0.6268).
--
-- Causa probable: el indice ivfflat "tools_embedding_idx" (creado en
-- supabase/schema.sql, sobre la columna embedding) se usa en el ORDER BY.
--
-- LA SOLUCION: con 1.935 filas (7,8 MB) un seq scan es RIDICULAMENTE barato
-- (~1 ms). El indice ivfflat no aporta nada y aqui estropea el ranking.
-- Se elimina y se deja la funcion en seq scan.
--
-- Alternativa si en el futuro el catalogo crece a decenas de miles de filas:
--   SET ivfflat.probes = 100;   (o usar HNSW, que es exacto)
-- Dejo ambas opcion comentadas al final.
--
-- Ejecutar desde: Supabase Dashboard -> SQL Editor -> New Query -> Run
-- =============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1) Ver que indices hay sobre la columna de embeddings (solo lectura)
-- ----------------------------------------------------------------------------
SELECT indexname, indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename = 'tools'
  AND indexdef ILIKE '%embed%'
ORDER BY indexname;

-- ----------------------------------------------------------------------------
-- 2) Eliminar el/los indices vectoriales sobre embeddings
-- ----------------------------------------------------------------------------
DO $$
DECLARE
    r record;
BEGIN
    FOR r IN
        SELECT indexname
        FROM pg_indexes
        WHERE schemaname = 'public'
          AND tablename = 'tools'
          AND indexdef ILIKE '%embedding%'
          AND (indexdef ILIKE '%ivfflat%' OR indexdef ILIKE '%hnsw%')
    LOOP
        EXECUTE format('DROP INDEX IF EXISTS public.%I', r.indexname);
        RAISE NOTICE 'indice eliminado: %', r.indexname;
    END LOOP;
END $$;

-- ----------------------------------------------------------------------------
-- 3) Asegurar que la funcion existe con la formula correcta (idempotente)
--    Coseno:  1 - (embedding <=> query)   (<=> es distancia COSENO en pgvector)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.search_tools_by_embedding(
    p_query_embedding vector(1024),
    p_match_threshold double precision DEFAULT 0.0,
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

CREATE OR REPLACE FUNCTION public.match_recommend(
    p_query_embedding vector(1024),
    p_match_threshold double precision DEFAULT 0.0,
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

GRANT EXECUTE ON FUNCTION public.search_tools_by_embedding(vector(1024), double precision, integer) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.match_recommend(vector(1024), double precision, integer) TO anon, authenticated, service_role;

COMMIT;

-- ----------------------------------------------------------------------------
-- 4) VERIFICAR
-- ----------------------------------------------------------------------------
-- 4.1) No debe quedar ningun indice vectorial sobre embeddings:
-- SELECT indexname, indexdef FROM pg_indexes
-- WHERE schemaname='public' AND tablename='tools' AND indexdef ILIKE '%embedding%';
-- -> solo indices normales (b-tree), ninguno ivfflat/hnsw
--
-- 4.2) La RPC debe devolver MUCHAS filas ahora:
-- SELECT p_query_embedding = (
--     SELECT embedding FROM public.tools WHERE name='Ipic.ai' LIMIT 1),
--        p_match_threshold = -1.0, p_match_count = 5
-- FROM public.search_tools_by_embedding(
--     (SELECT embedding FROM public.tools WHERE name='Ipic.ai' LIMIT 1), -1.0, 5);
-- -> similarity 1.0 para Ipic.ai
--
-- 4.3) Y con una query de texto real, el top debe ser:
--    Ipic.ai / getimg.ai / Photo AI / ImageCreator / Meta AI
--
-- ----------------------------------------------------------------------------
-- ALTERNATIVA si el catalogo crece (no la ejecutes ahora):
--   CREATE INDEX idx_tools_embedding_hnsw ON public.tools
--     USING hnsw (embedding vector_cosine_ops);
--   SET ivfflat.probes = 100;   -- si prefieres ivfflat
-- =============================================================================

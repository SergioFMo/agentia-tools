-- =============================================================================
-- SEGURIDAD — Fix critical: increment_upvotes + handle_new_user SECURITY DEFINER
-- Ejecutar desde: Supabase Dashboard → SQL Editor → New Query → Run
-- =============================================================================

-- ============================================================================
-- FIX 1: increment_upvotes — revoke anon + authenticated,switch to INVOKER
-- ============================================================================
-- La función es chamada por POST /api/vote (sin auth).
-- Solution: cambiar a SECURITY INVOKER + revokeEXECUTE del PUBLIC.
-- PostgREST sigue pudiendo llamar si tiene Perms exec por el schema usage grant.
-- ============================================================================

-- Cambiar a SECURITY INVOKER (se ejecuta con permisos de quien llama)
ALTER FUNCTION public.increment_upvotes(text) SECURITY INVOKER;

-- Revocar ejecución del rol anon ( PUBLIC = todos los roles incluyendo anon)
REVOKE EXECUTE ON FUNCTION public.increment_upvotes(text) FROM anon;
REVOKE EXECUTE ON FUNCTION public.increment_upvotes(text) FROM authenticated;

-- Verificar que service_role sigue pudiendo ejecutar
GRANT EXECUTE ON FUNCTION public.increment_upvotes(text) TO service_role;

-- ============================================================================
-- FIX 2: search_path mutable en todas las funciones (precaucion)
-- ============================================================================
-- Añadir SET search_path = '' a cada función para evitar hijacking.
-- Esto impide que un objeto malicioso en el search_path afecte a las funciones.
-- ============================================================================

ALTER FUNCTION public.update_updated_at() SET search_path = '';
ALTER FUNCTION public.handle_new_user() SET search_path = '';
ALTER FUNCTION public.search_tools_by_embedding(jsonb) SET search_path = '';
ALTER FUNCTION public.match_recommend(jsonb, integer) SET search_path = '';
ALTER FUNCTION public.increment_upvotes(text) SET search_path = '';

-- ============================================================================
-- FIX 3: subscribers policy — subscribers_anon_insert es intencional
-- ============================================================================
-- El warning indica que la policy permite INSERT sin restricciones.
-- Esto ES intencional para el formulario de newsletter.
-- No cambiar nada — el warning es informativo, no un problema.

-- Para mayor seguridad sin romper el funnel, podrías cambiar a:
-- CREATE POLICY "subscribers_anon_insert" ON public.subscribers
--   FOR INSERT WITH CHECK (索引入 = '' OR email LIKE '%@%');
-- Pero eso complica el funnel sin necesidad real (RLS ya está activo).

-- ============================================================================
-- VERIFICAR
-- ============================================================================
-- En el SQL Editor (con tu usuario service_role):
--   SELECT prosrc FROM pg_proc WHERE proname = 'increment_upvotes';
--   Debe mostrar 'SECURITY INVOKER' en la salida.
--
-- Probar que la web sigue funcionando:
--   curl -X POST https://tools.agentia.click/api/vote
--   -d "tool_slug=test" → debe devolver 200/409 (no 500)
-- =============================================================================

-- =============================================================================
-- SEGURIDAD — Fix critical: increment_upvotes SECURITY DEFINER + search_path
-- Con signaturas reales verificadas via pg_proc
-- Ejecutar desde: Supabase Dashboard → SQL Editor → New Query → Run
-- =============================================================================

-- ============================================================================
-- FIX 1: increment_upvotes — SECURITY DEFINER → SECURITY INVOKER
-- Signatura correcta: (text)
-- ============================================================================
ALTER FUNCTION public.increment_upvotes(text) SECURITY INVOKER;

REVOKE EXECUTE ON FUNCTION public.increment_upvotes(text) FROM anon;
REVOKE EXECUTE ON FUNCTION public.increment_upvotes(text) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.increment_upvotes(text) TO service_role;

-- ============================================================================
-- FIX 2: search_path = '' en todas las funciones (precaucion)
-- Signaturas verificadas via pg_proc
-- ============================================================================
ALTER FUNCTION public.update_updated_at() SET search_path = '';
ALTER FUNCTION public.handle_new_user() SET search_path = '';
ALTER FUNCTION public.search_tools_by_embedding(vector, double precision, integer) SET search_path = '';
ALTER FUNCTION public.match_recommend(vector, double precision, integer) SET search_path = '';
ALTER FUNCTION public.increment_upvotes(text) SET search_path = '';

-- ============================================================================
-- VERIFICAR
-- curl -X POST https://tools.agentia.click/api/vote -d "tool_slug=test-slug-2026"
-- Debe devolver 200 (votado) o 409 (ya votaste esta semana)
-- ============================================================================

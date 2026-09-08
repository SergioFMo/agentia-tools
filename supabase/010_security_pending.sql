-- =============================================================================
-- SEGURIDAD — Fix warnings pendientes
-- Ejecutar desde: Supabase Dashboard → SQL Editor → New Query → Run
-- =============================================================================

-- ============================================================================
-- FIX 1: subscribers — RLS activo sin policies → denegación total
-- El API route de newsletter necesita INSERT (service_role).
-- policy "service_role_all": service_role puede hacer SELECT/INSERT/UPDATE/DELETE.
-- policy "anon_insert": cualquiera puede SOLO insertar (suscribirse).
-- ============================================================================

CREATE POLICY "subscribers_service_role_all"
  ON public.subscribers
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "subscribers_anon_insert"
  ON public.subscribers
  FOR INSERT
  WITH CHECK (true);

-- ============================================================================
-- FIX 2: v_active_tools — SECURITY DEFINER (privilege escalation)
-- El fix seguro sin saber qué hace la view:
--   1. REVOKE EXECUTE del PUBLIC (nadie puede llamar directa la función)
--   2. SECURITY INVOKER (se ejecuta con permisos de quien llama, no del owner)
-- Si la view funciona mal después, revisar: la view solo debe leer tools + categorías.
-- ============================================================================

-- Alternativa A: cambiar a SECURITY INVOKER (solo si la view no necesita privilegios elevados)
ALTER FUNCTION public.v_active_tools() SECURITY INVOKER;

-- Alternativa B (más segura): drops y recreate sin SECURITY DEFINER
-- Solo usar Alternativa B si Alternativa A falla o da error.

-- ============================================================================
-- VERIFICAR: newsletter subscribe funciona
-- POST /api/subscribe con un email de prueba → {"ok":true}
-- ============================================================================

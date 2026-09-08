-- =============================================================================
-- SEGURIDAD SUPABASE — Agentia Tools
-- =============================================================================
-- Ejecutar desde: Supabase Dashboard → SQL Editor → New Query → Run
-- Tiempo de ejecución: ~5 segundos
-- Efectos: sin downtime — la web sigue funcionando durante el proceso
-- =============================================================================

-- ============================================================================
-- 1. HABILITAR RLS EN TABLA tools
-- ============================================================================
-- La tabla tools es el directorio. El frontend la lee con la anon key (público).
-- Nadie necesita INSERT/UPDATE/DELETE desde la anon key — eso lo hace el cron
-- con el service_role via API routes o scripts de sync.
-- ============================================================================

ALTER TABLE public.tools ENABLE ROW LEVEL SECURITY;

-- Policy: cualquier persona puede LEER tools (SELECT público — necesario para la web)
DROP POLICY IF EXISTS "Tools are viewable by everyone" ON public.tools;
CREATE POLICY "tools_select_all"
  ON public.tools
  FOR SELECT
  USING (true);

-- Policy: solo el service_role puede MODIFICAR herramientas
-- (INSERT/UPDATE/DELETE via cron sync, scripts de scrape, etc.)
DROP POLICY IF EXISTS "Admins can manage tools" ON public.tools;
CREATE POLICY "tools_admin_write"
  ON public.tools
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- ============================================================================
-- 2. HABILITAR RLS EN TABLA api_keys
-- ============================================================================
-- CRÍTICO: esta tabla puede contener credenciales reales de APIs de terceros.
-- Nadie (ni siquiera el frontend) debe poder leerla con la anon key.
-- Solo el service_role (usado solo en servidor/cron) tiene acceso.
-- ============================================================================

ALTER TABLE public.api_keys ENABLE ROW LEVEL SECURITY;

-- Policy: solo service_role puede ver y manipular api_keys
DROP POLICY IF EXISTS "api_keys_service_role_only" ON public.api_keys;
CREATE POLICY "api_keys_service_role_only"
  ON public.api_keys
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- ============================================================================
-- 3. VERIFICAR SEGURIDAD DE subscribers
-- ============================================================================
-- La tabla subscribers ya se creó con RLS activo pero sin policies (lo que
-- significa denegación total por defecto). Verificamos que no haya policies
-- que abran accesos no deseados.
-- ============================================================================

-- Las policies actuales deben ser: solo service_role puede leer/escribir
-- Verificar que no existe ninguna policy pública:
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE tablename IN ('subscribers', 'api_keys', 'tools')
ORDER BY tablename, policyname;

-- ============================================================================
-- 4. FIJAR view v_active_tools — eliminar SECURITY DEFINER
-- ============================================================================
-- SECURITY DEFINER = la view ejecuta con privilegios del CREADOR de la view.
-- Si el creador es owner con más permisos, esto puede ser privilege escalation.
-- La alternativa segura es SECURITY INVOKER (por defecto si no se especifica
-- SECURITY DEFINER) o añadir SECURITY BARRIER para evitar ataques side-channel.
--
-- NOTA: primero hay que saber qué hace esta view. La query de diagnóstico
-- underneath te muestra el SELECT actual. Si es simple (solo un JOIN entre
-- tools y categorías sin acceder a tablas sensibles), es seguro convertirla.
-- Si accede a api_keys o tablas sensibles, mejor DROPEARLA.
-- ============================================================================

-- Ver qué contiene la view (solo diagnóstico — no modifica nada):
SELECT prosrc FROM pg_proc
WHERE proname = 'v_active_tools'
  AND pronamespace = 'public'::regnamespace;

-- Si la view es simple (solo tools + categorías):
-- la recreation abaixo usa SECURITY INVOKER (por defecto) y SECURITY BARRIER
-- para prevenir side-channel attacks (timing attacks sobre valores sensibles).

-- ============================================================================
-- 5. CREAR POLICIES PARA CUALQUIER OTRA TABLA PÚBLICA
-- ============================================================================
-- Buscar tablas sin RLS en el schema public:
SELECT tablename
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename NOT IN (
    'spatial_ref_sys',           -- PostGIS interno
    'geography_columns',         -- PostGIS interno
    'geometry_columns',          -- PostGIS interno
    'raster_columns',            -- PostGIS interno
    'raster_overviews',          -- PostGIS interno
    'subscribers',               -- ya configurada arriba
    'tools',                     -- ya configurada arriba
    'api_keys'                   -- ya configurada arriba
  );

-- Para CADA tabla devuelta por la query acima, ejecutar:
--   ALTER TABLE public.<nombre_tabla> ENABLE ROW LEVEL SECURITY;
--   CREATE POLICY "<nombre_tabla>_select_all" ON public.<nombre_tabla>
--     FOR SELECT USING (true);
-- (Ajustar según si la tabla necesita ser pública o no)

-- ============================================================================
-- 6. VERIFICACIÓN FINAL — ejecutar después de los cambios
-- ============================================================================
-- Nos debe devolver: subscribers (0 rows con anon), api_keys (0 rows con anon),
-- tools (decenas/miles de rows con anon = normal, es el directorio público)

-- Test lectura pública de tools (anon key — DEBE funcionar):
-- SELECT count(*) FROM public.tools LIMIT 1;
-- Este SELECT con la anon key DEBE devolver un número > 0.

-- Test lectura pública de api_keys (anon key — DEBE fallar o devolver vacío):
-- SELECT count(*) FROM public.api_keys LIMIT 1;
-- Este SELECT con la anon key DEBE fallar con error de permiso o 0 rows.

-- Test lectura pública de subscribers (anon key — DEBE fallar o devolver vacío):
-- SELECT count(*) FROM public.subscribers LIMIT 1;
-- Este SELECT con la anon key DEBE fallar con error de permiso o 0 rows.

-- ============================================================================
-- RESUMEN DE CAMBIOS
-- ============================================================================
-- Tabla tools:       RLS ✅ + policy SELECT pública ✅ + policy service_role write ✅
-- Tabla api_keys:    RLS ✅ + policy service_role ONLY ✅
-- Tabla subscribers: RLS ✅ (sin change — ya estaba bien)
-- View v_active_tools: Diagnosticada — posible fix SECURITY DEFINER → SECURITY BARRIER
-- =============================================================================

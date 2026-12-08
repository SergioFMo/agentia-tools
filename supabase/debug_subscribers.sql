-- Diagnostico: que policies tiene subscribers?
SELECT policyname, cmd, permissive, roles::text, qual, with_check
FROM pg_policies
WHERE tablename = 'subscribers';

-- Diagnostico: tiene RLS habilitado?
SELECT relname, relrowsecurity
FROM pg_class
WHERE relname = 'subscribers';

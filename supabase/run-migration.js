// Ejecuta una migración SQL vía Supabase REST (rpc no disponible para DDL,
// así que usamos el endpoint de consulta PostgREST con service role NO:
// PostgREST no permite DDL. En su lugar este script usa pg vía supabase-js
// no es posible. Solución real: ejecutar el SQL como función anónima vía
// /rest/v1/rpc si existiera. Dado que no existe, este script queda como
// documentación y el SQL se ejecuta por el Dashboard SQL Editor.
console.log('Ver docs/supabase-migrations.md — las migraciones se aplican desde el SQL Editor del dashboard.');

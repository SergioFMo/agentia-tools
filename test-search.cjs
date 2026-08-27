require("dotenv").config({ path: ".env.local" });
const { createClient } = require("@supabase/supabase-js");
const client = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function check() {
  // Check column types
  const { data: colInfo } = await client
    .from('information_schema.columns')
    .select('column_name, data_type')
    .eq('table_name', 'tools')
    .eq('column_name', 'description_agentia');
  console.log('description_agentia type:', JSON.stringify(colInfo));

  // Check data directly
  const { data: sample } = await client
    .from('tools')
    .select('id, name, description_agentia')
    .limit(3);
  console.log('Sample description_agentia:', sample?.map(t => ({name: t.name, len: t.description_agentia?.length || 0})));
  
  // Test textSearch exact query
  const q = 'codigo';
  const orClause = `name.ilike.%${q}%,tagline.ilike.%${q}%,description.ilike.%${q}%,description_agentia.ilike.%${q}%`;
  
  const r1 = await client
    .from('tools')
    .select('id, name')
    .or(orClause)
    .limit(5);
  console.log('or() result:', r1.data?.length || 0, r1.error?.message);

  // Test each separately
  const r2 = await client.from('tools').select('id, name').ilike('name', `%${q}%`).limit(5);
  console.log('ilike name:', r2.data?.length || 0);
  
  const r3 = await client.from('tools').select('id, name').ilike('description_agentia', `%${q}%`).limit(5);
  console.log('ilike description_agentia:', r3.data?.length || 0);
  
  // The issue might be the combination of .or() and order
  const r4 = await client
    .from('tools')
    .select('id, name')
    .or(`name.ilike.%${q}%,description_agentia.ilike.%${q}%`)
    .limit(5);
  console.log('or() with 2 conditions:', r4.data?.length || 0, r4.error?.message);
  
  // What is the error message on the original textSearch query?
  // The original uses: .or(`name.ilike.%${query}%,tagline.ilike.%${query}%,description.ilike.%${query}%,description_agentia.ilike.%${query}%`)
  // Let's check if description column exists
  const { data: colCheck } = await client
    .from('information_schema.columns')
    .select('column_name')
    .eq('table_name', 'tools')
    .in('column_name', ['description', 'description_agentia', 'tagline']);
  console.log('Columns found:', colCheck?.map(c => c.column_name).join(', '));
}
check().catch(console.error);
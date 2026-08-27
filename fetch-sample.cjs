const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function fetchSampleTools() {
  console.log('=== Obteniendo muestra de 20 herramientas ===\n');
  
  const { data: tools, error } = await supabase
    .from('tools')
    .select('id, name, tagline, description, use_cases, pros, cons')
    .limit(20);
  
  if (error) {
    console.error('Error:', error);
    return;
  }
  
  console.log(`Obtenidas ${tools.length} herramientas\n`);
  
  tools.forEach((t, i) => {
    console.log(`${i + 1}. ${t.name}`);
    console.log(`   Tagline: ${t.tagline || '(null)'}`);
    console.log(`   Description: ${(t.description || '').substring(0, 80)}...`);
    console.log(`   Use cases: ${t.use_cases?.length || 0} items`);
    console.log(`   Pros: ${t.pros?.length || 0} items`);
    console.log(`   Cons: ${t.cons?.length || 0} items`);
    console.log('');
  });
  
  return tools;
}

fetchSampleTools().catch(console.error);
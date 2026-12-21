const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkSpanishColumns() {
  console.log('Checking Spanish columns in tools table...');
  
  // Check how many have tagline_es populated
  const { count } = await supabase
    .from('tools')
    .select('*', { count: 'exact', head: true })
    .not('tagline_es', 'is', null);
  
  console.log(`Tools with tagline_es populated: ${count || 0}`);
  
  // Get sample with Spanish fields
  const { data, error } = await supabase
    .from('tools')
    .select('id,name,tagline,description,description_es,tagline_es,use_cases,pros,cons')
    .not('tagline_es', 'is', null)
    .limit(3);
  
  if (error) {
    console.error('Error:', error);
    return;
  }
  
  console.log('\nSample tools with Spanish translations:');
  data?.forEach(t => {
    console.log(`- ${t.name}:`);
    console.log(`  tagline_es: ${t.tagline_es}`);
    console.log(`  description_es: ${t.description_es?.substring(0, 50)}...`);
    console.log(`  pros_es: ${t.pros_es}`);
    console.log(`  cons_es: ${t.cons_es}`);
  });
}

checkSpanishColumns().catch(console.error);
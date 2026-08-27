const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function fetchAndUpdate() {
  console.log('Fetching 20 tools...');
  
  // Get 20 tools regardless of Spanish fields
  const { data: tools, error } = await supabase
    .from('tools')
    .select('id,name,tagline,description,use_cases,pros,cons')
    .limit(20);
  
  if (error) {
    console.error('Error fetching:', error);
    return;
  }
  
  console.log(`Fetched ${tools.length} tools`);
  
  // Show sample of what we're working with
  if (tools.length > 0) {
    const t = tools[0];
    console.log('\nSample tool:');
    console.log(`Name: ${t.name}`);
    console.log(`Tagline: ${t.tagline}`);
    console.log(`Description: ${t.description?.substring(0, 100)}...`);
    console.log(`Use cases: ${JSON.stringify(t.use_cases?.slice(0,2))}`);
    console.log(`Pros: ${JSON.stringify(t.pros?.slice(0,2))}`);
    console.log(`Cons: ${JSON.stringify(t.cons?.slice(0,2))}`);
  }
  
  // Check if there are any tools with Spanish fields already populated
  console.log('\nChecking for existing Spanish translations...');
  
  const { data: existing } = await supabase
    .from('tools')
    .select('id,name,description_es,tagline_es')
    .not('description_es', 'is', null)
    .limit(5);
  
  console.log(`Tools with description_es: ${existing?.length || 0}`);
  
  if (existing && existing.length > 0) {
    console.log('Sample existing translations:');
    existing.forEach(t => {
      console.log(`- ${t.name}: tagline_es = "${t.tagline_es}"`);
    });
  }
}

fetchAndUpdate().catch(console.error);
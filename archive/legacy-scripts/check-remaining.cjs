const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkAllTools() {
  console.log('=== Checking all tools for untranslated Spanish fields ===\n');
  
  // Check tagline_es (doesn't exist yet)
  const { data: toolsWithTaglineEs, error: err1 } = await supabase
    .from('tools')
    .select('id,name,tagline_es')
    .not('tagline_es', 'is', null)
    .limit(5);
  
  console.log('Tools with tagline_es:', toolsWithTaglineEs?.length || 0);
  
  // Check use_cases_es (doesn't exist yet)  
  const { data: toolsWithUseCasesEs, error: err2 } = await supabase
    .from('tools')
    .select('id,name,use_cases_es')
    .not('use_cases_es', 'is', null)
    .limit(5);
  
  console.log('Tools with use_cases_es:', toolsWithUseCasesEs?.length || 0);
  
  // Check pros_es and cons_es
  const { data: toolsWithProsEs } = await supabase
    .from('tools')
    .select('id,name,pros_es')
    .is('pros_es', null)
    .limit(10);
  
  console.log('Tools still missing pros_es:', toolsWithProsEs?.length || 0);
  
  const { data: toolsWithConsEs } = await supabase
    .from('tools')
    .select('id,name,cons_es')
    .is('cons_es', null)
    .limit(10);
  
  console.log('Tools still missing cons_es:', toolsWithConsEs?.length || 0);
  
  // Get total count of tools
  const { count } = await supabase
    .from('tools')
    .select('*', { count: 'exact', head: true });
  
  console.log('\nTotal tools in database:', count);
  
  // Get sample of tools that might need tagline_es and use_cases_es
  if (err1 && err1.message.includes('does not exist')) {
    console.log('\nNOTE: tagline_es column does not exist in the database');
    console.log('The following SQL needs to be run in Supabase:');
    console.log(`
ALTER TABLE tools ADD COLUMN IF NOT EXISTS tagline_es TEXT;
ALTER TABLE tools ADD COLUMN IF NOT EXISTS use_cases_es TEXT[];
    `);
  }
}

checkAllTools().catch(console.error);
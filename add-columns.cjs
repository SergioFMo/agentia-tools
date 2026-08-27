const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function addSpanishColumns() {
  console.log('Adding Spanish translation columns to tools table...');
  
  // SQL to add the missing columns
  const sql = `
    ALTER TABLE tools 
    ADD COLUMN IF NOT EXISTS tagline_es TEXT,
    ADD COLUMN IF NOT EXISTS use_cases_es TEXT[],
    ADD COLUMN IF NOT EXISTS pros_es TEXT[],
    ADD COLUMN IF NOT EXISTS cons_es TEXT[];
  `;
  
  const { error } = await supabase.rpc('exec', { sql_query: sql });
  
  if (error) {
    // Try direct SQL via postgrest or check if columns exist
    console.log('Note: Could not add columns via RPC (may need direct SQL access)');
    console.log('Error:', error.message);
    console.log('\nPlease add these columns manually in Supabase dashboard:');
    console.log('- tagline_es (TEXT)');
    console.log('- use_cases_es (TEXT[])');
    console.log('- pros_es (TEXT[])');
    console.log('- cons_es (TEXT[])');
    return false;
  }
  
  console.log('✓ Columns added successfully');
  return true;
}

addSpanishColumns().catch(console.error);
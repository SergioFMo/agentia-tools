const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkSchema() {
  console.log('Checking tools table schema...');
  
  // Get a sample record to see available columns
  const { data, error } = await supabase
    .from('tools')
    .select('*')
    .limit(1);
  
  if (error) {
    console.error('Error:', error);
    return;
  }
  
  console.log('Available columns:');
  if (data && data.length > 0) {
    console.log(Object.keys(data[0]).join(', '));
  }
}

checkSchema().catch(console.error);

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function diagnoseColumns() {
  console.log('=== Diagnosing columns ===\n');
  
  // Get a tool with all fields
  const { data, error } = await supabase
    .from('tools')
    .select('*')
    .limit(1);
  
  if (error) {
    console.error('Error:', error);
    return;
  }
  
  const columns = data ? Object.keys(data[0]) : [];
  console.log('Total columns:', columns.length);
  
  // Check for Spanish-related columns
  const spanishCols = columns.filter(c => c.includes('_es') || c.includes('_agentia'));
  console.log('\nSpanish-related columns found:');
  spanishCols.forEach(c => console.log(' -', c));
  
  // Check specifically for the ones we need
  console.log('\nChecking required columns:');
  console.log('  tagline_es exists:', columns.includes('tagline_es'));
  console.log('  use_cases_es exists:', columns.includes('use_cases_es'));
  console.log('  pros_es exists:', columns.includes('pros_es'));
  console.log('  cons_es exists:', columns.includes('cons_es'));
  
  // Now try to update a tool with pros_es and cons_es (which should exist according to schema)
  if (columns.includes('pros_es') && columns.includes('cons_es')) {
    console.log('\nTesting update with pros_es and cons_es...');
    const testTool = data[0];
    
    const { error: updateError } = await supabase
      .from('tools')
      .update({
        pros_es: ['Test pros in Spanish'],
        cons_es: ['Test cons in Spanish']
      })
      .eq('id', testTool.id);
    
    if (updateError) {
      console.log('Update error:', updateError.code, updateError.message);
    } else {
      console.log('✓ Update succeeded for existing columns');
      
      // Revert the test
      await supabase
        .from('tools')
        .update({
          pros_es: testTool.pros_es,
          cons_es: testTool.cons_es
        })
        .eq('id', testTool.id);
    }
  }
}

diagnoseColumns().catch(console.error);
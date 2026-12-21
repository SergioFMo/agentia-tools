const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function main() {
  const { data, error } = await supabase
    .from('tools')
    .select('id,name,pros,cons,best_for,pros_es,cons_es,best_for_es');

  if (error) {
    console.error('Error:', error);
    return;
  }

  // Find tools where pros === pros_es (not translated)
  const needsTranslation = data.filter(t =>
    JSON.stringify(t.pros) === JSON.stringify(t.pros_es) ||
    JSON.stringify(t.cons) === JSON.stringify(t.cons_es) ||
    JSON.stringify(t.best_for) === JSON.stringify(t.best_for_es)
  );

  console.log('Total tools:', data.length);
  console.log('Need translation:', needsTranslation.length);
  console.log('Already translated:', data.length - needsTranslation.length);

  needsTranslation.slice(0, 5).forEach(t => {
    console.log('\n---', t.name, '---');
    console.log('pros:', JSON.stringify(t.pros));
    console.log('cons:', JSON.stringify(t.cons));
    console.log('best_for:', JSON.stringify(t.best_for));
  });
}

main();

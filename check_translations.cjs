const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function check() {
  const tools = ['Flowrite', 'Videoleap', 'Lets Enhance', 'Magicflow'];
  const { data } = await supabase
    .from('tools')
    .select('id,name,pros_es,cons_es,best_for_es')
    .in('name', tools);

  data.forEach(t => {
    console.log('=== ' + t.name + ' ===');
    console.log('pros_es:', JSON.stringify(t.pros_es, null, 2));
    console.log('cons_es:', JSON.stringify(t.cons_es, null, 2));
    console.log('best_for_es:', JSON.stringify(t.best_for_es, null, 2));
    console.log();
  });
}
check();
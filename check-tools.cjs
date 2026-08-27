const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkData() {
  // Get all tools with their pros/cons status
  const { data, error } = await supabase
    .from('tools')
    .select('id,name,pros,cons,pros_es,cons_es')
    .limit(20);

  if (error) {
    console.error('Error:', error);
    return;
  }

  console.log(`Total tools: ${data.length}\n`);
  
  data.forEach(tool => {
    const prosMatch = JSON.stringify(tool.pros) === JSON.stringify(tool.pros_es);
    const prosEmpty = !tool.pros_es || (Array.isArray(tool.pros_es) && tool.pros_es.length === 0);
    const status = prosMatch ? 'SAME' : (prosEmpty ? 'EMPTY' : 'TRANSLATED');
    console.log(`[${status}] ${tool.name}`);
    console.log(`  pros: ${JSON.stringify(tool.pros)?.substring(0, 60)}`);
    console.log(`  pros_es: ${JSON.stringify(tool.pros_es)?.substring(0, 60)}`);
    console.log();
  });
}

checkData().catch(console.error);
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function check() {
  const { data } = await supabase
    .from('tools')
    .select('id,name,pros_es,pros')
    .eq('name', 'MaxAI.me')
    .single();

  const hasEnglishProsEs = Array.isArray(data.pros_es) && data.pros_es.some(p => 
    typeof p === 'string' && /^[A-Z][a-z]/.test(p) && /[.?]$/.test(p) && !/[áéíóúñü]/i.test(p)
  );
  console.log('MaxAI.me pros_es has English detected:', hasEnglishProsEs);
  data.pros_es.forEach((p, i) => {
    console.log(i, p.substring(0, 80));
  });
}
check();
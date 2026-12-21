const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function getStats() {
  const { count } = await supabase
    .from('tools')
    .select('*', { count: 'exact', head: true });

  // Count tools with English fragments in _es fields
  const { data: tools } = await supabase
    .from('tools')
    .select('id,name,pros_es,cons_es,best_for_es,use_cases_es')
    .not('pros_es', 'is', null);

  const englishPattern = /^[A-Z][a-z].*[.?]$/;
  const hasAccents = /[áéíóúñü]/i;

  let prosNeedsFix = 0, consNeedsFix = 0, bestForNeedsFix = 0, useCasesNeedsFix = 0;

  for (const t of tools) {
    if (Array.isArray(t.pros_es) && t.pros_es.some(p => typeof p === 'string' && englishPattern.test(p) && !hasAccents.test(p))) prosNeedsFix++;
    if (Array.isArray(t.cons_es) && t.cons_es.some(p => typeof p === 'string' && englishPattern.test(p) && !hasAccents.test(p))) consNeedsFix++;
    if (typeof t.best_for_es === 'string' && englishPattern.test(t.best_for_es) && !hasAccents.test(t.best_for_es)) bestForNeedsFix++;
    if (Array.isArray(t.use_cases_es) && t.use_cases_es.some(u => typeof u === 'string' && englishPattern.test(u) && !hasAccents.test(u))) useCasesNeedsFix++;
  }

  console.log('Total tools:', count);
  console.log('Tools with English pros_es:', prosNeedsFix);
  console.log('Tools with English cons_es:', consNeedsFix);
  console.log('Tools with English best_for_es:', bestForNeedsFix);
  console.log('Tools with English use_cases_es:', useCasesNeedsFix);
}
getStats().catch(console.error);
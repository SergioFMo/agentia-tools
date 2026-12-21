const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function fix() {
  // Get all tools where pros_es, cons_es or best_for_es still contain English fragments
  const { data: tools } = await supabase
    .from('tools')
    .select('id,name,pros,cons,best_for,pros_es,cons_es,best_for_es')
    .not('pros_es', 'is', null)
    .not('cons_es', 'is', null);

  const toFix = [];

  for (const t of tools) {
    let needsFix = false;
    const fixObj = { id: t.id };

    // Check if pros_es matches pros (not translated)
    if (JSON.stringify(t.pros) === JSON.stringify(t.pros_es)) {
      needsFix = true;
    }
    // Check if cons_es still has English fragments
    if (t.cons_es && t.cons) {
      const hasEnglish = t.cons_es.some((c, i) => t.cons[i] && c === t.cons[i]);
      if (hasEnglish || t.cons_es.some(c => /Limitado a English|Subscription Model|Curva de Aprendizaje|Feature Limitations|Dependencia de Platform/.test(c))) {
        needsFix = true;
      }
    }

    if (needsFix) {
      toFix.push(t);
    }
  }

  console.log('Found', toFix.length, 'tools needing fix');
  toFix.forEach(t => console.log('- ' + t.name));
}
fix();
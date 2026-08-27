#!/usr/bin/env node
'use strict';
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function main() {
  const { data: tools } = await supabase
    .from('tools')
    .select('id,name,pros,cons,best_for')
    .limit(30);

  const needsTranslation = (tools || []).filter(t => 
    !t.pros_es || t.pros_es.length === 0 || JSON.stringify(t.pros) === JSON.stringify(t.pros_es)
  );

  console.log('Tools needing translation:', needsTranslation.length);
  needsTranslation.slice(0, 20).forEach((t,i) => {
    console.log((i+1) + '. ' + t.name + ' (' + t.id + ')');
    console.log('   pros: ' + (t.pros ? t.pros.length : 0) + ' items');
  });
}

main();
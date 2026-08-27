#!/usr/bin/env node
/**
 * debug_translate.cjs
 */

const { createClient } = require('@supabase/supabase-js');
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function main() {
  // Check how many have description_es
  const { count } = await supabase
    .from('tools')
    .select('*', { count: 'exact', head: true });
  
  console.error(`Total tools: ${count}`);

  const { count: nullCount } = await supabase
    .from('tools')
    .select('*', { count: 'exact', head: true })
    .is('description_es', null);
  
  console.error(`Tools with null description_es: ${nullCount}`);

  const { count: notNullCount } = await supabase
    .from('tools')
    .select('*', { count: 'exact', head: true })
    .not('description_es', 'is', null);
  
  console.error(`Tools with non-null description_es: ${notNullCount}`);

  // Sample a few with description_es
  const { data: samples } = await supabase
    .from('tools')
    .select('id, name, description_es')
    .not('description_es', 'is', null)
    .limit(3);
  
  console.error('Sample with description_es:');
  console.error(JSON.stringify(samples, null, 2));
}

main().catch(console.error);

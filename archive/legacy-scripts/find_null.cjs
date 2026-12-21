#!/usr/bin/env node
const { createClient } = require('@supabase/supabase-js');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function main() {
  const { data } = await supabase
    .from('tools')
    .select('id,name,description,features')
    .is('description_es', null)
    .limit(5);
  
  console.log(JSON.stringify(data, null, 2));
}

main().catch(console.error);

#!/usr/bin/env node
/**
 * bg-translate-agent.cjs
 * Cron job helper - queries next batch of untranslated tools from Supabase
 * and outputs them as JSON for the LLM to translate
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '/Volumes/Synaptia Storage/synaptia-projects-smb/agentia-tools/frontend/.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const BATCH_SIZE = 20;
const FRONTEND_DIR = '/Volumes/Synaptia Storage/synaptia-projects-smb/agentia-tools/frontend';
const LAST_ID_FILE = FRONTEND_DIR + '/.last_translate_id';

let lastId = '';
try {
  const fs = require('fs');
  if (fs.existsSync(LAST_ID_FILE)) {
    lastId = fs.readFileSync(LAST_ID_FILE, 'utf8').trim();
  }
} catch (e) {}

async function getNextBatch() {
  let query = supabase
    .from('tools')
    .select('id,name,description,features')
    .not('description_es', 'ilike', '%á%')
    .not('description_es', 'ilike', '%é%')
    .not('description_es', 'ilike', '%í%')
    .not('description_es', 'ilike', '%ó%')
    .not('description_es', 'ilike', '%ú%')
    .order('id', { ascending: true })
    .limit(BATCH_SIZE);

  if (lastId) {
    query = query.gt('id', lastId);
  }

  const { data } = await query;
  return data || [];
}

async function main() {
  const tools = await getNextBatch();

  if (tools.length === 0) {
    // Reset and restart
    require('fs').writeFileSync(LAST_ID_FILE, '');
    console.log('All tools translated! Resetting.');
    return;
  }

  // Output tools as JSON for the LLM agent to process
  console.log('TOOLS_JSON_START');
  console.log(JSON.stringify(tools));
  console.log('TOOLS_JSON_END');
  console.log('LAST_ID:' + tools[tools.length - 1].id);
}

main().catch(console.error);
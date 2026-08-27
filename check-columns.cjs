#!/usr/bin/env node
'use strict';

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkColumn(colName) {
  try {
    const r = await supabase.from('tools').select('id,' + colName).limit(1);
    if (r.error) {
      return { col: colName, exists: false, error: r.error.message };
    }
    // Check how many have non-null values
    const r2 = await supabase.from('tools').select('id', { count: 'exact', head: true }).not(colName, 'is', null);
    return { col: colName, exists: true, count: r2.count ?? 0 };
  } catch (e) {
    return { col: colName, exists: false, error: e.message.substring(0, 50) };
  }
}

async function checkSourceColumn(colName) {
  const r = await supabase.from('tools').select('id', { count: 'exact', head: true }).not(colName, 'is', null).not(colName, 'eq', '');
  return { col: colName, count: r.count ?? 0 };
}

async function main() {
  const sourceCols = ['tagline', 'long_description', 'target_audience', 'use_cases', 'description', 'features', 'pros', 'cons', 'best_for'];
  const esCols = ['tagline_es', 'long_description_es', 'target_audience_es', 'use_cases_es', 'description_es', 'features_es', 'pros_es', 'cons_es', 'best_for_es'];

  console.log('=== SOURCE FIELDS (EN) - non-null count ===\n');
  for (const c of sourceCols) {
    const result = await checkSourceColumn(c);
    console.log(result.col + ': ' + result.count);
  }

  console.log('\n=== TRANSLATED FIELDS (_es) - exists + non-null count ===\n');
  for (const c of esCols) {
    const result = await checkColumn(c);
    if (result.exists) {
      console.log(result.col + ': EXISTS, non-null: ' + result.count);
    } else {
      console.log(result.col + ': MISSING (' + (result.error || 'unknown') + ')');
    }
  }
}

main().catch(console.error);
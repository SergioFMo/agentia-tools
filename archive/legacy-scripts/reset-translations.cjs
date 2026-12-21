#!/usr/bin/env node
'use strict';

/**
 * reset-translations.cjs
 * 
 * Resets corrupted Spanish translations to NULL so they can be re-translated.
 * Only resets fields where content is mixed English/Spanish (corrupted).
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function main() {
  console.log('Resetting corrupted translations...');
  
  // Reset pros_es, cons_es, use_cases_es to NULL where they have English text
  // English text pattern: starts with uppercase letter, ends with . or ?
  const { data, error } = await supabase.rpc('reset_corrupted_translations', {});
  
  if (error) {
    // Fallback: manual approach
    console.log('RPC not available, using manual approach...');
    
    // Get all tools with corrupted translations
    const { data: tools } = await supabase
      .from('tools')
      .select('id,pros,cons,use_cases,pros_es,cons_es,use_cases_es')
      .limit(500);
    
    let resetCount = 0;
    for (const t of tools || []) {
      const hasEnglish = (arr) => arr && Array.isArray(arr) && 
        arr.some(a => typeof a === 'string' && /^[A-Z]/.test(a) && /[.?]$/.test(a));
      
      const needsReset = (
        (t.pros_es && hasEnglish(t.pros_es)) ||
        (t.cons_es && hasEnglish(t.cons_es)) ||
        (t.use_cases_es && hasEnglish(t.use_cases_es))
      );
      
      if (needsReset) {
        await supabase.from('tools').update({
          pros_es: null,
          cons_es: null,
          use_cases_es: null
        }).eq('id', t.id);
        resetCount++;
      }
    }
    console.log(`Reset ${resetCount} tools.`);
  } else {
    console.log('RPC executed:', data);
  }
}

main().catch(console.error);
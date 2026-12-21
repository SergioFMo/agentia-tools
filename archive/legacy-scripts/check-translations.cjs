#!/usr/bin/env node
'use strict';

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function main() {
  // Get all tools with pros_es that have English patterns (for tools with Spanish pros)
  // The script should detect when pros_es = pros but pros is English, not Spanish
  
  // For this batch: find tools where pros_es starts with English content but pros IS Spanish
  // Actually the real issue: script translates pros -> pros_es, but only when detection fires
  // Detection fires when English pattern found in pros_es
  // But pros_es originally = pros (English), so detection always fires
  
  // The real question is: which tools have pros_es that is PROPERLY translated (not English)?
  
  // Let's count how many tools have pros_es with Spanish accents in first 500
  const { data } = await supabase
    .from('tools')
    .select('id,name,pros,pros_es,cons,cons_es,best_for,best_for_es')
    .limit(500);
  
  let fullySpanishPros = 0;
  let fullyEnglishPros = 0;
  let hybridPros = 0;
  
  let fullySpanishCons = 0;
  let fullyEnglishCons = 0;
  let hybridCons = 0;
  
  let fullySpanishBestFor = 0;
  let fullyEnglishBestFor = 0;
  
  for (const t of data) {
    // Pros
    if (Array.isArray(t.pros_es) && t.pros_es.length > 0) {
      const hasSpanish = t.pros_es.some(p => /[áéíóúñü]/i.test(p));
      const hasEnglish = t.pros_es.some(p => typeof p === 'string' && /^[A-Z][a-z]/.test(p) && /[.?]$/.test(p) && !/[áéíóúñü]/i.test(p));
      if (hasSpanish && !hasEnglish) fullySpanishPros++;
      else if (hasEnglish && !hasSpanish) fullyEnglishPros++;
      else if (hasSpanish && hasEnglish) hybridPros++;
    }
    
    // Cons
    if (Array.isArray(t.cons_es) && t.cons_es.length > 0) {
      const hasSpanish = t.cons_es.some(p => /[áéíóúñü]/i.test(p));
      const hasEnglish = t.cons_es.some(p => typeof p === 'string' && /^[A-Z][a-z]/.test(p) && /[.?]$/.test(p) && !/[áéíóúñü]/i.test(p));
      if (hasSpanish && !hasEnglish) fullySpanishCons++;
      else if (hasEnglish && !hasSpanish) fullyEnglishCons++;
      else if (hasSpanish && hasEnglish) hybridCons++;
    }
    
    // best_for
    if (typeof t.best_for_es === 'string' && t.best_for_es.length > 0) {
      const hasSpanish = /[áéíóúñü]/i.test(t.best_for_es);
      const hasEnglish = /^[A-Z][a-z]/.test(t.best_for_es) && !/[áéíóúñü]/i.test(t.best_for_es);
      if (hasSpanish) fullySpanishBestFor++;
      else if (hasEnglish) fullyEnglishBestFor++;
    }
  }
  
  console.log('=== Estado de traducción (500 herramientas) ===');
  console.log('');
  console.log('PROS_ES:');
  console.log('  Completamente en español:', fullySpanishPros);
  console.log('  Completamente en inglés:', fullyEnglishPros);
  console.log('  Híbrido (mezcla):', hybridPros);
  console.log('');
  console.log('CONS_ES:');
  console.log('  Completamente en español:', fullySpanishCons);
  console.log('  Completamente en inglés:', fullyEnglishCons);
  console.log('  Híbrido (mezcla):', hybridCons);
  console.log('');
  console.log('BEST_FOR_ES:');
  console.log('  En español:', fullySpanishBestFor);
  console.log('  En inglés:', fullyEnglishBestFor);
}

main().catch(console.error);
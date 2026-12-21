#!/usr/bin/env node
/**
 * Complete translation workflow:
 * 1. Fetch untranslated tool IDs from Supabase
 * 2. Translate them using MiniMax-M2.7
 * 3. Upload translations back to Supabase
 */
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

function hasSpanish(text) { return text && /[áéíóúüñ¿¡]/i.test(text); }

async function getUntranslatedTools(limit = 20) {
  const { data } = await supabase
    .from('tools')
    .select('id, name, description, features')
    .order('created_at', { ascending: true });
  
  return (data || []).filter(t => !hasSpanish((t.description_es || ''))).slice(0, limit);
}

async function updateTranslations(translations) {
  let success = 0, errors = 0;
  for (const t of translations) {
    const { error } = await supabase.from('tools').update({
      description_es: t.description_es,
      features_es: t.features_es,
      updated_at: new Date().toISOString()
    }).eq('id', t.id);
    if (error) { errors++; }
    else { success++; }
  }
  return { success, errors };
}

async function getStatus() {
  const { data } = await supabase.from('tools').select('id, description_es');
  let withEs = 0, withoutEs = 0;
  for (const t of (data || [])) {
    if (hasSpanish(t.description_es || '')) withEs++;
    else withoutEs++;
  }
  return { total: data?.length || 0, withEs, withoutEs };
}

module.exports = { getUntranslatedTools, updateTranslations, getStatus, hasSpanish };
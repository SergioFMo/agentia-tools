#!/usr/bin/env node
/**
 * Insert manual de MangaTranslate (propuesta por email 27-nov-2026)
 * Uso: node scripts/insert-mangatranslate.cjs
 */
require('dotenv').config({ path: '.env.local', override: false });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false }
});
const doc = JSON.parse(fs.readFileSync('docs/nuevas-herramientas-2026-11-27.json', 'utf8'));
const t = doc.tools[0];

(async () => {
  const row = {
    name: t.name,
    slug: t.slug,
    tagline: t.tagline,
    tagline_es: t.tagline_es,
    description: t.description,
    description_es: t.description_es,
    long_description: t.long_description,
    long_description_es: t.long_description_es,
    category: t.category,
    pricing_type: t.pricing_type,
    price_monthly: t.price_monthly,
    price_yearly: t.price_yearly,
    price_details: t.price_details,
    logo_url: t.logo_url,
    website_url: t.website_url,
    source_url: t.source_url,
    docs_url: t.docs_url,
    api_available: t.api_available,
    api_docs_url: t.api_docs_url,
    support_spanish: t.support_spanish,
    supported_languages: t.supported_languages,
    features: t.features,
    features_es: t.features_es,
    use_cases: t.use_cases,
    use_cases_es: t.use_cases_es,
    pros: t.pros,
    pros_es: t.pros_es,
    cons: t.cons,
    cons_es: t.cons_es,
    best_for_agentia: t.best_for_agentia,
    best_for_es: t.best_for_es,
    target_audience: t.target_audience,
    target_audience_es: t.target_audience_es,
    avg_rating: 0,
    review_count: 0,
    rating: 7,
    is_featured: false,
    is_popular: false,
    verified: true,
    embedding: null
  };
  const { data, error } = await sb.from('tools').insert([row]).select('id,name,slug,category,created_at').single();
  if (error) {
    console.error('ERROR INSERT:', JSON.stringify(error, null, 2));
    process.exit(1);
  }
  console.log('INSERT OK:', JSON.stringify(data, null, 2));
})().catch(e => { console.error('FATAL', e); process.exit(1); });

#!/usr/bin/env node
/**
 * Clean rating-only taglines from tools table
 */
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function cleanTaglines() {
  console.log('Cleaning rating-only taglines...');

  const { count: before } = await supabase
    .from('tools')
    .select('*', { count: 'exact', head: true })
    .not('tagline', 'is', null)
    .ilike('tagline', '%Rated%');
  console.log('Taglines with "Rated":', before);

  const { data: tools } = await supabase
    .from('tools')
    .select('id, tagline')
    .not('tagline', 'is', null)
    .ilike('tagline', '%Rated%')
    .limit(500);

  let cleaned = 0;
  for (const tool of tools || []) {
    const tagline = tool.tagline || '';
    if (/^Rated\s*\d+\.?\d*\s*out\s*of\s*5/i.test(tagline) && tagline.length < 60) {
      await supabase.from('tools').update({ tagline: null }).eq('id', tool.id);
      cleaned++;
    }
  }

  console.log('Cleaned:', cleaned);

  const { count: after } = await supabase
    .from('tools')
    .select('*', { count: 'exact', head: true })
    .not('tagline', 'is', null)
    .ilike('tagline', '%Rated%');
  console.log('Remaining rating taglines:', after);
}

cleanTaglines().catch(console.error);

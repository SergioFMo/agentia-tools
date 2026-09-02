// Diagnóstico: qué logo_url tienen estos tools y si el archivo existe localmente
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const s = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const NAMES = [
  'ELECTE', 'HitPaw FotorPea', 'Ankon AI', 'KAI',
  'Introducing Bloome', 'IamVERA', 'Sora Text to Video',
  'dsgnr AI', 'Blog2Video', 'Bella',
];

async function main() {
  for (const name of NAMES) {
    const { data } = await s.from('tools')
      .select('id,slug,name,logo_url,website_url')
      .ilike('name', `%${name}%`)
      .limit(3);
    if (!data || data.length === 0) {
      console.log(`✗ NO ENCONTRADO: ${name}`);
      continue;
    }
    for (const t of data) {
      let localFile = '—';
      if (t.logo_url && t.logo_url.startsWith('/logos/')) {
        const p = path.join(__dirname, '..', 'public', t.logo_url);
        localFile = fs.existsSync(p) ? 'EXISTS' : 'MISSING!';
      }
      console.log(`${t.name}\n  slug: ${t.slug}\n  logo_url: ${t.logo_url || 'NULL'}\n  archivo local: ${localFile}\n  web: ${t.website_url || 'NULL'}`);
    }
  }
}
main().catch(e => { console.error('ERROR:', e.message); process.exit(1); });

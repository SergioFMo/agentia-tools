#!/usr/bin/env node
/**
 * apply-categories.cjs
 * Lee _recategorize-output.json y aplica UPDATE a Supabase
 * Verifica que la category sea válida antes de aplicarla
 */
require('dotenv').config({ path: '.env.local' });
const fs = require('fs');
const path = require('path');
const os = require('os');

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  // Fallback al .env del perfil kaizen
  try {
    const homeEnv = fs.readFileSync(path.join(os.homedir(), '.hermes/profiles/kaizen/.env'), 'utf8');
    for (const line of homeEnv.split('\n')) {
      const m = line.match(/^([A-Z_]+)=(.*)$/);
      if (m && (m[1] === 'SUPABASE_URL' || m[1] === 'SUPABASE_SERVICE_ROLE_KEY' || m[1] === 'NEXT_PUBLIC_SUPABASE_URL')) {
        process.env[m[1]] = m[2].trim().replace(/['"]/g, '');
      }
    }
  } catch (e) {}
}

const URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!URL || !KEY) { console.error('Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY'); process.exit(1); }

const ALLOWED = new Set(['writing','image','video','audio','code','chatbots','productivity',
                          'marketing','research','design','analytics','business','other']);

const INPUT = path.join(__dirname, '_recategorize-output.json');
if (!fs.existsSync(INPUT)) { console.error(`No existe ${INPUT}. Ejecuta recategorize-tools.cjs primero.`); process.exit(1); }

const data = JSON.parse(fs.readFileSync(INPUT, 'utf8'));
console.log(`[apply] ${data.length} updates a aplicar`);

// Validar todos antes de empezar
const valid = [];
const invalid = [];
for (const r of data) {
  if (!r.id || !r.category || !ALLOWED.has(r.category)) {
    invalid.push(r);
  } else {
    valid.push(r);
  }
}
if (invalid.length) {
  console.warn(`[apply] ${invalid.length} entradas inválidas, se omiten:`);
  for (const i of invalid.slice(0, 5)) console.warn(' ', JSON.stringify(i));
}
console.log(`[apply] ${valid.length} válidas para UPDATE`);

(async () => {
  let ok = 0, fail = 0;
  const start = Date.now();
  for (let i = 0; i < valid.length; i++) {
    const { id, category } = valid[i];
    const url = `${URL}/rest/v1/tools?id=eq.${id}`;
    try {
      const res = await fetch(url, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${KEY}`,
          'apikey': KEY,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal',
        },
        body: JSON.stringify({ category }),
      });
      if (!res.ok) {
        const err = await res.text();
        throw new Error(`HTTP ${res.status}: ${err.slice(0,100)}`);
      }
      ok++;
    } catch (e) {
      console.error(`[fail] ${id}: ${e.message.slice(0,80)}`);
      fail++;
    }
    if ((i+1) % 100 === 0 || i === valid.length - 1) {
      const elapsed = (Date.now() - start) / 1000;
      const eta = (valid.length - i - 1) / ((i+1) / elapsed);
      console.log(`[${i+1}/${valid.length}] ok:${ok} fail:${fail} · eta ${eta.toFixed(0)}s`);
    }
  }
  console.log(`\n[apply] ✓ ${ok} actualizadas, ${fail} fallidas en ${((Date.now()-start)/60).toFixed(1)} min`);

  // Resumen distribución final
  const counts = {};
  for (const r of valid) counts[r.category] = (counts[r.category] || 0) + 1;
  console.log('\nDistribución final:');
  for (const [cat, n] of Object.entries(counts).sort((a,b) => b[1]-a[1])) {
    console.log(`  ${cat.padEnd(15)} ${n}`);
  }
})();

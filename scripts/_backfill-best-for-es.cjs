'use strict';
/**
 * Backfill puntual: traducir best_for → best_for_es para tools con best_for
 * pero best_for_es NULL (bug histórico de sync-enrich-translate.cjs, ya corregido).
 * Uso: node scripts/_backfill-best-for-es.cjs [--batch 25] [--dry-run]
 */

const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '..', '.env.local');
const env = {};
fs.readFileSync(envPath, 'utf8').split('\n').forEach(l => {
  const m = l.match(/^([A-Z_][A-Z_0-9]*)=(.*)$/);
  if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
});

const SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = env.SUPABASE_SERVICE_ROLE_KEY;
const MINIMAX_KEY = env.MINIMAX_API_KEY;
const MINIMAX_URL = 'https://api.minimax.io/v1/text/chatcompletion_v2';

if (!SUPABASE_URL || !SERVICE_KEY || !MINIMAX_KEY) {
  console.error('✗ Faltan credenciales en .env.local'); process.exit(1);
}

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const bi = args.indexOf('--batch');
const BATCH = bi >= 0 ? parseInt(args[bi + 1]) || 25 : 25;

async function minimax(messages, temperature = 0.2) {
  const r = await fetch(MINIMAX_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + MINIMAX_KEY },
    body: JSON.stringify({ model: env.MINIMAX_MODEL || 'MiniMax-M2.7', messages, temperature, max_tokens: 4096 }),
  });
  if (!r.ok) throw new Error('MiniMax ' + r.status + ': ' + await r.text().then(t => t.slice(0, 200)));
  const j = await r.json();
  if (j?.base_resp?.status_code && j.base_resp.status_code !== 0) {
    throw new Error('MiniMax API error ' + j.base_resp.status_code + ': ' + (j.base_resp.status_msg || 'unknown'));
  }
  const content = j.choices?.[0]?.message?.content?.trim() || '';
  if (!content) throw new Error('MiniMax devolvió contenido vacío');
  return content;
}

(async () => {
  console.log('📊 Buscando tools con best_for pero sin best_for_es...');
  const rows = await fetch(
    `${SUPABASE_URL}/rest/v1/tools?select=id,slug,best_for&best_for=not.is.null&best_for_es=is.null&limit=1000`,
    { headers: { apikey: SERVICE_KEY, Authorization: 'Bearer ' + SERVICE_KEY } }
  ).then(r => { if (!r.ok) throw new Error('Query ' + r.status); return r.json(); });

  console.log(`  Encontradas: ${rows.length} tools\n`);
  if (!rows.length) { console.log('✓ Nada que hacer.'); process.exit(0); }

  let done = 0, failed = 0;
  for (let i = 0; i < rows.length; i += BATCH) {
    const batch = rows.slice(i, i + BATCH);
    const items = batch.map(t => ({ slug: t.slug, best_for: t.best_for }));
    console.log(`\n🔄 Lote ${Math.floor(i / BATCH) + 1}/${Math.ceil(rows.length / BATCH)} (${batch.length} tools)`);

    try {
      const sys = 'You are a professional EN→ES translator. Return ONLY valid JSON, no markdown, no commentary.';
      const usr = `Translate each "best_for" phrase to natural Spanish (short phrase, max 8 words, no quotes).\n\n${JSON.stringify(items, null, 1)}\n\nReturn ONLY a JSON object mapping each slug to its Spanish translation, e.g. {"slug-one": "frase traducida", ...}`;

      const parseMap = (raw) => {
        const m = raw.match(/\{[\s\S]*\}/);
        if (!m) throw new Error('sin JSON en respuesta');
        // Sanitizar: quitar caracteres de control no escapados y escapes inválidos
        const clean = m[0]
          .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, ' ')
          .replace(/\\(?!["\\\/bfnrtu])/g, '');
        return JSON.parse(clean);
      };

      let map;
      try {
        map = parseMap(await minimax([{ role: 'system', content: sys }, { role: 'user', content: usr }]));
      } catch (e1) {
        // Reintentar en sub-lotes de 5
        console.warn(`  ⚠ JSON inválido en lote (${e1.message}), reintentando en sub-lotes de 5...`);
        map = {};
        for (let s = 0; s < items.length; s += 5) {
          const sub = items.slice(s, s + 5);
          try {
            const rawSub = await minimax([
              { role: 'system', content: sys },
              { role: 'user', content: `Translate each "best_for" phrase to natural Spanish (short phrase, max 8 words, no quotes).\n\n${JSON.stringify(sub, null, 1)}\n\nReturn ONLY a JSON object mapping each slug to its Spanish translation.` },
            ]);
            Object.assign(map, parseMap(rawSub));
          } catch (e2) {
            console.warn(`  ⚠ sub-lote ${s / 5 + 1} falló: ${e2.message}`);
          }
          await new Promise(r => setTimeout(r, 800));
        }
        if (!Object.keys(map).length) throw e1;
      }

      const updates = [];
      for (const t of batch) {
        let es = map[t.slug];
        if (es && typeof es === 'string' && es.trim()) {
          es = es.trim().slice(0, 200);
          updates.push({ id: t.id, best_for_es: es });
        } else {
          console.warn(`  ⚠ sin traducción para ${t.slug}`);
          failed++;
        }
      }

      if (!dryRun && updates.length) {
        // Upsert bulk con on_conflict=id; si falla, PATCH individual
        let okBulk = false;
        const r = await fetch(`${SUPABASE_URL}/rest/v1/tools?on_conflict=id`, {
          method: 'POST',
          headers: {
            apikey: SERVICE_KEY, Authorization: 'Bearer ' + SERVICE_KEY,
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates,return=minimal',
          },
          body: JSON.stringify(updates),
        }).catch(() => null);
        if (r && r.ok) {
          okBulk = true;
        } else if (r) {
          console.warn(`  ⚠ bulk upsert HTTP ${r.status}, probando PATCH individual...`);
        } else {
          console.warn('  ⚠ bulk upsert falló (red), probando PATCH individual...');
        }

        if (!okBulk) {
          for (const u of updates) {
            const rp = await fetch(`${SUPABASE_URL}/rest/v1/tools?id=eq.${u.id}`, {
              method: 'PATCH',
              headers: {
                apikey: SERVICE_KEY, Authorization: 'Bearer ' + SERVICE_KEY,
                'Content-Type': 'application/json', Prefer: 'return=minimal',
              },
              body: JSON.stringify({ best_for_es: u.best_for_es }),
            });
            if (!rp.ok) {
              console.warn(`  ✗ PATCH ${u.id}: ${rp.status}`);
              failed++;
            }
          }
        }
      }
      done += updates.length;
      console.log(`  ✓ ${updates.length} traducidas${dryRun ? ' (dry-run)' : ''} — ej: ${updates[0]?.best_for_es?.slice(0, 50)}`);
    } catch (e) {
      console.error(`  ✗ Error en lote: ${e.message}`);
      failed += batch.length;
    }
    await new Promise(r => setTimeout(r, 1200));
  }

  console.log(`\n✅ Backfill terminado: ${done} OK | ${failed} fallidas`);
  process.exit(failed > 0 && done === 0 ? 1 : 0);
})();

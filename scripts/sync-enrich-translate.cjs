#!/usr/bin/env node
/**
 * Agentia Tools — Reescritura EN + Traducción ES para tools nuevas
 * =================================================================
 * Pipeline completo para las tools añadidas por sync-tools.cjs:
 *
 * 1. Detecta tools sin tagline_es (= sin traduccir)
 * 2. Reescribe description en EN con contenido ÚNICO (no copia Futurepedia)
 * 3. Genera best_for + best_for_es
 * 4. Traduce todos los campos _es
 * 5. Sube a Supabase
 *
 * Uso:
 *   node scripts/sync-enrich-translate.cjs              # Procesa hasta 10 tools sin traducir
 *   node scripts/sync-enrich-translate.cjs --limit 20  # Procesa hasta 20
 *   node scripts/sync-enrich-translate.cjs --dry-run   # Solo diagnostica, no modifica BD
 *
 * Requiere: MINIMAX_API_KEY en .env.local
 */

'use strict';

const fs = require('fs');
const path = require('path');

// Cargar .env.local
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

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('✗ Faltan credenciales Supabase en .env.local'); process.exit(1);
}
if (!MINIMAX_KEY) {
  console.error('✗ Falta MINIMAX_API_KEY en .env.local'); process.exit(1);
}

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const limitArg = args.includes('--limit') ? parseInt(args[args.indexOf('--limit') + 1]) : 10;

// ── MiniMax API ───────────────────────────────────────────────────
async function minimax(messages, temperature = 0.3) {
  const r = await fetch(MINIMAX_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + MINIMAX_KEY },
    body: JSON.stringify({ model: env.MINIMAX_MODEL || 'MiniMax-M2.7', messages, temperature, max_tokens: 2048 }),
  });
  if (!r.ok) throw new Error('MiniMax ' + r.status + ': ' + await r.text().then(t => t.slice(0, 200)));
  const j = await r.json();
  // HTTP 200 puede traer error real en base_resp (ej. modelo deprecado 2069) — no tragárselo
  if (j?.base_resp?.status_code && j.base_resp.status_code !== 0) {
    throw new Error('MiniMax API error ' + j.base_resp.status_code + ': ' + (j.base_resp.status_msg || 'unknown'));
  }
  const content = j.choices?.[0]?.message?.content?.trim() || '';
  if (!content) throw new Error('MiniMax devolvió contenido vacío (sin choices/content)');
  return content;
}

// ── Herramientas de Supabase ────────────────────────────────────────
async function fetchRetry(url, opts = {}, tries = 3) {
  let lastStatus = 0, lastBody = '';
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, opts);
      if (r.ok || r.status === 404) return r;
      lastStatus = r.status;
      lastBody = await r.text().catch(() => '');
      console.warn(`    ⚠ fetchRetry intento ${i + 1}/${tries}: HTTP ${lastStatus} ${lastBody.slice(0, 300)}`);
      await new Promise(r2 => setTimeout(r2, 2000 * (i + 1)));
    } catch (e) {
      if (i === tries - 1) throw e;
      await new Promise(r2 => setTimeout(r2, 2000 * (i + 1)));
    }
  }
  return null;
}

async function querySupabase(sql) {
  const r = await fetchRetry(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
    method: 'POST',
    headers: { apikey: SERVICE_KEY, Authorization: 'Bearer ' + SERVICE_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: sql }),
  });
  if (!r.ok) throw new Error('Supabase RPC error: ' + r.status + ' ' + await r.text().then(t => t.slice(0, 200)));
  return r.json();
}

// Get tools that need translation (no tagline_es)
async function getUntranslatedTools(limit) {
  // Try RPC first, fall back to direct query
  const r = await fetchRetry(
    `${SUPABASE_URL}/rest/v1/tools?select=id,slug,name,tagline,description,features,pros,cons,use_cases,best_for,tagline_es,description_es,features_es,pros_es,cons_es,use_cases_es,best_for_es&tagline_es=is.null&tagline=not.is.null&order=created_at&limit=${limit}`,
    { headers: { apikey: SERVICE_KEY, Authorization: 'Bearer ' + SERVICE_KEY } }
  );
  if (!r.ok) throw new Error('Query error: ' + r.status);
  const rows = await r.json();
  return Array.isArray(rows) ? rows : [];
}

// ── Helpers ────────────────────────────────────────────────────────
// Strip URLs, affiliate links and pipe chars from text
function cleanText(text) {
  if (!text) return '';
  return text
    .replace(/https?:\/\/[^\s]+/gi, '')
    .replace(/\|/g, '')
    .replace(/[{}()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// ── Reescritura de description EN ─────────────────────────────────
/**
 * Genera una descripción EN única que NO sea copia de Futurepedia.
 * Usa el nombre de la herramienta + categoría + features para crear
 * una descripción original con el mismo significado.
 */
async function rewriteDescriptionEN(tool) {
  const { name, tagline, features = [], category } = tool;
  const featureList = Array.isArray(features) ? features.slice(0, 5).join('; ') : '';

  const systemPrompt = `You are an expert copywriter for AI tool directories. Write original, engaging descriptions in English that are unique and do not copy content from other sources. NEVER copy text from other websites. Create fresh original content that accurately describes the tool.`;

  const userPrompt = `Write a unique, original description in English (2-3 sentences) for the following AI tool.

Tool name: ${name || tool.slug}
Tagline: ${tagline || 'N/A'}
Category: ${category || 'productivity'}
Key features: ${featureList || 'N/A'}

Requirements:
- Write 2-3 sentences only
- Be specific about what the tool does
- Mention the primary use case
- Do NOT copy text from any other website
- Write in English
- Do NOT use quotes in your response
- Start with the tool name or a general description`;

  return minimax([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ], 0.3);
}

// ── Generar best_for EN ────────────────────────────────────────────
async function generateBestForEN(tool) {
  const { name, tagline, description, features = [], use_cases = [], category } = tool;
  const feats = Array.isArray(features) ? features.slice(0, 4).join('; ') : '';
  const uc = Array.isArray(use_cases) ? use_cases.slice(0, 3).join('; ') : '';

  const userPrompt = `Given the following AI tool, what is the BEST use case for it? Answer in ONE short phrase (max 8 words) in English.

Tool: ${name || tool.slug}
Tagline: ${tagline || ''}
Features: ${feats}
Use cases: ${uc}
Category: ${category || 'productivity'}

Answer with ONLY the best use case phrase, nothing else. Examples: "Creating marketing copy", "Building AI agents", "Generating realistic images", "Writing code faster"`;

  const result = await minimax([
    { role: 'system', content: 'You are a helpful assistant. Answer with ONLY a short phrase, no quotes, no explanation.' },
    { role: 'user', content: userPrompt },
  ], 0.2);
  return result.slice(0, 100);
}

// ── Traducción ES ─────────────────────────────────────────────────
async function translateFields(tool) {
  const { name, tagline, description, features = [], pros = [], cons = [], use_cases = [], best_for } = tool;

  const systemPrompt = `You are a professional translator. Translate the following content from English to Spanish. Maintain the tone (professional but accessible). Keep lists as JSON arrays. Never invent content — translate exactly what's provided.`;

  const content = {
    name: name || tool.slug,
    tagline: tagline || '',
    description: description || '',
    features: features.slice(0, 8),
    pros: pros.slice(0, 5),
    cons: cons.slice(0, 5),
    use_cases: (use_cases || []).slice(0, 6),
    best_for: best_for || '',
  };

  const userPrompt = `Translate to Spanish (Latin American and Spanish Spanish, natural tone):

${JSON.stringify(content, null, 2)}

Return ONLY valid JSON with this exact structure:
{
  "tagline_es": "...",
  "description_es": "...",
  "features_es": [...],
  "pros_es": [...],
  "cons_es": [...],
  "use_cases_es": [...],
  "best_for_es": "..."
}`;

  const result = await minimax([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ], 0.2);

  try {
    // Extract JSON from response
    const jsonMatch = result.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found');
    return JSON.parse(jsonMatch[0]);
  } catch (e) {
    // NO hacer fallback silencioso: copiar EN en campos _es envenena la BD
    // (la tool parecería traducida y nunca se reprocesaría). Mejor fallar y reintentar.
    throw new Error('translateFields: respuesta JSON inválida del modelo (' + e.message + ')');
  }
}

// ── Actualizar Supabase ────────────────────────────────────────────
async function updateTool(id, updates) {
  const r = await fetchRetry(`${SUPABASE_URL}/rest/v1/tools?id=eq.${id}`, {
    method: 'PATCH',
    headers: {
      apikey: SERVICE_KEY,
      Authorization: 'Bearer ' + SERVICE_KEY,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal'
    },
    body: JSON.stringify(updates),
  });
  if (!r) throw new Error('updateTool: fetchRetry returned null/undefined');
  if (!r.ok) {
    const text = await r.text().catch(() => '');
    throw new Error('Update error: ' + r.status + ' ' + text.slice(0, 200));
  }
  return r.ok;
}

// ── Main ───────────────────────────────────────────────────────────
(async () => {
  console.log('\n╔═══════════════════════════════════════════════════════╗');
  console.log('║  Sync Enrich + Translate (EN rewrite + ES translate) ║');
  console.log('╚═══════════════════════════════════════════════════════╝\n');

  if (dryRun) console.log('⚠ MODO DRY-RUN — no se modificará la BD\n');

  // 1. Obtener tools sin traducir
  console.log('📊 Buscando tools sin traducción...');
  const tools = await getUntranslatedTools(limitArg);
  console.log(`  Encontradas: ${tools.length} tools sin tagline_es\n`);

  if (!tools.length) {
    console.log('✓ No hay tools pendientes de traducir.');
    process.exit(0);
  }

  let ok = 0, err = 0;

  for (const tool of tools) {
    console.log(`\n🔄 ${tool.name || tool.slug} (${tool.slug})`);

    // Clean tool data before processing (remove URLs, affiliate links)
    const cleaned = {
      ...tool,
      tagline: cleanText(tool.tagline),
      description: cleanText(tool.description),
      features: (tool.features || []).map(cleanText),
      pros: (tool.pros || []).map(cleanText),
      cons: (tool.cons || []).map(cleanText),
      use_cases: (tool.use_cases || []).map(cleanText),
    };

    try {
      // 1. Reescribir description EN (única, no copia Futurepedia)
      console.log('  📝 Reescribiendo description EN...');
      let newDescription = cleaned.description || '';
      try {
        newDescription = await rewriteDescriptionEN(cleaned);
        console.log('    ✓ EN description reescrita');
      } catch (e) {
        console.warn('    ⚠ Falló rewrite EN, manteniendo original');
        newDescription = cleaned.description || '';
      }
      // Nunca sobrescribir la description EN con contenido vacío (protección anti-wipe)
      if (!newDescription || !newDescription.trim()) {
        throw new Error('rewriteDescriptionEN devolvió vacío — abortando tool (no se toca la BD)');
      }

      // 2. Generar best_for EN
      console.log('  🎯 Generando best_for EN...');
      let bestFor = '';
      try {
        bestFor = await generateBestForEN(cleaned);
        console.log('    ✓ best_for:', bestFor.slice(0, 50));
      } catch (e) {
        console.warn('    ⚠ Falló best_for EN');
      }

      // 3. Traducir todo al ES (usar el best_for recién generado, no el antiguo de BD)
      console.log('  🌐 Traduciendo campos ES...');
      const es = await translateFields({ ...cleaned, best_for: bestFor || cleaned.best_for });
      console.log('    ✓ tagline_es:', es.tagline_es?.slice(0, 40) || '(vacío)');
      console.log('    ✓ features_es:', es.features_es?.length || 0, 'items');
      console.log('    ✓ pros_es:', es.pros_es?.length || 0, 'items');
      console.log('    ✓ cons_es:', es.cons_es?.length || 0, 'items');
      console.log('    ✓ use_cases_es:', es.use_cases_es?.length || 0, 'items');
      console.log('    ✓ best_for_es:', es.best_for_es?.slice(0, 40) || '(vacío)');

      if (dryRun) {
        console.log('  ⏭ DRY-RUN — saltando update');
      } else {
        // 4. Construir updates (sanear varchar: tagline_es max 500 chars — evita HTTP 22001)
        const clampVarchar = (s, max) => {
          if (!s || s.length <= max) return s;
          const cut = s.slice(0, max);
          const lastSpace = cut.lastIndexOf(' ');
          return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trim();
        };
        const updates = {
          description: newDescription,
          best_for: bestFor || null,
          tagline_es: es.tagline_es ? clampVarchar(es.tagline_es, 500) : null,
          description_es: es.description_es || null,
          features_es: es.features_es || [],
          pros_es: es.pros_es || [],
          cons_es: es.cons_es || [],
          use_cases_es: es.use_cases_es || [],
          best_for_es: es.best_for_es || null,
          updated_at: new Date().toISOString(),
        };

        // 5. Subir a Supabase
        await updateTool(tool.id, updates);
        console.log('  ✓ Actualizado en Supabase');
      }

      ok++;
    } catch (e) {
      console.error('  ✗ Error:', e.message);
      err++;
    }

    // Rate limit MiniMax — pausa entre herramientas
    await new Promise(r => setTimeout(r, 1500));
  }

  console.log('\n╔═══════════════════════════════════════════════════════╗');
  console.log(`║  Resultado: ${ok} OK | ${err} errores ║`);
  console.log('╚═══════════════════════════════════════════════════════╝\n');

  process.exit(err > 0 ? 1 : 0);
})();

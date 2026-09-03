#!/usr/bin/env node
/**
 * Agentia Tools — Sincronización periódica con Futurepedia
 * =========================================================
 * Detecta NUEVAS tools (en sitemap, no en BD), RETIRADAS (en BD,
 * no en sitemap) y genera el pipeline incremental.
 *
 * Modos (estilo Sergio: primero reporte, luego acción):
 *   node scripts/sync-tools.cjs --report
 *     → diff completo sitemap↔BD, guarda .sync-report.json, NO toca BD
 *   node scripts/sync-tools.cjs --prepare [--limit N]
 *     → scrapea hasta N tools nuevas (default 10) vía la lógica
 *       probada de scrape-full.cjs, guarda en .sync-new-batch.json
 *   node scripts/sync-tools.cjs --apply
 *     → sube el batch preparado a Supabase (upsert onConflict slug),
 *        descarga logos a public/logos/, marca updated_at
 *   node scripts/sync-tools.cjs --mark-retired
 *     → pone source_url+=' [RETIRED fecha]' en retiradas detectadas
 *        (no borra nada; el frontend puede filtrar por esto)
 *
 * El cron semanal ejecuta: --report y entrega el informe a Sergio.
 * Sergio decide: "aplica N nuevas" o "marca retiradas".
 */
'use strict';

const fs = require('fs');
const path = require('path');

// Cargar .env.local manualmente (sin dotenv, como el resto del proyecto)
const envPath = path.join(__dirname, '..', '.env.local');
const env = {};
fs.readFileSync(envPath, 'utf8').split('\n').forEach(l => {
  const m = l.match(/^([A-Z_][A-Z_0-9]*)=(.*)$/);
  if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
});

const SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = env.SUPABASE_SERVICE_ROLE_KEY;
const SITEMAP_URL = 'https://www.futurepedia.io/sitemap_tools.xml';
const SITEMAP_CACHE = '/tmp/futurepedia-sitemap.xml';
const REPORT_FILE = path.join(__dirname, '..', '.sync-report.json');
const BATCH_FILE = path.join(__dirname, '..', '.sync-new-batch.json');
const LOGOS_DIR = path.join(__dirname, '..', 'public', 'logos');

const args = process.argv.slice(2);
const mode = args[0] || '--report';
const limitArg = args.includes('--limit') ? parseInt(args[args.indexOf('--limit') + 1]) : 10;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('✗ Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local');
  process.exit(1);
}

// ── Fetch con reintentos ────────────────────────────────────────────
async function fetchRetry(url, opts = {}, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      return await fetch(url, opts);
    } catch (e) {
      if (i === tries - 1) throw e;
      await new Promise(r => setTimeout(r, 2000 * (i + 1)));
    }
  }
}

// ── Sitemap fresco (cache 1h como scrape-full) ─────────────────────
async function getSitemap() {
  const stat = fs.existsSync(SITEMAP_CACHE) ? fs.statSync(SITEMAP_CACHE) : null;
  const fresh = stat && (Date.now() - stat.mtimeMs) < 3600_000;
  if (fresh) return fs.readFileSync(SITEMAP_CACHE, 'utf8');
  console.log('📡 Bajando sitemap fresco de Futurepedia...');
  const r = await fetchRetry(SITEMAP_URL, { headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36' } });
  if (!r.ok) throw new Error('sitemap HTTP ' + r.status);
  const xml = await r.text();
  fs.writeFileSync(SITEMAP_CACHE, xml);
  console.log('  ✓ ' + xml.length + ' bytes cacheados');
  return xml;
}

function parseSlugs(xml) {
  const slugs = new Set();
  for (const m of xml.matchAll(/\/tool\/([^<\s?]+)<\/loc>/g)) {
    slugs.add(m[1].toLowerCase().trim());
  }
  return slugs;
}

// ── BD: slugs actuales ──────────────────────────────────────────────
async function getDbSlugs() {
  const all = [];
  let offset = 0;
  while (true) {
    const r = await fetchRetry(`${SUPABASE_URL}/rest/v1/tools?select=slug,source_url,website_url,name&order=slug&limit=1000&offset=${offset}`, {
      headers: { apikey: SERVICE_KEY, Authorization: 'Bearer ' + SERVICE_KEY },
    });
    if (!r.ok) throw new Error('BD HTTP ' + r.status + ' ' + (await r.text()).slice(0, 100));
    const rows = await r.json();
    if (!rows.length) break;
    all.push(...rows);
    if (rows.length < 1000) break;
    offset += 1000;
  }
  return all;
}

// ── Scrape de una tool nueva vía HTML + JSON-LD (sin Playwright) ──
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

async function scrapeOne(slug) {
  const r = await fetchRetry(`https://www.futurepedia.io/tool/${slug}`, {
    headers: { 'User-Agent': UA, Accept: 'text/html', 'Accept-Language': 'en' },
  });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const html = await r.text();

  const out = { slug };

  // 1. JSON-LD estructurado (name, description, rating, reviews, author)
  //    Solo existe en tools CON reviews; el resto usa meta description
  const ld = html.match(/<script id="tool-structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (ld) {
    try {
      const j = JSON.parse(ld[1]);
      out.name = j.name;
      out.description = j.description || null;
      if (j.aggregateRating) {
        out.avg_rating = parseFloat(j.aggregateRating.ratingValue) || null;
        out.review_count = parseInt(j.aggregateRating.ratingCount) || 0;
      }
      if (Array.isArray(j.review)) {
        out.reviews_sample = j.review.slice(0, 3).map(rv => ({
          author: rv.author?.name, body: (rv.reviewBody || '').slice(0, 200),
          rating: rv.reviewRating?.ratingValue,
        }));
      }
    } catch { /* JSON-LD corrupto → seguir con lo que haya */ }
  }
  if (!out.description) {
    const meta = html.match(/<meta name="description" content="([^"]{0,600})"/);
    if (meta) out.description = meta[1];
  }
  if (!out.name) {
    const h1 = html.match(/<h1[^>]*>([^<]+)<\/h1>/);
    if (!h1) return null;
    out.name = h1[1].trim();
  }

  // 2. Logo: primer cdn2.futurepedia.io del layout de ficha (patrón 32x32)
  //    Fallback: cualquier imagen cdn2 con hash
  let logo = html.match(/https:\/\/cdn2\.futurepedia\.io\/[^"'?\s]+-32x32\.svg/);
  if (!logo) logo = html.match(/https:\/\/cdn2\.futurepedia\.io\/[a-f0-9]{16,}-[^"'?\s]+\.(?:svg|png|webp)/);
  out.logo_url = logo ? logo[0] : null;

  // 3. Website oficial: link saliente con utm_source=futurepedia
  const web = html.match(/href="(https?:\/\/(?!www\.futurepedia)[^"]*utm_source=futurepedia[^"]*)"/);
  if (web) out.website_url = web[1].split('?utm_source')[0];

  // 4. Pricing badge (elementos cortos tras el h1)
  const h1i = html.indexOf('<h1');
  const seg = html.slice(h1i, h1i + 6000).replace(/<svg[\s\S]*?<\/svg>/g, '');
  const badges = [...seg.matchAll(/>([A-Z][A-Za-z &+-]{2,28})<(?:\/span|\/a|\/div|\/p)>/g)].map(m => m[1]);
  const pricingBadge = badges.find(b => /free|paid|trial|contact|open/i.test(b)) || null;
  out.pricing_badge = pricingBadge;

  // 5. Categorías: links a /category/ o /categories/
  const cats = new Set();
  for (const m of html.matchAll(/href="\/(?:category|categories)\/([a-z0-9-]+)"/g)) cats.add(m[1]);
  out.categories = [...cats].slice(0, 6);

  // 6. Features (h3 id="key-features" → li con strong)
  const feats = [];
  const kf = html.match(/id="key-features">[\s\S]*?<ul[^>]*>([\s\S]*?)<\/ul>/);
  if (kf) {
    for (const li of kf[1].matchAll(/<li[^>]*><strong>([^<]+):?<\/strong>\s*([\s\S]*?)<\/li>/g)) {
      feats.push((li[1].trim() + ': ' + li[2].replace(/<[^>]+>/g, '').trim()).slice(0, 300));
    }
    if (!feats.length) {
      for (const li of kf[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)) {
        const txt = li[1].replace(/<[^>]+>/g, '').trim();
        if (txt) feats.push(txt.slice(0, 300));
      }
    }
  }
  out.features = feats;

  // 7. Pros / Cons (h3 "Pros" / "Cons" → ul li)
  const grabList = (label) => {
    const re = new RegExp('>' + label + '<\\/h3>[\\s\\S]*?<ul[^>]*>([\\s\\S]*?)<\\/ul>');
    const m = html.match(re);
    if (!m) return [];
    return [...m[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)]
      .map(li => li[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim())
      .filter(Boolean).slice(0, 8);
  };
  out.pros = grabList('Pros');
  out.cons = grabList('Cons');

  // 8. Use Cases — sección "Who is Using {tool}?" → <ul> con los use cases
  //    Fallback: busca "Use Cases" como h3 antiguo
  let uc = html.match(/id="who-is-using[^"]*"[\s\S]{0,100}?<ul[^>]*>([\s\S]*?)<\/ul>/);
  if (!uc) uc = html.match(/Use Cases<?\/h[23]>?[\s\S]{0,80}?<ul[^>]*>([\s\S]*?)<\/ul>/) ||
                       html.match(/id="use-cases">[\s\S]*?<ul[^>]*>([\s\S]*?)<\/ul>/);
  out.use_cases = uc ? [...uc[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)]
    .map(li => li[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim())
    .filter(Boolean).slice(0, 8) : [];

  return out;
}

// Logo de Futurepedia (patrón CDN ya conocido del proyecto)
// Fallbacks: 1) cdn2.futurepedia 2) Google favicon 128px del sitio oficial
async function downloadLogo(slug, logoUrl, websiteUrl) {
  const dest = path.join(LOGOS_DIR, slug + '.png');
  if (fs.existsSync(dest)) return dest;
  const sources = [];
  if (logoUrl) sources.push(logoUrl);
  if (websiteUrl) sources.push('https://www.google.com/s2/favicons?domain=' + new URL(websiteUrl).hostname + '&sz=128');
  for (const src of sources) {
    try {
      const r = await fetchRetry(src, { headers: { 'User-Agent': 'Mozilla/5.0' }, redirect: 'follow' });
      if (!r.ok) continue;
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length < 500) continue; // placeholder vacío
      const isImg = /^image\//.test(r.headers.get('content-type') || '') || buf[0] === 0x89 || (buf[0] === 0x89 && buf[1] === 0x50);
      if (!isImg) continue;
      fs.writeFileSync(dest, buf);
      return dest;
    } catch { /* siguiente fuente */ }
  }
  return null;
}

// ── MODO --report ───────────────────────────────────────────────────
async function report() {
  const t0 = Date.now();
  const xml = await getSitemap();
  const sitemapSlugs = parseSlugs(xml);
  console.log('  sitemap: ' + sitemapSlugs.size + ' tools');

  const dbRows = await getDbSlugs();
  const dbMap = new Map(dbRows.map(r => [r.slug.toLowerCase(), r]));
  console.log('  BD: ' + dbMap.size + ' tools');

  const nuevas = [...sitemapSlugs].filter(s => !dbMap.has(s)).sort();
  const retiradas = dbRows.filter(r => sitemapSlugs.has(r.slug.toLowerCase()) === false && !(r.source_url || '').includes('[RETIRED')).map(r => r.slug);

  console.log('\n════════════════════════════════════════');
  console.log('  NUEVAS (' + nuevas.length + ') — en Futurepedia, no en BD');
  console.log('════════════════════════════════════════');
  nuevas.slice(0, 20).forEach(s => console.log('  + ' + s));
  if (nuevas.length > 20) console.log('  ... y ' + (nuevas.length - 20) + ' más (ver .sync-report.json)');

  console.log('\n════════════════════════════════════════');
  console.log('  RETIRADAS (' + retiradas.length + ') — en BD, fuera de Futurepedia');
  console.log('════════════════════════════════════════');
  retiradas.slice(0, 15).forEach(s => console.log('  - ' + s));
  if (retiradas.length > 15) console.log('  ... y ' + (retiradas.length - 15) + ' más');

  const rep = {
    generated_at: new Date().toISOString(),
    sitemap_count: sitemapSlugs.size,
    db_count: dbMap.size,
    nuevas_count: nuevas.length,
    retiradas_count: retiradas.length,
    nuevas,
    retiradas,
  };
  fs.writeFileSync(REPORT_FILE, JSON.stringify(rep, null, 2));
  console.log('\n✓ Reporte guardado en .sync-report.json (' + ((Date.now() - t0) / 1000).toFixed(1) + 's)');
  return rep;
}

// ── MODO --prepare ──────────────────────────────────────────────────
async function prepare() {
  const rep = fs.existsSync(REPORT_FILE)
    ? JSON.parse(fs.readFileSync(REPORT_FILE, 'utf8'))
    : await report();
  const slugs = rep.nuevas.slice(0, limitArg);
  console.log('Preparando ' + slugs.length + ' tools nuevas (de ' + rep.nuevas_count + ')...\n');

  const out = [];
  for (const slug of slugs) {
    try {
      const data = await scrapeOne(slug);
      if (!data) { console.log('  ✗ ' + slug + ' — 404, saltando'); continue; }
      const logoPath = await downloadLogo(slug, data.logo_url || data.logo, out_website_url(data));
      out.push({ slug, data, logo: logoPath ? '/logos/' + slug + '.png' : null });
      console.log('  ✓ ' + slug + (logoPath ? ' +logo' : ' sin logo'));
    } catch (e) {
      console.log('  ✗ ' + slug + ' — ' + e.message);
    }
    await new Promise(r => setTimeout(r, 2500 + Math.random() * 2000)); // anti-ban 2.5-4.5s
  }
  fs.writeFileSync(BATCH_FILE, JSON.stringify({ generated_at: new Date().toISOString(), tools: out }, null, 2));
  console.log('\n✓ Batch guardado en .sync-new-batch.json (' + out.length + ' tools). Ejecuta --apply para subir.');
}

// ── MODO --apply ────────────────────────────────────────────────────
const HISTORY_FILE = path.join(__dirname, '..', '.sync-history.jsonl');

function appendHistory(entry) {
  try {
    fs.appendFileSync(HISTORY_FILE, JSON.stringify(entry) + '\n');
  } catch (e) { console.error('  ⚠ no pude escribir historial: ' + e.message); }
}

async function apply() {
  if (!fs.existsSync(BATCH_FILE)) { console.error('✗ No hay .sync-new-batch.json. Ejecuta --prepare primero.'); process.exit(1); }
  const { tools } = JSON.parse(fs.readFileSync(BATCH_FILE, 'utf8'));
  console.log('Subiendo ' + tools.length + ' tools a Supabase...\n');
  const okList = [];
  for (const t of tools) {
    const d = t.data || {};
    const rec = {
      name: d.name || t.slug,
      slug: t.slug,
      tagline: (d.tagline || d.description || '').slice(0, 500) || null,
      description: d.description || 'AI tool listed on Futurepedia.', // NOT NULL
      website_url: d.website_url || d.url || d.link || ('https://www.futurepedia.io/tool/' + t.slug), // NOT NULL
      logo_url: t.logo,
      source_url: 'https://www.futurepedia.io/tool/' + t.slug,
      category: mapCategory(d.categories && d.categories[0]),
      categories: Array.isArray(d.categories) ? d.categories.map(c => String(c).toLowerCase()) : [],
      api_available: false,
      features: d.features || [], pros: d.pros || [], cons: d.cons || [], use_cases: d.use_cases || [], // NOT NULL arrays
      avg_rating: d.avg_rating || null,
      review_count: d.review_count || 0,
      pricing_type: inferPricing(d),
      original_source: 'futurepedia-sync-' + new Date().toISOString().slice(0, 10),
      updated_at: new Date().toISOString(),
    };
    const r = await fetchRetry(`${SUPABASE_URL}/rest/v1/tools?on_conflict=slug`, {
      method: 'POST',
      headers: { apikey: SERVICE_KEY, Authorization: 'Bearer ' + SERVICE_KEY, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(rec),
    });
    if (r.ok) {
      okList.push(t.slug);
      console.log('  ✓ ' + t.slug);
    }
    else console.log('  ✗ ' + t.slug + ' — HTTP ' + r.status + ' ' + (await r.text()).slice(0, 80));
  }
  // Historial persistente de tools añadidas/actualizadas
  if (okList.length) {
    appendHistory({
      date: new Date().toISOString(),
      applied: okList,
      nombres: tools.filter(t => okList.includes(t.slug)).map(t => (t.data && t.data.name) || t.slug),
    });
    console.log('✓ Historial: ' + okList.length + ' tools registradas en .sync-history.jsonl');
  }
  console.log('\n✓ Subidas: ' + okList.length + '/' + tools.length);
  console.log('NEXT: traducir (run-translate-batch.cjs) y embeber (generate-embeddings.cjs) las nuevas.');
}

function inferPricing(d) {
  const p = String(d.pricing || d.pricing_type || d.pricing_badge || '').toLowerCase();
  if (p.includes('free')) return 'freemium';
  if (p.includes('paid') || p.includes('contact')) return 'paid';
  if (p.includes('open')) return 'open-source';
  return 'freemium';
}

// Website oficial de los datos scrapeados (para fallback de favicon)
function out_website_url(d) {
  return d.website_url || null;
}

// Mapear categoría de Futurepedia al enum del frontend (7 categorías)
function mapCategory(cat) {
  if (!cat) return 'productivity';
  const c = String(cat).toLowerCase();
  if (/agent|autonom/.test(c)) return 'agents';
  if (/market|seo|advertis|social|content/.test(c)) return 'marketing';
  if (/support|customer|chatbot/.test(c)) return 'support';
  if (/analy|data|bi|report/.test(c)) return 'analytics';
  if (/code|dev|program/.test(c)) return 'code';
  if (/video|image|audio|voice|music|design|art/.test(c)) return 'productivity';
  if (/product|task|note|automation|workflow/.test(c)) return 'productivity';
  return 'productivity';
}

// ── MODO --mark-retired ─────────────────────────────────────────────
async function markRetired() {
  const rep = fs.existsSync(REPORT_FILE)
    ? JSON.parse(fs.readFileSync(REPORT_FILE, 'utf8'))
    : await report();
  const stamp = new Date().toISOString().slice(0, 10);
  console.log('Marcando ' + rep.retiradas.length + ' tools como retiradas (no se borran)...\n');
  let ok = 0;
  for (const slug of rep.retiradas) {
    const r = await fetchRetry(`${SUPABASE_URL}/rest/v1/tools?slug=eq.${encodeURIComponent(slug)}`, {
      method: 'PATCH',
      headers: { apikey: SERVICE_KEY, Authorization: 'Bearer ' + SERVICE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ source_url: `[RETIRED ${stamp}] futurepedia removed`, updated_at: new Date().toISOString() }),
    });
    if (r.ok) ok++; else console.log('  ✗ ' + slug + ' — HTTP ' + r.status);
    await new Promise(r => setTimeout(r, 150));
  }
  console.log('✓ Marcadas: ' + ok + '/' + rep.retiradas.length + ' con [RETIRED ' + stamp + ']');
}

// ── MODO --informe ──────────────────────────────────────────────────
// Resumen legible de las actualizaciones (hoy por defecto, --days N para más)
async function informe() {
  const daysIdx = args.indexOf('--days');
  const days = daysIdx > -1 ? parseInt(args[daysIdx + 1]) || 1 : 1;
  const desde = Date.now() - days * 86400_000;
  const lineas = fs.existsSync(HISTORY_FILE) ? fs.readFileSync(HISTORY_FILE, 'utf8').trim().split('\n').filter(Boolean) : [];
  const entries = lineas.map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(e => e && Date.parse(e.date) >= desde);
  if (!entries.length) {
    console.log('Sin actualizaciones registradas en los últimos ' + days + ' día(s).');
    return;
  }
  console.log('══════ INFORME DE ACTUALIZACIÓN — Agentia Tools ══════');
  console.log('Ventana: últimos ' + days + ' día(s)\n');
  let total = 0;
  const porDia = {};
  for (const e of entries) {
    const dia = e.date.slice(0, 10);
    porDia[dia] = porDia[dia] || [];
    porDia[dia].push(...e.nombres.map((n, i) => ({ nombre: n, slug: e.applied[i] })));
    total += e.applied.length;
  }
  for (const [dia, tools] of Object.entries(porDia)) {
    console.log('📅 ' + dia + ' — ' + tools.length + ' tools');
    for (const t of tools) console.log('   • ' + t.nombre + ' (' + t.slug + ')');
  }
  console.log('\nTOTAL: ' + total + ' herramientas actualizadas');
}

// ── main ────────────────────────────────────────────────────────────
(async () => {
  try {
    if (mode === '--report') await report();
    else if (mode === '--prepare') await prepare();
    else if (mode === '--apply') await apply();
    else if (mode === '--mark-retired') await markRetired();
    else if (mode === '--informe') await informe();
    else { console.log('Modos: --report | --prepare [--limit N] | --apply | --mark-retired | --informe [--days N]'); process.exit(1); }
  } catch (e) {
    console.error('✗ ' + e.message);
    process.exit(1);
  }
})();

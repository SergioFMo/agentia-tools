#!/usr/bin/env node
/**
 * Fix missing/invisible logos:
 *  - Tools with logo_url NULL: fetch apple-touch-icon / og:image / favicon from their website
 *  - White-only logos (invisible on light bg): tint dark as last resort
 * Usage: node fix-logos-round2.cjs
 */
require('dotenv').config({ path: './.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const sharp = require('sharp');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);
const LOGOS_DIR = path.join(__dirname, '..', 'public', 'logos');
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

function fetchBuffer(url, timeoutMs = 12000, depth = 0) {
  return new Promise((resolve, reject) => {
    if (depth > 4) return reject(new Error('too many redirects'));
    const mod = url.startsWith('https') ? https : http;
    const req = mod.get(url, { headers: { 'User-Agent': UA, Accept: 'image/*,text/html;q=0.9,*/*;q=0.8' }, timeout: timeoutMs }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        const next = new URL(res.headers.location, url).toString();
        return resolve(fetchBuffer(next, timeoutMs, depth + 1));
      }
      if (res.statusCode !== 200) { res.resume(); return reject(new Error(`HTTP ${res.statusCode}`)); }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ buf: Buffer.concat(chunks), finalUrl: url }));
      res.on('error', reject);
    });
    req.on('timeout', () => { req.destroy(); reject(new Error('timeout')); });
    req.on('error', reject);
  });
}

async function fetchHtml(url) {
  const { buf } = await fetchBuffer(url, 12000);
  return buf.toString('utf8');
}

// Extraer candidatos de logo del HTML
function extractIconCandidates(html, baseUrl) {
  const cands = [];
  const push = (href, prio) => {
    if (!href) return;
    try { cands.push({ url: new URL(href, baseUrl).toString(), prio }); } catch {}
  };
  // apple-touch-icon (suele ser PNG de calidad)
  const apple = html.match(/<link[^>]+rel=["'][^"']*apple-touch-icon[^"']*["'][^>]*>/gi) || [];
  for (const tag of apple) push((tag.match(/href=["']([^"']+)["']/i) || [])[1], 1);
  // icon png/svg
  const icons = html.match(/<link[^>]+rel=["'][^"']*icon[^"']*["'][^>]*>/gi) || [];
  for (const tag of icons) {
    const href = (tag.match(/href=["']([^"']+)["']/i) || [])[1];
    if (href && /\.(png|svg)(\?|$)/i.test(href)) push(href, 2);
  }
  // og:image (a veces banner, pero mejor que nada)
  const og = html.match(/<meta[^>]+property=["']og:image["'][^>]*>/i);
  if (og) push((og[0].match(/content=["']([^"']+)["']/i) || [])[1], 4);
  // favicon.ico raíz como último recurso
  try { cands.push({ url: new URL('/favicon.ico', baseUrl).toString(), prio: 5 }); } catch {}
  cands.sort((a, b) => a.prio - b.prio);
  return cands;
}

function sniffExt(buf) {
  if (buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.slice(0, 3).toString('hex') === 'ffd8ff') return 'jpg';
  if (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') return 'webp';
  if (buf.slice(0, 4).toString('hex') === '00000100' || (buf[0] === 0x00 && buf[1] === 0x00 && buf[2] === 0x01)) return 'ico';
  if (buf.slice(0, 5).toString().includes('<svg')) return 'svg';
  return null;
}

async function isMostlyWhite(buf) {
  try {
    const { data, info } = await sharp(buf).resize(64, 64, { fit: 'inside' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let transparent = 0, white = 0, color = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 20) { transparent++; continue; }
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      if (r > 225 && g > 225 && b > 225) white++; else color++;
    }
    const visible = white + color;
    return visible > 0 && color / visible < 0.02; // <2% de color = logo blanco
  } catch { return false; }
}

async function tintDark(srcPath, destPath) {
  // Multiplica el blanco a un gris-morado oscuro preservando alpha
  await sharp(srcPath).png().tint({ r: 90, g: 80, b: 130 }).toFile(destPath);
}

async function main() {
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║  Fix logos: NULL + blancos invisibles        ║');
  console.log('╚══════════════════════════════════════════════╝\n');

  // 1) Tools sin logo
  const { data: missing } = await supabase.from('tools')
    .select('slug,name,website_url').is('logo_url', null);
  console.log(`Tools sin logo: ${missing ? missing.length : 0}\n`);

  let okCount = 0, failCount = 0;
  const updates = [];

  for (const t of missing || []) {
    if (!t.website_url) { console.log(`✗ ${t.slug}: sin website_url`); failCount++; continue; }
    let saved = null;
    try {
      console.log(`→ ${t.name} (${t.slug})`);
      const html = await fetchHtml(t.website_url);
      const cands = extractIconCandidates(html, t.website_url);
      for (const c of cands.slice(0, 4)) {
        try {
          const { buf } = await fetchBuffer(c.url, 10000);
          if (buf.length < 400) continue;
          const ext = sniffExt(buf);
          if (!ext) continue;
          let finalBuf = buf, finalExt = ext;
          if (ext !== 'png') {
            try {
              finalBuf = await sharp(buf).png().toBuffer();
              finalExt = 'png';
            } catch {
              // ico/svg no convertible → guardar tal cual
              finalBuf = buf; finalExt = ext;
            }
          }
          if (await isMostlyWhite(finalBuf)) {
            // logo blanco → tiñe oscuro antes de guardar
            const tmp = path.join(LOGOS_DIR, `_tmp_${t.slug}.${finalExt}`);
            fs.writeFileSync(tmp, finalBuf);
            const tinted = path.join(LOGOS_DIR, `${t.slug}.${finalExt}`);
            await tintDark(tmp, tinted);
            fs.unlinkSync(tmp);
            finalBuf = fs.readFileSync(tinted);
            console.log(`   ✓ ${c.url.slice(0, 70)} (blanco→tint)`);
          } else {
            fs.writeFileSync(path.join(LOGOS_DIR, `${t.slug}.${finalExt}`), finalBuf);
            console.log(`   ✓ ${c.url.slice(0, 70)}`);
          }
          saved = `/logos/${t.slug}.${finalExt}`;
          break;
        } catch (e) { /* siguiente candidato */ }
      }
    } catch (e) {
      console.log(`   ✗ web inaccesible: ${e.message}`);
    }
    if (saved) {
      updates.push({ slug: t.slug, logo_url: saved });
      okCount++;
    } else {
      console.log(`   ✗ SIN LOGO para ${t.slug}`);
      failCount++;
    }
  }

  // 2) Logos existentes pero blancos (bella & cia)
  console.log('\n— Chequeando logos existentes blancos —');
  const { data: withLogo } = await supabase.from('tools')
    .select('slug,logo_url').like('logo_url', '/logos/%').limit(2000);
  let tinted = 0;
  for (const t of (withLogo || [])) {
    const p = path.join(__dirname, '..', 'public', t.logo_url);
    if (!fs.existsSync(p)) continue;
    try {
      const buf = fs.readFileSync(p);
      if (!/\.(png|webp)$/i.test(p)) continue;
      if (!(await isMostlyWhite(buf))) continue;
      const tintedPath = p.replace(/\.png$/i, '').replace(/\.webp$/i, '') + '.png';
      const tmp = tintedPath + '.tmp.png';
      await tintDark(p, tmp);
      fs.renameSync(tmp, tintedPath);
      // si el nombre cambia (webp→png), actualizar DB
      const newUrl = '/logos/' + path.basename(tintedPath);
      if (newUrl !== t.logo_url) updates.push({ slug: t.slug, logo_url: newUrl });
      console.log(`   🎨 tint oscuro: ${t.slug}`);
      tinted++;
    } catch {}
  }

  // 3) Actualizar DB
  if (updates.length) {
    console.log(`\nActualizando ${updates.length} logo_url en Supabase...`);
    for (const u of updates) {
      const { error } = await supabase.from('tools').update({ logo_url: u.logo_url }).eq('slug', u.slug);
      if (error) console.log(`   ✗ ${u.slug}: ${error.message}`);
      else console.log(`   ✓ ${u.slug} → ${u.logo_url}`);
    }
  }

  console.log(`\n✔ Nuevos: ${okCount} | Fallidos: ${failCount} | Teñidos: ${tinted}`);
}

main().catch(e => { console.error('FATAL:', e); process.exit(1); });

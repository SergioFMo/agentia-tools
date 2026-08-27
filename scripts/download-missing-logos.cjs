#!/usr/bin/env node
/**
 * Download missing logos for 108 tools that have external logo URLs but no local file
 * Usage: node download-missing-logos.cjs
 */

require('dotenv').config({ path: './.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const LOGOS_DIR = path.join(__dirname, '..', 'public', 'logos');

function downloadImage(url, destPath) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    const file = fs.createWriteStream(destPath);
    
    protocol.get(url, (response) => {
      if (response.statusCode === 200) {
        response.pipe(file);
        file.on('finish', () => {
          file.close();
          resolve();
        });
      } else {
        file.close();
        fs.unlink(destPath, () => {});
        reject(new Error(`HTTP ${response.statusCode}`));
      }
    }).on('error', (err) => {
      file.close();
      fs.unlink(destPath, () => {});
      reject(err);
    });
  });
}

function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function main() {
  console.log('╔═══════════════════════════════════════════════╗');
  console.log('║  Download 108 Missing Local Logos            ║');
  console.log('╚═══════════════════════════════════════════════╝\n');

  // Get tools with external logos but no local file
  const { data: tools, error } = await supabase
    .from('tools')
    .select('slug, name, logo_url')
    .like('logo_url', 'http%');

  if (error) { console.log('DB error:', error.message); return; }
  if (!tools || tools.length === 0) { console.log('No external logos found'); return; }

  console.log(`Found ${tools.length} tools with external logos\n`);

  let ok = 0, fail = 0, skip = 0;
  const toUpdate = [];

  for (const tool of tools) {
    const { slug, name, logo_url } = tool;
    const localPath = path.join(LOGOS_DIR, `${slug}.png`);

    // Skip if already exists
    if (fs.existsSync(localPath)) {
      skip++;
      continue;
    }

    try {
      console.log(`  📥 ${slug} (${name})`);
      console.log(`     ← ${logo_url}`);
      await downloadImage(logo_url, localPath);
      
      // Verify file size
      const stats = fs.statSync(localPath);
      if (stats.size < 500) {
        console.log(`     ✗ File too small (${stats.size}B), removing`);
        fs.unlinkSync(localPath);
        fail++;
        await delay(2000);
        continue;
      }
      
      console.log(`     ✓ ${stats.size} bytes`);
      ok++;
      toUpdate.push({ slug, localLogo: `/logos/${slug}.png` });
      
    } catch (e) {
      console.log(`     ✗ ${e.message}`);
      fail++;
    }

    // Rate limit to avoid overwhelming servers
    await delay(3000 + Math.random() * 2000);
  }

  console.log(`\n✓ Downloaded: ${ok} | ✗ Failed: ${fail} | ⊘ Skipped: ${skip}`);

  // Update DB for successful downloads
  if (toUpdate.length > 0) {
    console.log(`\nUpdating ${toUpdate.length} logo_url in Supabase...`);
    let dbOk = 0, dbFail = 0;
    
    for (const item of toUpdate) {
      const { error } = await supabase
        .from('tools')
        .update({ logo_url: item.localLogo })
        .eq('slug', item.slug);
      
      if (error) { dbFail++; console.log(`  ✗ ${item.slug}: ${error.message}`); }
      else { dbOk++; }
      
      await delay(200);
    }
    
    console.log(`\n✓ DB updated: ${dbOk} | ✗ DB errors: ${dbFail}`);
  }

  console.log('\n╔═══════════════════════════════════════════════╗');
  console.log(`║  Done: ${ok} logos downloaded`);
  console.log('╚═══════════════════════════════════════════════╝');
}

main().catch(console.error);
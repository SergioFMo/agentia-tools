#!/usr/bin/env node
/**
 * Download logos via favicon from each tool's website
 * Fallback for tools without local logos (Clearbit unreachable)
 * Usage: node download-logos-via-favicon.cjs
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

// Map slug -> website URL (from KNOWN_OFFICIAL_URLS)
const slugToWebsite = {
  'autogpt': 'https://agentgpt.rev.ai',
  'babyagi': 'https://babyagi.com',
  'godmode': 'https://godmode.space',
  'workato': 'https://workato.com',
  'perplexity': 'https://perplexity.ai',
  'poe': 'https://poe.com',
  'make-integromat': 'https://make.com',
  'ifttt': 'https://ifttt.com',
  'airtable-automations': 'https://airtable.com',
  'hubspot-workflows': 'https://hubspot.com',
  'pipedrive-automation': 'https://pipedrive.com',
  'salesforce-flow': 'https://salesforce.com',
  'power-automate': 'https://powerautomate.microsoft.com',
  'zapier-ai': 'https://zapier.com',
  'automate-io': 'https://automate.io',
  'tray-io': 'https://tray.io',
  'copy-ai': 'https://copy.ai',
  'anyword': 'https://anyword.com',
  'scalenut': 'https://scalenut.com',
  'content-at-scale': 'https://contentatscale.ai',
  'article-forge': 'https://articleforge.com',
  'closerscopy': 'https://closerscopy.com',
  'copysmith': 'https://copysmith.ai',
  'peppertype': 'https://peppertype.ai',
  'textcortex': 'https://textcortex.com',
  'neuroflash': 'https://neuroflash.com',
  'wordtune': 'https://wordtune.com',
  'dalle-3': 'https://openai.com/dall-e-3',
  'leonardo-ai': 'https://leonardo.ai',
  'flux': 'https://blackforestlabs.ai',
  'gemini': 'https://gemini.google.com',
  'linkfluence': 'https://linkfluence.com',
  'mistral': 'https://mistral.ai',
  'groq': 'https://console.groq.com',
  'semrush': 'https://semrush.com',
  'ahrefs': 'https://ahrefs.com',
  'moz': 'https://moz.com',
  'surfer-seo': 'https://surferseo.com',
  'marketmuse': 'https://marketmuse.com',
  'brand24': 'https://brand24.com',
  'mention': 'https://mention.com',
  'github-copilot': 'https://github.com/features/copilot',
  'v0-dev': 'https://v0.dev',
  'bolt-new': 'https://bolt.new',
  'codeium': 'https://codeium.com',
  'codewhisperer': 'https://aws.amazon.com/codewhisperer',
  'mutable-ai': 'https://mutable.ai',
  'devin': 'https://devin.ai',
  'sora': 'https://openai.com/sora',
  'luma-dream-machine': 'https://lumalabs.ai/dream-machine',
  'kaiber': 'https://kaiber.ai',
  'rephrase': 'https://rephrase.ai',
  'elai': 'https://elai.io',
  'murf-ai': 'https://murf.ai',
  'resemble-ai': 'https://resemble.ai',
  'play-ht': 'https://play.ht',
  'voicemaker': 'https://voicemaker.in',
  'naturalreader': 'https://naturalreader.com',
  'clickup-ai': 'https://clickup.com',
  'asana-ai': 'https://asana.com',
  'linear': 'https://linear.app',
  'obsidian': 'https://obsidian.md',
  'roam-research': 'https://roamresearch.com',
  'anytype': 'https://anytype.io',
  'mem-ai': 'https://mem.ai',
  'todoist-ai': 'https://todoist.com',
  'motion': 'https://motion.com',
  'multion': 'https://multion.ai',
  'minimax': 'https://minimax.io',
  'inflection-ai': 'https://inflection.ai',
  'phind': 'https://phind.com',
  'pabbly': 'https://pabbly.com',
  'integrately': 'https://integrately.com',
  'prowritingaid': 'https://prowritingaid.com',
  'ink': 'https://inkforall.com',
  'contentbot': 'https://contentbot.ai',
  'lavender': 'https://lavender.io',
  'smartlip': 'https://smartlip.ai',
  'invideo-ai': 'https://invideo.io',
  'steve-ai': 'https://steve.ai',
  'tubebuddy': 'https://tubebuddy.com',
  'fireflies-ai': 'https://fireflies.ai',
  'colossyan': 'https://colossyan.com',
  'tome': 'https://tome.app',
  'beautiful-ai': 'https://beautiful.ai',
  'canva-ai': 'https://canva.com',
  'claude-slack': 'https://claude.ai',
  'chatgpt-slack': 'https://chatgpt.com',
  'ubersuggest': 'https://neilpatel.com/ubersuggest',
  'answer-the-public': 'https://answerthepublic.com',
  'also-asked': 'https://alsoasked.com',
  'google-bard': 'https://gemini.google.com',
  'aws-codewhisperer': 'https://aws.amazon.com/codewhisperer',
  'safurai': 'https://safurai.com',
  'airplane': 'https://airplane.dev',
  'windmill': 'https://windmill.dev',
  'hex': 'https://hex.tech',
  'dovetail': 'https://dovetail.com',
  'notebook-lm': 'https://notebooklm.google',
  'kili': 'https://kili-technology.com',
  'airtable-ai': 'https://airtable.com',
  'intercom-fin': 'https://intercom.com',
  'zendesk-ai': 'https://zendesk.com',
  'loom-ai': 'https://loom.com',
  'outranking': 'https://outranking.io',
  'piwik-pro': 'https://piwik.pro',
  'hubspot': 'https://hubspot.com',
  'moda': 'https://moda.com',
};

function tryDownload(url, destPath, timeoutMs = 8000) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    const file = fs.createWriteStream(destPath);
    
    const req = protocol.get(url, { timeout: timeoutMs }, (response) => {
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
    });
    
    req.on('error', (err) => {
      file.close();
      fs.unlink(destPath, () => {});
      reject(err);
    });
    
    req.on('timeout', () => {
      req.destroy();
      file.close();
      fs.unlink(destPath, () => {});
      reject(new Error('Timeout'));
    });
  });
}

function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function getFaviconUrl(websiteUrl) {
  try {
    const u = new URL(websiteUrl);
    return `${u.protocol}//${u.host}/favicon.ico`;
  } catch {
    return null;
  }
}

async function main() {
  console.log('╔═══════════════════════════════════════════════╗');
  console.log('║  Download logos via favicon (106 tools)       ║');
  console.log('╚═══════════════════════════════════════════════╝\n');

  const slugs = Object.keys(slugToWebsite);
  let ok = 0, fail = 0, skip = 0;
  const toUpdate = [];

  for (const slug of slugs) {
    const localPath = path.join(LOGOS_DIR, `${slug}.png`);
    
    if (fs.existsSync(localPath)) {
      skip++;
      continue;
    }

    const website = slugToWebsite[slug];
    const faviconUrl = getFaviconUrl(website);
    
    if (!faviconUrl) {
      fail++;
      continue;
    }

    try {
      console.log(`  📥 ${slug}`);
      console.log(`     Favicon: ${faviconUrl}`);
      await tryDownload(faviconUrl, localPath);
      
      const stats = fs.statSync(localPath);
      if (stats.size < 100) {
        console.log(`     ✗ File too small (${stats.size}B)`);
        fs.unlinkSync(localPath);
        fail++;
      } else {
        console.log(`     ✓ ${stats.size} bytes`);
        ok++;
        toUpdate.push({ slug, localLogo: `/logos/${slug}.png` });
      }
    } catch (e) {
      console.log(`     ✗ ${e.message}`);
      fail++;
    }

    await delay(3000 + Math.random() * 2000);
  }

  console.log(`\n✓ Downloaded: ${ok} | ✗ Failed: ${fail} | ⊘ Skipped: ${skip}`);

  if (toUpdate.length > 0) {
    console.log(`\nUpdating ${toUpdate.length} logo_url in Supabase...`);
    let dbOk = 0;
    for (const item of toUpdate) {
      const { error } = await supabase
        .from('tools')
        .update({ logo_url: item.localLogo })
        .eq('slug', item.slug);
      if (error) console.log(`  ✗ ${item.slug}: ${error.message}`);
      else dbOk++;
      await delay(200);
    }
    console.log(`✓ DB updated: ${dbOk}`);
  }

  console.log('\n╔═══════════════════════════════════════════════╗');
  console.log(`║  Done: ${ok} logos downloaded`);
  console.log('╚═══════════════════════════════════════════════╝');
}

main().catch(console.error);
#!/usr/bin/env node
'use strict';

/**
 * llm-translate-v3.cjs
 * 
 * Uses MiniMax-M2.7 via https module for reliable translation.
 * Response format: <answer>reasoning</answer>["json array"]
 * Extracts content AFTER </answer> closing tag.
 */

const https = require('https');
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

function getMiniMaxKey() {
  const hermesEnv = path.join(process.env.HOME || '/root', '.hermes', '.env');
  try {
    const content = fs.readFileSync(hermesEnv, 'utf8');
    const match = content.match(/MINIMAX_API_KEY=(.+)/);
    return match ? match[1].trim() : null;
  } catch {
    return null;
  }
}

const MINIMAX_API_KEY = getMiniMaxKey();
const MODEL = 'MiniMax-M2.7';

const BATCH_SIZE = 5;
let completed = 0;
let errors = 0;
let offset = 0;

function translate(items, fieldType) {
  return new Promise((resolve) => {
    if (!items || items.length === 0) {
      resolve(items);
      return;
    }

    const input = JSON.stringify(items);
    const prompt = `Translate this JSON array from English to Spanish. Return ONLY the JSON array, nothing else.

${input}

Spanish JSON array:`;

    const data = JSON.stringify({
      model: MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 1500
    });

    const options = {
      hostname: 'api.minimax.io',
      port: 443,
      path: '/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${MINIMAX_API_KEY}`,
        'Content-Length': Buffer.byteLength(data)
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          const rawContent = parsed.choices?.[0]?.message?.content || '';
          
          // Strategy: find all JSON array candidates and pick one with correct count
          const matches = rawContent.matchAll(/\[[\s\S]*?\]/g);
          let result = null;
          for (const m of matches) {
            try {
              const candidate = JSON.parse(m[0]);
              if (Array.isArray(candidate) && candidate.length === items.length && candidate.every(i => typeof i === 'string')) {
                result = candidate;
                break;
              }
            } catch {}
          }
          
          if (result) {
            resolve(result);
            return;
          }
          
          console.error(`  Parse fail: ${rawContent.substring(0, 60)}`);
          resolve(null);
        } catch (e) {
          console.error(`  Error: ${e.message}`);
          resolve(null);
        }
      });
    });

    req.on('error', (e) => {
      console.error(`  Request error: ${e.message}`);
      resolve(null);
    });

    req.setTimeout(20000, () => {
      req.destroy();
      console.error('  Timeout');
      resolve(null);
    });

    req.write(data);
    req.end();
  });
}

async function processTool(tool) {
  const updates = {};

  if (tool.pros && Array.isArray(tool.pros) && tool.pros.length > 0) {
    process.stdout.write('P');
    const translated = await translate(tool.pros, 'pros');
    if (translated) updates.pros_es = translated;
  }

  if (tool.cons && Array.isArray(tool.cons) && tool.cons.length > 0) {
    process.stdout.write('C');
    const translated = await translate(tool.cons, 'cons');
    if (translated) updates.cons_es = translated;
  }
  
  if (tool.use_cases && Array.isArray(tool.use_cases) && tool.use_cases.length > 0) {
    process.stdout.write('U');
    const translated = await translate(tool.use_cases, 'use_cases');
    if (translated) updates.use_cases_es = translated;
  }

  if (Object.keys(updates).length > 0) {
    const { error } = await supabase.from('tools').update(updates).eq('id', tool.id);
    if (error) {
      errors++;
    } else {
      completed++;
      process.stdout.write('✓');
    }
  }
}

async function runBatch(startOffset) {
  const { data: tools, error } = await supabase
    .from('tools')
    .select('id,name,pros,cons,use_cases')
    .range(startOffset, startOffset + BATCH_SIZE - 1);

  if (error) return 0;
  if (!tools || tools.length === 0) return -1;

  console.log(`\n[${startOffset}] Processing ${tools.length} tools...`);

  for (const tool of tools) {
    await processTool(tool);
    await new Promise(r => setTimeout(r, 400));
  }

  return tools.length;
}

async function main() {
  console.log('=== LLM Translation v3 ===');
  console.log(`Model: ${MODEL}`);
  
  const { count } = await supabase.from('tools').select('*', { count: 'exact', head: true });
  console.log(`Total: ${count}\n`);

  const startTime = Date.now();
  while (true) {
    const result = await runBatch(offset);
    if (result === -1) break;
    offset += result;

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    const rate = (completed / (elapsed / 60)).toFixed(2);
    console.log(`\nProgress: ${offset}/${count} | OK: ${completed} | Err: ${errors} | ${rate}/min`);

    await new Promise(r => setTimeout(r, 500));
  }

  console.log(`\n=== DONE === ${completed} updated, ${errors} errors`);
}

main().catch(console.error);
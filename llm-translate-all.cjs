#!/usr/bin/env node
'use strict';

/**
 * llm-translate-all.cjs
 * 
 * Uses MiniMax-M2.7 to properly translate pros, cons, and use_cases to Spanish.
 * Extracts actual translation from <answer> tags in response.
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Get MiniMax API key from ~/.hermes/.env
function getMiniMaxKey() {
  const hermesEnv = path.join(process.env.HOME || '/root', '.hermes', '.env');
  try {
    const content = fs.readFileSync(hermesEnv, 'utf8');
    const match = content.match(/MINIMAX_API_KEY=(.+)/);
    return match ? match[1].trim() : null;
  } catch {
    return process.env.MULTIMODAL_API_KEY || null;
  }
}

const MINIMAX_API_KEY = getMiniMaxKey();
const MINIMAX_MODEL = 'MiniMax-M2.7';
const MINIMAX_URL = 'https://api.minimax.io/v1/chat/completions';

const BATCH_SIZE = 10;
let completed = 0;
let errors = 0;
let offset = 0;

function extractAnswer(content) {
  // MiniMax wraps actual response in <answer> tags
  const match = content.match(/<answer>([\s\S]*?)<\/answer>/);
  return match ? match[1].trim() : content.trim();
}

async function llmTranslate(items, fieldType) {
  if (!items || items.length === 0) return items;
  
  const prompt = `Translate the following ${fieldType} from English to Spanish. 
Translate FULL sentences naturally, not word-by-word.
Return ONLY a JSON array of strings, nothing else.

English ${fieldType}:
${JSON.stringify(items, null, 2)}

Spanish ${fieldType} (JSON array):`;

  try {
    const response = await fetch(MINIMAX_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${MINIMAX_API_KEY}`
      },
      body: JSON.stringify({
        model: MINIMAX_MODEL,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
        max_tokens: 2000
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error(`  API error ${response.status}: ${errText.substring(0, 100)}`);
      return null;
    }

    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content || '';
    const content = extractAnswer(rawContent);
    
    // Try to find JSON array in response - be permissive with parsing
    let result = null;
    try {
      // Find array bounds
      const arrMatch = content.match(/\[[\s\S]*\]/);
      if (arrMatch) {
        result = JSON.parse(arrMatch[0]);
      }
    } catch {
      // Try parsing whole content
      try {
        result = JSON.parse(content);
      } catch {
        result = null;
      }
    }
    
    if (result && Array.isArray(result)) {
      return result;
    }
    
    // If parsing failed, try line-by-line
    const lines = content.split('\n').filter(l => l.trim().length > 0 && l.includes('"'));
    if (lines.length >= items.length) {
      try {
        const parsed = JSON.parse('[' + lines.join(',') + ']');
        if (Array.isArray(parsed)) return parsed;
      } catch {}
    }
    
    console.error(`  Could not parse response: ${content.substring(0, 100)}`);
    return null;
  } catch (e) {
    console.error(`  LLM call failed: ${e.message}`);
    return null;
  }
}

async function processTool(tool) {
  const updates = {};
  const name = tool.name || 'unknown';

  if (tool.pros && Array.isArray(tool.pros) && tool.pros.length > 0) {
    process.stdout.write('P');
    const translated = await llmTranslate(tool.pros, 'pros');
    if (translated && translated.length > 0) {
      updates.pros_es = translated;
    }
  }

  if (tool.cons && Array.isArray(tool.cons) && tool.cons.length > 0) {
    process.stdout.write('C');
    const translated = await llmTranslate(tool.cons, 'cons');
    if (translated && translated.length > 0) {
      updates.cons_es = translated;
    }
  }
  
  if (tool.use_cases && Array.isArray(tool.use_cases) && tool.use_cases.length > 0) {
    process.stdout.write('U');
    const translated = await llmTranslate(tool.use_cases, 'use_cases');
    if (translated && translated.length > 0) {
      updates.use_cases_es = translated;
    }
  }

  if (Object.keys(updates).length > 0) {
    const { error } = await supabase.from('tools').update(updates).eq('id', tool.id);
    if (error) {
      console.error(`\n  DB error for ${name}: ${error.message}`);
      errors++;
    } else {
      completed++;
    }
  }
}

async function runBatch(startOffset) {
  const { data: tools, error } = await supabase
    .from('tools')
    .select('id,name,pros,cons,use_cases')
    .range(startOffset, startOffset + BATCH_SIZE - 1);

  if (error) {
    console.error(`Fetch error: ${error.message}`);
    return 0;
  }

  if (!tools || tools.length === 0) return -1;

  console.log(`\n[${startOffset}] Processing ${tools.length} tools...`);

  for (const tool of tools) {
    await processTool(tool);
    await new Promise(r => setTimeout(r, 200)); // Rate limit protection
  }

  return tools.length;
}

async function main() {
  console.log('=== LLM Translation with MiniMax-M2.7 ===');
  
  const { count } = await supabase
    .from('tools')
    .select('*', { count: 'exact', head: true });

  console.log(`Total tools: ${count}\n`);

  const startTime = Date.now();

  while (true) {
    const result = await runBatch(offset);
    if (result === -1) break;
    offset += result;

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    const rate = (completed / (elapsed / 60)).toFixed(2);
    console.log(`\nProgress: ${offset}/${count} | OK: ${completed} | Err: ${errors} | Rate: ${rate}/min`);

    await new Promise(r => setTimeout(r, 500));
  }

  console.log(`\n=== DONE ===`);
  console.log(`Completed: ${completed}, Errors: ${errors}`);
  console.log(`Total time: ${((Date.now() - startTime) / 1000).toFixed(1)}s`);
}

main().catch(console.error);
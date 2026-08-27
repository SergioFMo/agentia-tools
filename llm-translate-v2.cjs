#!/usr/bin/env node
'use strict';

/**
 * llm-translate-v2.cjs
 * 
 * Uses MiniMax-M2.7 with simpler prompt to translate pros/cons/use_cases.
 * No JSON array returned - expects clean line-by-line Spanish output.
 */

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
const MINIMAX_MODEL = 'MiniMax-M2.7';
const MINIMAX_URL = 'https://api.minimax.io/v1/chat/completions';

const BATCH_SIZE = 5;
let completed = 0;
let errors = 0;
let offset = 0;

async function llmTranslate(items, fieldType) {
  if (!items || items.length === 0) return items;
  
  // Simple line-by-line translation prompt
  const input = items.join('|||');
  const prompt = `Translate each item to Spanish. Return ONLY the translations, one per line, in the same order. Use ||| as separator:

${input}

Spanish:`;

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
        max_tokens: 1500
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error(`  API error ${response.status}`);
      return null;
    }

    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content || '';
    
    // Extract content inside <answer> tags
    const answerMatch = rawContent.match(/<answer>([\s\S]*?)<\/answer>/);
    const content = answerMatch ? answerMatch[1].trim() : rawContent;
    
    // Split by ||| to get individual translations
    const lines = content.split('|||').map(l => l.trim()).filter(l => l.length > 0);
    
    if (lines.length >= items.length) {
      return lines.slice(0, items.length);
    }
    
    // Fallback: split by newlines
    const byNewline = content.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    if (byNewline.length >= items.length) {
      return byNewline.slice(0, items.length);
    }
    
    console.error(`  Parse fail: ${content.substring(0, 80)}`);
    return null;
  } catch (e) {
    console.error(`  LLM error: ${e.message}`);
    return null;
  }
}

async function processTool(tool) {
  const updates = {};

  if (tool.pros && Array.isArray(tool.pros) && tool.pros.length > 0) {
    process.stdout.write('P');
    const translated = await llmTranslate(tool.pros, 'pros');
    if (translated && translated.length > 0) updates.pros_es = translated;
  }

  if (tool.cons && Array.isArray(tool.cons) && tool.cons.length > 0) {
    process.stdout.write('C');
    const translated = await llmTranslate(tool.cons, 'cons');
    if (translated && translated.length > 0) updates.cons_es = translated;
  }
  
  if (tool.use_cases && Array.isArray(tool.use_cases) && tool.use_cases.length > 0) {
    process.stdout.write('U');
    const translated = await llmTranslate(tool.use_cases, 'use_cases');
    if (translated && translated.length > 0) updates.use_cases_es = translated;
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
    await new Promise(r => setTimeout(r, 300));
  }
  return tools.length;
}

async function main() {
  console.log('=== LLM Translation v2 ===');
  const { count } = await supabase.from('tools').select('*', { count: 'exact', head: true });
  console.log(`Total: ${count}\n`);

  const startTime = Date.now();
  while (true) {
    const result = await runBatch(offset);
    if (result === -1) break;
    offset += result;
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`\nProgress: ${offset}/${count} | OK: ${completed} | Err: ${errors} | ${elapsed}s`);
    await new Promise(r => setTimeout(r, 500));
  }
  console.log(`\n=== DONE === ${completed} updated, ${errors} errors`);
}

main().catch(console.error);
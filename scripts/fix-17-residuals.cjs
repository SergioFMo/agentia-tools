#!/usr/bin/env node
/**
 * fix-17-residuals.cjs — MiniMax
 */
const fs = require('fs');
const path = require('path');
const os = require('os');

const BASE_URL = 'https://api.minimax.io/anthropic/v1';
const MODEL   = 'MiniMax-Text-01';
const PAUSE   = 600;

function getKey() {
  const envPath = path.join(os.homedir(), '.hermes', 'profiles', 'kaizen', '.env');
  try {
    const content = fs.readFileSync(envPath, 'utf8');
    for (const line of content.split('\n')) {
      if (line.startsWith('MINIMAX_API_KEY=')) {
        const val = line.split('=')[1].trim().replace(/^["']|["']$/g, '');
        if (val && val !== '***') return val;
      }
    }
  } catch (e) {}
  return null;
}

async function translateItems(items) {
  const key = getKey();
  if (!key) throw new Error('No key');
  const numbered = items.map((t, i) => `${i + 1}. ${t}`);
  const prompt = 'You are a professional translator. Translate each item to Spanish. Keep any leading label (like "Benefit:", "Advantage:", "Drawback:", "Issue:") in English but translate the rest. Return ONLY the translations, one per line.\n\n' + numbered.join('\n');
  const response = await fetch(`${BASE_URL}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Api-Key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: MODEL, max_tokens: 512, messages: [{ role: 'user', content: prompt }] })
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const json = await response.json();
  const content = json.content?.[0]?.text || '';
  return content.trim().split('\n').map(l => l.replace(/^\d+\.\s*/, '').trim()).filter(Boolean);
}

async function main() {
  require('dotenv').config({ path: path.join(__dirname, '..', '.env.local'), override: false });
  const { createClient } = require('@supabase/supabase-js');
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

  // 17 residuals (full UUIDs)
  const residuals = [
    { id: 'ad016af6-0672-4f96-a001-4ba9174b70e2', field: 'pros', idx: 0, en: 'Enhanced Decision Making: Provides deep insights into sales processes, helping teams make informed decisions quickly.' },
    { id: '6d1645da-1a49-4237-9ca2-88fb81531f08', field: 'cons', idx: 0, en: 'Initial Setup Complexity: Setting up feedback sources may require initial configuration effort.' },
    { id: '255eec6e-1931-495e-a55c-fcbfe09c4120', field: 'cons', idx: 2, en: 'Human coaching gap: Candidates wanting personalized human mentor feedback may still need a separate coach.' },
    { id: 'b5c66028-a6c8-4efc-93c2-6864536dda37', field: 'cons', idx: 2, en: 'Still synthetic at times: Like other neural voices, some phrases may sound slightly artificial.' },
    { id: '893789ad-e5a1-479b-8733-5bf1f238906b', field: 'pros', idx: 3, en: 'Commitment to Safety: Reduces harmful or biased content through ethical AI practices.' },
    { id: '342878c0-38b5-4847-8df0-e01203f6d7e6', field: 'cons', idx: 1, en: 'Resource Intensive: High-quality animations may require substantial computational resources.' },
    { id: 'b2ddb9c4-e865-4a7c-9964-d5b1c4524d17', field: 'cons', idx: 2, en: 'Resource Intensive: Optimal operation may demand considerable computational resources, impacting smaller enterprises.' },
    { id: '6c5eb8bf-857c-41e9-9794-ac2c08497328', field: 'cons', idx: 1, en: 'Resource Intensive: High-level automation projects may demand significant computational resources.' },
    { id: 'f0faf75d-4035-4c9d-9085-7da8ab39a569', field: 'cons', idx: 1, en: 'Limited Custom Integrations: While Lutra AI supports many popular tools, custom integrations may require additional development.' },
    { id: '826b594e-3f57-48b4-b7e0-d014cf53a2f1', field: 'cons', idx: 1, en: 'Hardware Requirements: Optimal performance may require high-end hardware.' },
    { id: 'e0d3e091-9804-4710-99dc-ae206202c7a4', field: 'cons', idx: 1, en: 'Integration Limitations: While extensive, some users may find lacking specific niche integrations.' },
    { id: '3d0fb4b7-eb99-40ec-806a-26e693d050a9', field: 'pros', idx: 3, en: 'Commercial focus out of the box: Designed around selling, booking, and lead capture rather than abstract chatbot experimentation.' },
    { id: '2130c120-6300-4ebb-9651-bd7757a55c2c', field: 'cons', idx: 0, en: 'Niche Specificity: While diverse, some users may need more specialized prompts.' },
    { id: '1a3e36c8-9cff-4641-86a5-b48f3393eaad', field: 'cons', idx: 1, en: 'Initial Setup Time: Setting up personalized learning paths may require some time initially.' },
    { id: '8f4717c9-cfa3-4fbe-81f7-0a4a1b7bfe1a', field: 'cons', idx: 1, en: 'Card Required For Trial: Some users may hesitate to enter payment details before testing.' },
    { id: 'f0cc524d-0c79-4cf8-9ac4-6c80f1e66b7d', field: 'cons', idx: 0, en: 'AI Suggestions May Require Refinement: While KwaKwa automates much of the process, human review may still be needed for optimal results.' },
    { id: 'cf574fae-d4c9-4411-b372-e8dd8aa61776', field: 'cons', idx: 1, en: 'Resource Intensive: High-quality video generation may require significant computational resources.' },
  ];

  // Group by tool
  const byTool = {};
  for (const r of residuals) {
    if (!byTool[r.id]) byTool[r.id] = [];
    byTool[r.id].push(r);
  }

  let fixed = 0, errors = 0;
  for (const [toolId, items] of Object.entries(byTool)) {
    const texts = items.map(i => i.en);
    process.stdout.write(`[${items[0].field}] ${toolId.substring(0,8)}: ${texts.length} → `);
    try {
      const translated = await translateItems(texts);
      if (translated.length !== texts.length) { console.log('count mismatch'); errors++; continue; }

      const { data: tool } = await supabase.from('tools').select('id,' + items[0].field + ',' + items[0].field + '_es').eq('id', toolId).single();
      if (!tool) { console.log('not found'); errors++; continue; }

      const fieldEs = items[0].field + '_es';
      const arr = [...(tool[fieldEs] || [])];
      items.forEach((r, j) => { arr[r.idx] = translated[j]; });

      const { error: upErr } = await supabase.from('tools').update({ [fieldEs]: arr }).eq('id', toolId);
      if (upErr) throw new Error(upErr.message);
      console.log(`✓ ${translated.length}`);
      fixed++;
    } catch (e) {
      console.log(`✗ ${e.message.substring(0, 60)}`);
      errors++;
    }
    await new Promise(r => setTimeout(r, PAUSE));
  }

  console.log(`\n[fix-17] Fixed ${fixed} tools, ${errors} errors`);
}

main().catch(e => { console.error(e); process.exit(1); });

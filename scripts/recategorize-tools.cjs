#!/usr/bin/env node
/**
 * recategorize-tools.cjs
 * Lee _backup-categories-pre-llm.json, envía cada tool a MiniMax-M2.7,
 * recibe UNA categoría de la taxonomy fija, y guarda ./_recategorize-output.json
 *
 * Categorías permitidas (12):
 *   writing, image, video, audio, code, chatbots, productivity,
 *   marketing, research, design, analytics, business, other
 */
require('dotenv').config({ path: '.env.local' });
const fs = require('fs');
const path = require('path');
const os = require('os');

// Fallback: cargar desde ~/.hermes/profiles/kaizen/.env si no está en .env.local
if (!process.env.MINIMAX_API_KEY) {
  try {
    const homeEnv = fs.readFileSync(path.join(os.homedir(), '.hermes/profiles/kaizen/.env'), 'utf8');
    for (const line of homeEnv.split('\n')) {
      const m = line.match(/^MINIMAX_API_KEY=(.+)$/);
      if (m) { process.env.MINIMAX_API_KEY = m[1].trim().replace(/['"]/g, ''); break; }
    }
  } catch (e) {}
}

const KEY = process.env.MINIMAX_API_KEY;
if (!KEY) { console.error('MINIMAX_API_KEY no encontrada en .env.local ni en ~/.hermes/profiles/kaizen/.env'); process.exit(1); }

const ALLOWED = ['writing','image','video','audio','code','chatbots','productivity',
                 'marketing','research','design','analytics','business','other'];

const INPUT  = path.join(__dirname, '_backup-categories-pre-llm.json');
const OUTPUT = path.join(__dirname, '_recategorize-output.json');
const CHECKPOINT = path.join(__dirname, '_recategorize-checkpoint.json');

const backup = JSON.parse(fs.readFileSync(INPUT, 'utf8'));
console.log(`[recategorize] ${backup.length} tools a procesar`);

// Checkpoint para reanudar
let done = {};
if (fs.existsSync(CHECKPOINT)) {
  done = JSON.parse(fs.readFileSync(CHECKPOINT, 'utf8'));
  console.log(`[recategorize] checkpoint: ${Object.keys(done).length} ya hechas`);
}

const SYSTEM = `You are an AI tool classifier. Given a tool name and short description, return ONLY ONE category slug from this exact list:

writing (text generation, copywriting, content writing)
image (image generation, image editing, art generation)
video (video generation, video editing, animation)
audio (voice synthesis, music generation, sound effects, speech-to-text)
code (code completion, code generation, developer tools)
chatbots (chat assistants, conversational AI, virtual assistants)
productivity (note-taking, task management, meeting assistants, automation)
marketing (SEO, ads, social media, email marketing, content marketing)
research (data analysis, research assistants, knowledge bases)
design (graphic design, UI/UX, presentation, video editing UI)
analytics (business intelligence, dashboards, data visualization, metrics)
business (CRM, sales, HR, finance, legal, enterprise)
other (anything that doesn't fit above)

Respond with ONLY the slug. No punctuation. No explanation. No quotes.`;

function buildPrompt(t) {
  const name = (t.name || '').slice(0, 80);
  const tagline = (t.tagline_es || '').slice(0, 200);
  const desc = (t.description_es || '').slice(0, 400);
  return `Tool name: ${name}\nTagline: ${tagline}\nDescription: ${desc}\nCategory:`;
}

async function classify(t) {
  const url = 'https://api.minimax.io/v1/chat/completions';
  const body = {
    model: 'MiniMax-M2.7-highspeed',
    messages: [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: buildPrompt(t) }
    ],
    max_tokens: 1500,
    temperature: 0,
  };
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`HTTP ${res.status}: ${txt.slice(0,100)}`);
      }
      const d = await res.json();
      let raw = (d.choices?.[0]?.message?.content || '').trim().toLowerCase();
      // Limpiar: quitar <think>, </answer>, comillas, puntuación
      raw = raw.replace(/<think>[\s\S]*?<\/think>/gi, '')
               .replace(/<\/answer>/gi, '')
               .replace(/[`'"\s.,;:!?]/g, '')
               .trim();
      // Buscar primer slug válido
      for (const slug of ALLOWED) {
        if (raw.includes(slug)) return slug;
      }
      // Si no matchea, devolver 'other'
      console.warn(`  [warn] ${t.slug}: respuesta '${raw}' → other`);
      return 'other';
    } catch (e) {
      console.warn(`  [retry ${attempt}] ${t.slug}: ${e.message.slice(0,80)}`);
      if (attempt < 3) await new Promise(r => setTimeout(r, 2000 * attempt));
      else throw e;
    }
  }
}

(async () => {
  const results = [];
  const startTime = Date.now();
  let i = 0;
  for (const t of backup) {
    i++;
    if (done[t.id]) {
      results.push({ id: t.id, slug: t.slug, category: done[t.id] });
      continue;
    }
    try {
      const cat = await classify(t);
      done[t.id] = cat;
      results.push({ id: t.id, slug: t.slug, category: cat });
      if (i % 20 === 0) {
        const elapsed = (Date.now() - startTime) / 1000;
        const rate = i / elapsed;
        const remaining = (backup.length - i) / rate;
        console.log(`[${i}/${backup.length}] ${elapsed.toFixed(0)}s · eta ${remaining.toFixed(0)}s · last: ${t.slug} → ${cat}`);
        fs.writeFileSync(CHECKPOINT, JSON.stringify(done));
      }
      // Pequeña pausa para evitar rate limit
      await new Promise(r => setTimeout(r, 200));
    } catch (e) {
      console.error(`[fatal] ${t.slug}: ${e.message}`);
      results.push({ id: t.id, slug: t.slug, category: 'other' });
      done[t.id] = 'other';
    }
  }
  fs.writeFileSync(CHECKPOINT, JSON.stringify(done));
  fs.writeFileSync(OUTPUT, JSON.stringify(results, null, 2));
  // Resumen
  const counts = {};
  for (const r of results) counts[r.category] = (counts[r.category] || 0) + 1;
  console.log(`\n[recategorize] ✓ ${results.length} tools categorizadas en ${((Date.now()-startTime)/60).toFixed(1)} min`);
  console.log('Distribución:');
  for (const [cat, n] of Object.entries(counts).sort((a,b) => b[1]-a[1])) {
    console.log(`  ${cat.padEnd(15)} ${n}`);
  }
})();

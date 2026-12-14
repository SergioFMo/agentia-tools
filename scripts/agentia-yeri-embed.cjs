// Regenera el embedding de la ficha rebrandeada (Yeri AI, slug stable-diffusion-web)
// usando el servidor LOCAL bge-m3 (OpenAI-compatible, 1024 dims) — coste 0.
// El search text replica create_search_text() de generate_local.py ([ES] ... [EN] ...).
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env.local'), override: false });

const fs = require('fs');
const os = require('os');

const SLUG = 'stable-diffusion-web';
const EMBED_URL = 'http://localhost:8931/api/v1/embeddings';
const TOKEN_FILE = path.join(os.homedir(), '.local/share/agentia-embeddings/token.txt');
const MODEL = 'local/BAAI/bge-m3';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;
if (!url || !key) { console.error('Faltan claves Supabase'); process.exit(1); }

const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(url, key, { auth: { persistSession: false } });

const joinArr = (arr, sep = ', ') => (Array.isArray(arr) ? arr.filter(Boolean).join(sep) : '');
const clean = (parts) => parts.filter(Boolean).join(' ').replace(/undefined|null/g, '').replace(/\s+/g, ' ').trim();

function createSearchText(t) {
  const es = [
    t.name, t.tagline, t.description_es, t.long_description_es || t.long_description,
    `Características: ${joinArr(t.features_es || t.features)}`,
    `Pros: ${joinArr(t.pros_es || t.pros)}`,
    `Contras: ${joinArr(t.cons_es || t.cons)}`,
    `Mejor para: ${t.best_for_es || t.best_for_agentia || t.best_for || ''}`,
    `Casos de uso: ${joinArr(t.use_cases_es || t.use_cases)}`
  ];
  const en = [
    t.name, t.tagline, t.description, t.long_description,
    `Features: ${joinArr(t.features)}`,
    `Pros: ${joinArr(t.pros)}`,
    `Cons: ${joinArr(t.cons)}`,
    `Best for: ${t.best_for_agentia || t.best_for || ''}`,
    `Use cases: ${joinArr(t.use_cases)}`
  ];
  return `[ES] ${clean(es)} [EN] ${clean(en)}`;
}

(async () => {
  const fields = 'id,name,slug,tagline,tagline_es,description,description_es,long_description,long_description_es,features,features_es,pros,pros_es,cons,cons_es,best_for,best_for_agentia,best_for_es,use_cases,use_cases_es';
  const { data: rows, error } = await supabase.from('tools').select(fields).eq('slug', SLUG).limit(1);
  if (error || !rows || !rows[0]) { console.error('ERROR fetch:', error ? error.message : 'fila no encontrada'); process.exit(1); }
  const t = rows[0];

  const text = createSearchText(t);
  console.log('Search text (' + text.length + ' chars):');
  console.log(text.slice(0, 600) + (text.length > 600 ? ' …' : ''));
  console.log();

  let token = null;
  try { token = fs.readFileSync(TOKEN_FILE, 'utf8').trim(); } catch (e) { console.log('(sin token file — modo abierto)'); }

  const res = await fetch(EMBED_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify({ input: [text] })
  });
  if (!res.ok) { console.error('ERROR embed server:', res.status, await res.text()); process.exit(1); }
  const json = await res.json();
  const vec = json.data && json.data[0] && json.data[0].embedding;
  if (!Array.isArray(vec) || vec.length !== 1024) { console.error('ERROR: embedding inválido, dims =', Array.isArray(vec) ? vec.length : 'n/a'); process.exit(1); }

  const { data: updated, error: upErr } = await supabase
    .from('tools')
    .update({ embedding: vec, embedding_model: MODEL })
    .eq('slug', SLUG)
    .select('id, slug, name, embedding_model, updated_at');
  if (upErr) { console.error('ERROR update embedding:', upErr.message); process.exit(1); }

  const row = updated[0];
  const len = updated && updated[0] ? JSON.stringify(updated[0]).length : 0;
  // embedding NO está en select (peso) — verificamos aparte
  const { data: check } = await supabase.from('tools').select('embedding, embedding_model').eq('slug', SLUG).limit(1);
  const emb = check && check[0] && check[0].embedding;
  let dims = 'n/a', norm = 0;
  if (typeof emb === 'string') {
    const arr = JSON.parse(emb);
    dims = arr.length;
    norm = Math.sqrt(arr.reduce((s, x) => s + x * x, 0));
  } else if (Array.isArray(emb)) {
    dims = emb.length;
    norm = Math.sqrt(emb.reduce((s, x) => s + x * x, 0));
  }
  console.log('OK → embedding actualizado:');
  console.log('  modelo:', row.embedding_model, '· dims:', dims, '· norma:', norm.toFixed(4), '(≈1 = normalizado)');
})();

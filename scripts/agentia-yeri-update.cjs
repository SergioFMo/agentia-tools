// Rebrand verificado 2026-12-12 (301 full-site 1:1, whois ambos dominios, /rebrand oficial,
// Wayback pre/post): StableDiffusionWeb.com → Yeri AI (Black Technology LTD).
// Fila: slug "stable-diffusion-web" (SE MANTIENE — URL estable en sitemap/backlinks).
// Uso:
//   node scripts/agentia-yeri-update.cjs inspect   → vuelca la fila completa actual
//   node scripts/agentia-yeri-update.cjs apply     → aplica el update (guard: solo si aún apunta al dominio viejo)
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env.local'), override: false });

const MODE = (process.argv[2] || 'inspect').toLowerCase();
const SLUG = 'stable-diffusion-web';
const OLD_DOMAIN = 'stablediffusionweb.com';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;
if (!url || !key) { console.error('Faltan claves Supabase en .env.local'); process.exit(1); }
if (key.includes('*')) { console.error('Key redactada (***) — abortando'); process.exit(1); }

const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(url, key, { auth: { persistSession: false } });

// Contenido Agentia-original bilingüe (el producto cambió: ya no es una herramienta SDXL única,
// es un estudio multimodelo de imagen y vídeo con 20+ modelos, edición y base de datos de prompts)
const UPDATE = {
  name: 'Yeri AI',
  website_url: 'https://yeri.ai/',
  tagline: 'Multi-model AI studio for images and video, right in your browser.',
  tagline_es: 'Estudio multimodelo de IA para imagen y vídeo, directamente en tu navegador.',
  description: 'Yeri AI, formerly StableDiffusionWeb.com, is a browser-based creative studio that brings together more than twenty image and video generation models in a single workspace. Users generate visuals from text or reference images, create short videos, and polish the results with built-in editing tools such as background removal, upscaling and outpainting, plus a curated prompt database.',
  description_es: 'Yeri AI, antes StableDiffusionWeb.com, es un estudio creativo en el navegador que reúne más de veinte modelos de generación de imagen y vídeo en un único espacio de trabajo. Permite generar visuales a partir de texto o imágenes de referencia, crear vídeos cortos y pulir los resultados con herramientas de edición integradas como eliminación de fondo, escalado y outpainting, además de una base de datos de prompts.',
  long_description: 'What began as a single-model Stable Diffusion playground has grown into a complete multi-model workspace. Yeri AI lets creators switch between leading image families (GPT Image, Seedream, Nano Banana and more) and video engines (Kling, Seedance) without managing separate accounts, comparing results side by side and iterating at the resolution that fits their budget.\n\nThe editing layer covers the usual finishing tasks - removing or replacing backgrounds, upscaling, expanding compositions and applying photo effects - so the create-and-polish workflow stays in one place. A freemium credit system powers the platform: casual users can try generation for free, while PRO and MAX plans unlock higher volume and premium models.\n\nAccounts and credits from the previous StableDiffusionWeb.com era carried over unchanged after the rebrand.',
  long_description_es: 'Lo que comenzó como un patio de juego de un solo modelo de Stable Diffusion se ha convertido en un espacio de trabajo multimodelo completo. Yeri AI permite alternar entre las principales familias de imagen (GPT Image, Seedream, Nano Banana y otras) y motores de vídeo (Kling, Seedance) sin gestionar cuentas separadas, comparando resultados lado a lado e iterando en la resolución que mejor encaje con el presupuesto.\n\nLa capa de edición cubre las tareas habituales de acabado - quitar o cambiar fondos, escalar, expandir composiciones y aplicar efectos fotográficos - de modo que el flujo de crear y pulir ocurre en un mismo lugar. Un sistema freemium de créditos alimenta la plataforma: los usuarios ocasionales pueden probar la generación gratis, mientras que los planes PRO y MAX desbloquean mayor volumen y modelos premium.\n\nLas cuentas y los créditos de la etapa anterior como StableDiffusionWeb.com se mantuvieron sin cambios tras el cambio de marca.',
  features: [
    'Text-to-image and image-to-image generation with 20+ models (GPT Image, Seedream, Nano Banana and more)',
    'Text-to-video and image-to-video with engines like Kling and Seedance',
    'Built-in editing: background removal, upscaling, outpainting and style change',
    'Curated prompt database with ready-to-use examples',
    'Credit-based freemium system with PRO and MAX plans'
  ],
  features_es: [
    'Generación texto-a-imagen e imagen-a-imagen con más de 20 modelos (GPT Image, Seedream, Nano Banana y otros)',
    'Texto-a-vídeo e imagen-a-vídeo con motores como Kling y Seedance',
    'Edición integrada: eliminación de fondo, escalado, outpainting y cambio de estilo',
    'Base de datos de prompts con ejemplos listos para usar',
    'Sistema freemium de créditos con planes PRO y MAX'
  ],
  pros: [
    'Access to many frontier image and video models under a single subscription',
    'No installation and no local GPU: everything runs in the browser',
    'Accounts and credits carried over unchanged from the previous brand'
  ],
  pros_es: [
    'Acceso a muchos modelos punteros de imagen y vídeo con una sola suscripción',
    'Sin instalación y sin GPU local: todo funciona en el navegador',
    'Las cuentas y los créditos se mantuvieron sin cambios tras el cambio de marca'
  ],
  cons: [
    'Credit costs vary per model and can add up at high volume',
    'Fully cloud-based: no offline mode and no direct access to model weights'
  ],
  cons_es: [
    'El coste en créditos varía según el modelo y puede acumularse con alto volumen',
    'Totalmente en la nube: sin modo offline ni acceso directo a los pesos de los modelos'
  ],
  use_cases: [
    'Producing product shots and marketing visuals',
    'Creating short AI videos from text or photos',
    'Cleaning up images: background removal, upscaling and retouching',
    'Exploring prompt ideas across different models'
  ],
  use_cases_es: [
    'Producir fotos de producto y visuales de marketing',
    'Crear vídeos cortos con IA a partir de texto o fotos',
    'Limpiar imágenes: quitar fondo, escalar y retocar',
    'Explorar ideas de prompts con distintos modelos'
  ],
  target_audience: 'Content creators, marketers and designers who need many AI models without juggling separate subscriptions.',
  target_audience_es: 'Creadores de contenido, marketers y diseñadores que necesitan varios modelos de IA sin gestionar suscripciones separadas.',
  best_for: 'Multi-model image and video generation in one workspace',
  best_for_agentia: 'Creators who want many image and video models in one workspace',
  best_for_es: 'Creadores que quieren muchos modelos de imagen y vídeo en un solo espacio de trabajo',
  support_spanish: true,
  updated_at: new Date().toISOString()
};

(async () => {
  const { data: rows, error } = await supabase.from('tools').select('*').eq('slug', SLUG).limit(1);
  if (error) { console.error('ERROR select:', error.message); process.exit(1); }
  const row = rows && rows[0];
  if (!row) { console.error('No existe fila con slug', SLUG); process.exit(1); }

  if (MODE === 'inspect') {
    console.log(JSON.stringify(row, null, 2));
    const drop = Object.keys(UPDATE).filter(k => !(k in row));
    if (drop.length) console.log('\n[AVISO] claves de UPDATE que NO existen en la fila (se omitirán en apply):', drop.join(', '));
    return;
  }
  if (MODE !== 'apply') { console.error('Modo desconocido:', MODE, '(usar inspect|apply)'); process.exit(1); }

  // Guard de idempotencia: solo aplicar si aún apunta al dominio viejo
  if (!row.website_url || !row.website_url.includes(OLD_DOMAIN)) {
    console.error('GUARD: website_url actual =', row.website_url, '— ya no apunta a', OLD_DOMAIN, '→ NO se aplica (¿update previo?)');
    process.exit(1);
  }

  const fields = Object.keys(UPDATE).filter(k => k in row);
  const payload = {};
  for (const k of fields) payload[k] = UPDATE[k];
  console.log('Aplicando', fields.length, 'campos:', fields.join(', '));

  const { data: updated, error: upErr } = await supabase
    .from('tools')
    .update(payload)
    .eq('slug', SLUG)
    .select('id, slug, name, website_url, tagline, tagline_es, updated_at');
  if (upErr) { console.error('ERROR update:', upErr.message); process.exit(1); }
  console.log('OK → fila actualizada:');
  console.log(JSON.stringify(updated, null, 2));
})();

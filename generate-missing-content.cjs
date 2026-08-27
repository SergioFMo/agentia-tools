#!/usr/bin/env node
'use strict';

/**
 * generate-missing-content.cjs
 * 
 * Generates tagline, long_description, target_audience from existing data
 * using pattern-based heuristics. Fast, no API needed.
 * 
 * Run: node generate-missing-content.cjs [batch_size]
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const BATCH_SIZE = parseInt(process.argv[2] || '30');
const LOG_FILE = path.join(__dirname, '.generate_content_log');

// Target audience patterns
const TARGET_PATTERNS = [
  { kw: 'video|film|youtube|clip', audiences: ['Creadores de contenido', 'YouTubers', 'Productores de vídeo'] },
  { kw: 'image|photo|headshot|portrait|picture', audiences: ['Fotógrafos', 'Diseñadores', 'Creativos'] },
  { kw: 'code|developer|programming|software', audiences: ['Desarrolladores', 'Ingenieros de software', 'Tech teams'] },
  { kw: 'writing|blog|content|text|article', audiences: ['Escritores', 'Blogueros', 'Creadores de contenido'] },
  { kw: 'market|seo|ads|advertising', audiences: ['Equipos de marketing', 'Profesionales de SEO', 'Anunciantes'] },
  { kw: 'data|analytics|business intelligence', audiences: ['Analistas de datos', 'Equipos de BI', 'Decidores empresariales'] },
  { kw: 'customer|support|chatbot|service', audiences: ['Equipos de soporte', 'Atención al cliente', 'Empresas'] },
  { kw: 'design|creative|artificial', audiences: ['Diseñadores', 'Profesionales creativos', 'Equipos de diseño'] },
  { kw: 'student|education|learn', audiences: ['Estudiantes', 'Educadores', 'Instituciones académicas'] },
  { kw: 'business|enterprise|corporate', audiences: ['Empresas', 'Startups', 'Equipos corporativos'] },
  { kw: 'health|medical|healthcare', audiences: ['Profesionales de salud', 'Médicos', 'Instituciones sanitarias'] },
  { kw: 'music|audio|sound', audiences: ['Músicos', 'Productores de audio', 'Creadores de sonido'] },
  { kw: 'research|science', audiences: ['Investigadores', 'Científicos', 'Academia'] },
  { kw: 'hr|human resources|recruit', audiences: ['Equipos de RRHH', 'Reclutadores', 'Profesionales de talento'] },
  { kw: 'finance|budget|invoice', audiences: ['Equipos financieros', 'Contables', 'Administración'] },
  { kw: 'ecommerce|shop|store', audiences: ['Tiendas online', 'E-commerce', 'Retail'] },
  { kw: 'social media|instagram|tiktok', audiences: ['Influencers', 'Social media managers', 'Creadores digitales'] },
  { kw: 'presentation|slide|deck', audiences: ['Presentadores', 'Ejecutivos', 'Equipos de ventas'] },
  { kw: 'translate|language', audiences: ['Traductores', 'Equipos internacionales', 'Global teams'] },
  { kw: 'automation|workflow', audiences: ['Ops teams', 'Automatizadores', 'Productividad'] },
];

function extractTargetAudience(name, description, features) {
  const text = `${name} ${description || ''} ${(features || []).join(' ')}`.toLowerCase();
  
  for (const p of TARGET_PATTERNS) {
    if (new RegExp(p.kw).test(text)) {
      return p.audiences;
    }
  }
  
  return ['Profesionales', 'Empresas', 'Equipos creativos'];
}

function generateTagline(name, description, features) {
  const text = `${description || ''} ${(features || []).join(' ')} ${name}`.toLowerCase();
  
  // Try to extract a short meaningful phrase
  const words = text.split(/\s+/).filter(w => w.length > 3);
  
  // Check for key capabilities
  if (/text.*generat|writer|blog|article/i.test(text)) return 'Generación de texto con IA';
  if (/image|photo|picture|visual/i.test(text)) return 'Creación de imágenes con IA';
  if (/video|clip|film/i.test(text)) return 'Producción de vídeo con IA';
  if (/code|program|develop/i.test(text)) return 'Asistencia de código con IA';
  if (/chat|convers|bot/i.test(text)) return 'Chatbots inteligentes con IA';
  if (/data|analytics|insight/i.test(text)) return 'Analítica de datos con IA';
  if (/design|creative/i.test(text)) return 'Diseño creativo con IA';
  if (/market|seo|ads/i.test(text)) return 'Marketing inteligente con IA';
  if (/voice|speech|audio/i.test(text)) return 'Procesamiento de audio con IA';
  if (/translate|language/i.test(text)) return 'Traducción automática con IA';
  if (/present|slide|deck/i.test(text)) return 'Presentaciones profesionales con IA';
  if (/support|customer|service/i.test(text)) return 'Soporte al cliente con IA';
  if (/headshot|portrait|photo/i.test(text)) return 'Headshots profesionales con IA';
  if (/automation|workflow/i.test(text)) return 'Automatización de flujos con IA';
  if (/research|search/i.test(text)) return 'Búsqueda inteligente con IA';
  if (/transcribe|speech.*text/i.test(text)) return 'Transcripción precisa con IA';
  
  // Fallback: use name + generic
  return `${name} — Herramienta de IA avanzada`;
}

function generateLongDescription(name, description, features) {
  const tagline = generateTagline(name, description, features);
  const featureList = Array.isArray(features) ? features.slice(0, 4).join('. ') : '';
  
  return `${tagline}. ${name} ofrece funcionalidades avanzadas para simplificar y potenciar tu trabajo diario. ${featureList ? 'Entre sus características principales destacan: ' + featureList + '.' : ''} Diseñado para profesionales y empresas que buscan maximizar su productividad con tecnología de última generación.`;
}

function generateTargetAudienceEs(name, description, features) {
  const audiences = extractTargetAudience(name, description, features);
  return audiences;
}

function generateTargetAudience(name, description, features) {
  const audiences = extractTargetAudience(name, description, features);
  // Simple translation of common terms
  const enMap = {
    'Creadores de contenido': 'Content creators',
    'YouTubers': 'YouTubers',
    'Productores de vídeo': 'Video producers',
    'Fotógrafos': 'Photographers',
    'Diseñadores': 'Designers',
    'Creativos': 'Creative professionals',
    'Desarrolladores': 'Developers',
    'Ingenieros de software': 'Software engineers',
    'Tech teams': 'Tech teams',
    'Escritores': 'Writers',
    'Blogueros': 'Bloggers',
    'Equipos de marketing': 'Marketing teams',
    'Profesionales de SEO': 'SEO professionals',
    'Anunciantes': 'Advertisers',
    'Analistas de datos': 'Data analysts',
    'Equipos de BI': 'Business intelligence teams',
    'Decidores empresariales': 'Business decision makers',
    'Equipos de soporte': 'Support teams',
    'Atención al cliente': 'Customer service teams',
    'Empresas': 'Businesses',
    'Profesionales creativos': 'Creative professionals',
    'Equipos de diseño': 'Design teams',
    'Estudiantes': 'Students',
    'Educadores': 'Educators',
    'Instituciones académicas': 'Academic institutions',
    'Profesionales de salud': 'Healthcare professionals',
    'Médicos': 'Doctors',
    'Instituciones sanitarias': 'Healthcare institutions',
    'Músicos': 'Musicians',
    'Productores de audio': 'Audio producers',
    'Creadores de sonido': 'Sound creators',
    'Investigadores': 'Researchers',
    'Científicos': 'Scientists',
    'Academia': 'Academia',
    'Equipos de RRHH': 'HR teams',
    'Reclutadores': 'Recruiters',
    'Profesionales de talento': 'Talent professionals',
    'Equipos financieros': 'Finance teams',
    'Contables': 'Accountants',
    'Administración': 'Administration',
    'Tiendas online': 'Online stores',
    'E-commerce': 'E-commerce businesses',
    'Retail': 'Retail businesses',
    'Influencers': 'Influencers',
    'Social media managers': 'Social media managers',
    'Creadores digitales': 'Digital creators',
    'Presentadores': 'Presenters',
    'Ejecutivos': 'Executives',
    'Equipos de ventas': 'Sales teams',
    'Traductores': 'Translators',
    'Equipos internacionales': 'International teams',
    'Global teams': 'Global teams',
    'Ops teams': 'Operations teams',
    'Automatizadores': 'Automation specialists',
    'Productividad': 'Productivity seekers',
  };
  
  return audiences.map(a => enMap[a] || a);
}

function translateToEnglish(text) {
  if (!text) return '';
  // Simple pattern-based translation
  return text
    .replace(/con IA/g, 'with AI')
    .replace(/Herramienta de IA avanzada/g, 'Advanced AI tool')
    .replace(/Generación de texto/g, 'Text generation')
    .replace(/Creación de imágenes/g, 'Image creation')
    .replace(/Producción de vídeo/g, 'Video production')
    .replace(/Asistencia de código/g, 'Code assistance')
    .replace(/Chatbots inteligentes/g, 'Intelligent chatbots')
    .replace(/Analítica de datos/g, 'Data analytics')
    .replace(/Diseño creativo/g, 'Creative design')
    .replace(/Marketing inteligente/g, 'Intelligent marketing')
    .replace(/Procesamiento de audio/g, 'Audio processing')
    .replace(/Traducción automática/g, 'Automatic translation')
    .replace(/Presentaciones profesionales/g, 'Professional presentations')
    .replace(/Soporte al cliente/g, 'Customer support')
    .replace(/Headshots profesionales/g, 'Professional headshots')
    .replace(/Automatización de flujos/g, 'Workflow automation')
    .replace(/Búsqueda inteligente/g, 'Intelligent search')
    .replace(/Transcripción precisa/g, 'Precise transcription')
    .replace(/para simplificar y potenciar tu trabajo diario/g, 'to simplify and enhance your daily work')
    .replace(/oferce funcionalidades avanzadas/g, 'offers advanced features')
    .replace(/Entre sus características principales destacan:/g, 'Its main features include:')
    .replace(/Diseñado para profesionales y empresas que buscan maximizar su productividad con tecnología de última generación/g, 'Designed for professionals and businesses looking to maximize productivity with cutting-edge technology');
}

async function log(msg) {
  const ts = new Date().toISOString().substring(11, 19);
  const line = `[${ts}] ${msg}\n`;
  fs.appendFileSync(LOG_FILE, line);
  console.log(msg);
}

async function main() {
  const startTime = Date.now();
  
  await log(`=== Starting content generation (batch: ${BATCH_SIZE}) ===`);
  
  // Fetch tools where tagline OR target_audience_en is NULL
  const { data: tools, error: fetchError } = await supabase
    .from('tools')
    .select('id,name,description,features,tagline,long_description,target_audience')
    .or('tagline.is.null,target_audience.is.null')
    .limit(BATCH_SIZE);

  // A fetch error (DNS, network, auth, RLS) returns data:null — without this
  // check it silently reads as "no tools need generation" (false completion).
  if (fetchError) {
    await log(`✗ FETCH ERROR — DB unreachable or query rejected: ${fetchError.message}`);
    await log('=== Aborted: 0 updated (fetch failed) ===');
    console.error('Fatal fetch error:', fetchError.message);
    process.exit(1);
  }

  if (!tools || tools.length === 0) {
    await log('No tools need content generation (all have tagline).');
    return { done: true, count: 0 };
  }

  await log(`Found ${tools.length} tools needing content generation.`);

  let updated = 0;
  let errors = 0;

  for (const tool of tools) {
    try {
      const updates = {};

      // Only generate missing fields
      if (!tool.tagline) {
        updates.tagline_es = generateTagline(tool.name, tool.description, tool.features);
        updates.tagline = translateToEnglish(updates.tagline_es);
        updates.long_description_es = generateLongDescription(tool.name, tool.description, tool.features);
        updates.long_description = translateToEnglish(updates.long_description_es);
      }

      if (!tool.target_audience) {
        updates.target_audience_es = generateTargetAudienceEs(tool.name, tool.description, tool.features);
        updates.target_audience = generateTargetAudience(tool.name, tool.description, tool.features);
      }

      const { error } = await supabase
        .from('tools')
        .update(updates)
        .eq('id', tool.id);

      if (error) throw error;

      updated++;
      await log(`  ✓ ${tool.name}: ${(updates.tagline_es || 'target_audience only').substring(0, 50)}...`);
    } catch (e) {
      errors++;
      await log(`  ✗ ${tool.name}: ${e.message}`);
    }
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  await log(`=== Done: ${updated} updated, ${errors} errors in ${elapsed}s ===`);
  
  return { updated, errors };
}

main().catch(e => {
  console.error('Fatal:', e);
  process.exit(1);
});
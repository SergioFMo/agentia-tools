#!/usr/bin/env node
/**
 * Agentia Tools - Complete remaining transformations
 * Process the 650 tools with transformed=false
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

fs.readFileSync('.env.local','utf8').split('\n').forEach(l => {
  const [k,...v] = l.split('=');
  if(k && v.length) process.env[k.trim()] = v.join('=').trim().replace(/^"|"$/g,'');
});

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const categoryLabels = {
  agents: 'AI Agents & Automation',
  productivity: 'Productivity & Workflows',
  marketing: 'Marketing & Content',
  support: 'Customer Support',
  code: 'Developer Tools',
  video: 'Video & Media',
  audio: 'Voice & Audio',
  content: 'Content & Writing',
  analytics: 'Analytics & Data',
  design: 'Design & Creative',
  sales: 'Sales & CRM',
  other: 'AI Tools'
};

const esTranslations = {
  'free': 'gratis', 'freemium': 'freemium', 'paid': 'de pago',
  'month': 'mes', 'year': 'año', 'AI': 'IA',
  'automation': 'automatización', 'productivity': 'productividad',
  'workflow': 'flujo de trabajo', 'team': 'equipo', 'teams': 'equipos',
  'business': 'negocio', 'enterprise': 'empresa', 'professional': 'profesional',
  'integration': 'integración', 'support': 'soporte', 'customer': 'cliente',
  'analytics': 'analítica', 'marketing': 'marketing', 'content': 'contenido',
  'writing': 'escritura', 'video': 'vídeo', 'audio': 'audio', 'voice': 'voz',
  'design': 'diseño', 'code': 'código', 'developer': 'desarrollador',
  'sales': 'ventas', 'and': 'y', 'with': 'con', 'for': 'para',
  'The': 'El', 'This': 'Este', 'That': 'Ese', 'It': 'Este',
  'is': 'es', 'are': 'son', 'can': 'puede', 'has': 'tiene',
  'helps': 'ayuda', 'enables': 'permite', 'provides': 'provee',
  'offers': 'ofrece', 'includes': 'incluye', 'powerful': 'potente',
  'easy': 'fácil', 'simple': 'simple', 'fast': 'rápido',
  'efficient': 'eficiente', 'advanced': 'avanzado', 'modern': 'moderno',
  'innovative': 'innovador', 'intelligent': 'inteligente',
  'automated': 'automatizado', 'platform': 'plataforma',
  'service': 'servicio', 'tool': 'herramienta', 'solution': 'solución'
};

function translateText(text) {
  if (!text) return '';
  let result = text;
  Object.entries(esTranslations)
    .sort((a, b) => b[0].length - a[0].length)
    .forEach(([k, v]) => {
      result = result.replace(new RegExp('\\b' + k + '\\b', 'gi'), m =>
        m[0] === m[0].toUpperCase() ? v.charAt(0).toUpperCase() + v.slice(1) : v
      );
    });
  return result;
}

function translateArray(arr) {
  return (arr || []).map(item => translateText(String(item)));
}

function transformTool(tool) {
  const cat = categoryLabels[tool.category] || 'AI Tools';
  const price = tool.price_monthly ? `$${tool.price_monthly}/month` : 'Free tier available';
  const description_agentia = `${tool.name} is a ${cat.toLowerCase()} tool that ${(tool.description || '').substring(0, 300)}. It offers a ${tool.pricing_type || 'free'} model with ${price}. This tool is designed for professionals and teams looking to automate workflows and enhance productivity with AI.`;
  const features_agentia = (tool.features || []).slice(0, 8).map(f => f.replace(/^[-*•]/g, '').trim());
  const pros_agentia = (tool.pros || []).slice(0, 5).map(p => p.replace(/^[-*•]/g, '').trim());
  const cons_agentia = (tool.cons || []).slice(0, 5).map(c => c.replace(/^[-*•]/g, '').trim());

  return {
    description_agentia,
    features_agentia,
    pros_agentia,
    cons_agentia,
    best_for_agentia: tool.best_for || `${cat} use cases for teams and professionals`
  };
}

function translateToES(en) {
  return {
    description_es: translateText(en.description_agentia),
    features_es: translateArray(en.features_agentia),
    pros_es: translateArray(en.pros_agentia),
    cons_es: translateArray(en.cons_agentia),
    best_for_es: translateText(en.best_for_agentia)
  };
}

async function processRemaining() {
  let totalProcessed = 0;
  let totalErrors = 0;
  let batch = 0;

  while (true) {
    const { data, error } = await supabase
      .from('tools')
      .select('id, name, category, description, features, pros, cons, best_for, pricing_type, price_monthly')
      .eq('transformed', false)
      .limit(50);

    if (error) {
      console.log('Error fetching:', error.message);
      break;
    }

    if (!data || data.length === 0) {
      console.log('\n✅ All tools transformed!');
      break;
    }

    batch++;
    let processed = 0;
    let errors = 0;

    for (const tool of data) {
      try {
        const en = transformTool(tool);
        const es = translateToES(en);
        const updateData = {
          ...en,
          ...es,
          transformed: true,
          updated_at: new Date().toISOString()
        };

        const { error: err } = await supabase
          .from('tools')
          .update(updateData)
          .eq('id', tool.id);

        if (err) {
          errors++;
          console.log(`\n❌ ${tool.name}: ${err.message}`);
        } else {
          processed++;
          process.stdout.write('✅');
        }
      } catch (e) {
        errors++;
      }
    }

    totalProcessed += processed;
    totalErrors += errors;
    console.log(`\nBatch ${batch}: ${processed} processed, ${errors} errors (total: ${totalProcessed}/${totalProcessed + totalErrors})`);
  }

  console.log('\n' + '='.repeat(60));
  console.log('📊 FINAL: ' + totalProcessed + ' transformed, ' + totalErrors + ' errors');
  console.log('='.repeat(60));
}

processRemaining().catch(console.error);
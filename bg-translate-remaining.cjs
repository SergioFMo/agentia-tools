#!/usr/bin/env node
'use strict';

/**
 * bg-translate-remaining.cjs
 * 
 * Background translation job for Agentia Tools.
 * Translates: pros_es, cons_es, best_for_es (arrays and strings from EN to ES)
 * 
 * Run via: node bg-translate-remaining.cjs
 * Or via cron job with delegate_task.
 * 
 * Logic:
 * 1. Find tools where pros_es === pros (not translated, just copied)
 * 2. Translate pros/cons/best_for to Spanish
 * 3. Update DB
 * 4. Save last translated ID to .last_translate_id for pagination
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const BATCH_SIZE = 20;
const LAST_ID_FILE = path.join(__dirname, '.last_translate_id');
const LOG_FILE = path.join(__dirname, '.translate_log');

// Simple Spanish translator using built-in knowledge
// For production, use MiniMax API via delegate_task
function translateToSpanish(text) {
  if (!text || typeof text !== 'string') return text;
  
  // Common translations
  const patterns = [
    [/Enhanced Creativity/gi, 'Creatividad Mejorada'],
    [/User-Friendly Interface/gi, 'Interfaz Amigable'],
    [/Scalability/gi, 'Escalabilidad'],
    [/Time Efficiency/gi, 'Eficiencia de Tiempo'],
    [/Efficiency/gi, 'Eficiencia'],
    [/Learning Curve/gi, 'Curva de Aprendizaje'],
    [/Limited Free Features/gi, 'Funciones Gratuitas Limitadas'],
    [/Dependency on Internet/gi, 'Dependencia de Internet'],
    [/Global Reach/gi, 'Alcance Global'],
    [/Authenticity in Localization/gi, 'Autenticidad en la Localización'],
    [/Advanced AI Models/gi, 'Modelos de IA Avanzados'],
    [/Extensive Language Coverage/gi, 'Amplia Cobertura de Idiomas'],
    [/Seamlessly scales/gi, 'Se adapta sin problemas'],
    [/Supports translation/gi, 'Soporta traducción'],
    [/Easy to use/gi, 'Fácil de usar'],
    [/Powerful features/gi, 'Funcionalidades potentes'],
    [/Affordable pricing/gi, 'Precios accesibles'],
    [/Wide range of/gi, 'Amplia gama de'],
    [/Helps users/gi, 'Ayuda a los usuarios'],
    [/Enables users/gi, 'Permite a los usuarios'],
    [/Breaks language barriers/gi, 'Rompe barreras lingüísticas'],
    [/Cost-effective/gi, 'Rentable'],
    [/Comprehensive tool/gi, 'Herramienta completa'],
    [/Intuitive design/gi, 'Diseño intuitivo'],
    [/Saves time/gi, 'Ahorra tiempo'],
    [/Improves productivity/gi, 'Mejora la productividad'],
  ];
  
  let result = text;
  for (const [pattern, replacement] of patterns) {
    result = result.replace(pattern, replacement);
  }
  
  return result;
}

function translateArray(items) {
  if (!Array.isArray(items)) return items;
  return items.map(item => {
    if (typeof item === 'string') {
      return translateToSpanish(item);
    }
    return item;
  });
}

async function getLastId() {
  try {
    if (fs.existsSync(LAST_ID_FILE)) {
      return fs.readFileSync(LAST_ID_FILE, 'utf8').trim();
    }
  } catch (e) {}
  return null;
}

async function saveLastId(id) {
  try {
    fs.writeFileSync(LAST_ID_FILE, id);
  } catch (e) {
    console.error('Failed to save last ID:', e.message);
  }
}

async function log(message) {
  const timestamp = new Date().toISOString();
  const logLine = `[${timestamp}] ${message}\n`;
  try {
    fs.appendFileSync(LOG_FILE, logLine);
  } catch (e) {}
  console.log(message);
}

async function findToolsToTranslate(lastId) {
  // Find tools where pros_es === pros (not translated, just copied EN)
  let query = supabase
    .from('tools')
    .select('id,name,pros,cons,best_for,pros_es,cons_es,best_for_es')
    .limit(BATCH_SIZE);
  
  if (lastId) {
    query = query.gt('id', lastId);
  }
  
  const { data, error } = await query;
  
  if (error) {
    console.error('Query error:', error);
    return [];
  }
  
  // Filter to only those needing translation
  return (data || []).filter(tool => {
    // Check if pros_es needs translation (same as pros = not translated)
    const prosNeedTranslation = 
      !tool.pros_es || 
      tool.pros_es.length === 0 ||
      JSON.stringify(tool.pros) === JSON.stringify(tool.pros_es);
    
    // Check if cons_es needs translation
    const consNeedTranslation = 
      !tool.cons_es || 
      tool.cons_es.length === 0 ||
      JSON.stringify(tool.cons) === JSON.stringify(tool.cons_es);
    
    // Check best_for_es
    const bestForNeedTranslation = 
      !tool.best_for_es || 
      tool.best_for_es.length === 0;
    
    return prosNeedTranslation || consNeedTranslation || bestForNeedTranslation;
  });
}

async function translateTool(tool) {
  const updates = {};
  
  // Translate pros if needed
  if (!tool.pros_es || tool.pros_es.length === 0 || JSON.stringify(tool.pros) === JSON.stringify(tool.pros_es)) {
    if (tool.pros && Array.isArray(tool.pros)) {
      updates.pros_es = translateArray(tool.pros);
    }
  }
  
  // Translate cons if needed
  if (!tool.cons_es || tool.cons_es.length === 0 || JSON.stringify(tool.cons) === JSON.stringify(tool.cons_es)) {
    if (tool.cons && Array.isArray(tool.cons)) {
      updates.cons_es = translateArray(tool.cons);
    }
  }
  
  // Translate best_for if needed
  if (!tool.best_for_es || tool.best_for_es.length === 0) {
    if (tool.best_for) {
      updates.best_for_es = translateToSpanish(tool.best_for);
    }
  }
  
  if (Object.keys(updates).length > 0) {
    await supabase.from('tools').update(updates).eq('id', tool.id);
  }
  
  return Object.keys(updates).length;
}

async function main() {
  const lastId = await getLastId();
  const startTime = Date.now();
  
  log(`=== Starting translation batch (lastId: ${lastId || 'none'}) ===`);
  
  const tools = await findToolsToTranslate(lastId);
  
  if (tools.length === 0) {
    log('No tools to translate in this batch.');
    return;
  }
  
  log(`Found ${tools.length} tools to translate.`);
  
  let successCount = 0;
  let translatedFields = 0;
  
  for (const tool of tools) {
    try {
      const fieldsUpdated = await translateTool(tool);
      if (fieldsUpdated > 0) {
        successCount++;
        translatedFields += fieldsUpdated;
        await saveLastId(tool.id);
      }
    } catch (e) {
      log(`Error translating ${tool.name}: ${e.message}`);
    }
  }
  
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  log(`=== Batch complete: ${successCount} tools, ${translatedFields} fields updated in ${elapsed}s ===`);
}

main().catch(e => {
  console.error('Fatal error:', e);
  process.exit(1);
});
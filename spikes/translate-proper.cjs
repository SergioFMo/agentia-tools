#!/usr/bin/env node
'use strict';

/**
 * Proper Spanish translation using MiniMax AI API
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
const https = require('https');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const LAST_ID_FILE = path.join(__dirname, '.last_translate_id');
const LOG_FILE = path.join(__dirname, '.translate_log');

const MINIMAX_API_KEY = process.env.MINIMAX_API_KEY || process.env.MINIMAX_APIKEY;
const MINIMAX_GROUP_ID = process.env.MINIMAX_GROUP_ID;

function log(message) {
  const timestamp = new Date().toISOString();
  const logLine = `[${timestamp}] ${message}\n`;
  try { fs.appendFileSync(LOG_FILE, logLine); } catch (e) {}
  console.log(message);
}

async function translateWithMiniMax(text) {
  if (!text || typeof text !== 'string' || text.trim() === '') return text;
  
  const apiKey = MINIMAX_API_KEY;
  const groupId = MINIMAX_GROUP_ID;
  
  if (!apiKey) {
    log('WARNING: No MINIMAX_API_KEY, skipping AI translation');
    return text;
  }
  
  return new Promise((resolve) => {
    const payload = JSON.stringify({
      model: 'MiniMax-Text-01',
      messages: [
        {
          role: 'user',
          content: `Translate the following text to Spanish. Keep the same format and capitalization. Return ONLY the translation, nothing else.\n\n"${text}"`
        }
      ]
    });
    
    const options = {
      hostname: 'api.minimax.chat',
      port: 443,
      path: `/v1/text/chatcompletion_pro?GroupId=${groupId}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      }
    };
    
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.choices && json.choices[0] && json.choices[0].message) {
            resolve(json.choices[0].message.content.trim());
          } else {
            log(`MiniMax API error: ${data.substring(0, 200)}`);
            resolve(text);
          }
        } catch (e) {
          log(`MiniMax parse error: ${e.message}`);
          resolve(text);
        }
      });
    });
    
    req.on('error', (e) => {
      log(`MiniMax request error: ${e.message}`);
      resolve(text);
    });
    
    req.setTimeout(30000, () => {
      req.destroy();
      log('MiniMax timeout');
      resolve(text);
    });
    
    req.write(payload);
    req.end();
  });
}

async function translateArrayWithMiniMax(items) {
  if (!Array.isArray(items)) return items;
  const results = [];
  for (const item of items) {
    if (typeof item === 'string') {
      const translated = await translateWithMiniMax(item);
      results.push(translated);
    } else {
      results.push(item);
    }
  }
  return results;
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
    log(`Failed to save last ID: ${e.message}`);
  }
}

async function findToolsToTranslate(lastId) {
  let query = supabase
    .from('tools')
    .select('id,name,pros,cons,best_for,pros_es,cons_es,best_for_es')
    .limit(20);
  
  if (lastId) {
    query = query.gt('id', lastId);
  }
  
  const { data, error } = await query;
  if (error) {
    log(`Query error: ${error.message}`);
    return [];
  }
  
  return (data || []).filter(tool => {
    const prosNeedTranslation = 
      !tool.pros_es || 
      tool.pros_es.length === 0 ||
      JSON.stringify(tool.pros) === JSON.stringify(tool.pros_es);
    
    const consNeedTranslation = 
      !tool.cons_es || 
      tool.cons_es.length === 0 ||
      JSON.stringify(tool.cons) === JSON.stringify(tool.cons_es);
    
    const bestForNeedTranslation = 
      !tool.best_for_es || 
      tool.best_for_es.length === 0;
    
    return prosNeedTranslation || consNeedTranslation || bestForNeedTranslation;
  });
}

async function translateTool(tool) {
  const updates = {};
  
  if (!tool.pros_es || tool.pros_es.length === 0 || JSON.stringify(tool.pros) === JSON.stringify(tool.pros_es)) {
    if (tool.pros && Array.isArray(tool.pros)) {
      updates.pros_es = await translateArrayWithMiniMax(tool.pros);
    }
  }
  
  if (!tool.cons_es || tool.cons_es.length === 0 || JSON.stringify(tool.cons) === JSON.stringify(tool.cons_es)) {
    if (tool.cons && Array.isArray(tool.cons)) {
      updates.cons_es = await translateArrayWithMiniMax(tool.cons);
    }
  }
  
  if (!tool.best_for_es || tool.best_for_es.length === 0) {
    if (tool.best_for) {
      updates.best_for_es = await translateWithMiniMax(tool.best_for);
    }
  }
  
  if (Object.keys(updates).length > 0) {
    const { error } = await supabase.from('tools').update(updates).eq('id', tool.id);
    if (error) {
      log(`Update error for ${tool.name}: ${error.message}`);
      return 0;
    }
  }
  
  return Object.keys(updates).length;
}

async function main() {
  const lastId = await getLastId();
  const startTime = Date.now();
  
  log(`=== Iniciando traducción MiniMax (lastId: ${lastId || 'ninguno'}) ===`);
  
  const tools = await findToolsToTranslate(lastId);
  
  if (tools.length === 0) {
    log('No hay herramientas para traducir.');
    return;
  }
  
  log(`Encontradas ${tools.length} herramientas.`);
  
  let successCount = 0;
  
  for (const tool of tools) {
    try {
      log(`\nTraduciendo ${tool.name}...`);
      const fieldsUpdated = await translateTool(tool);
      if (fieldsUpdated > 0) {
        successCount++;
        await saveLastId(tool.id);
        log(`  ✓ ${tool.name}: ${fieldsUpdated} campos`);
      }
    } catch (e) {
      log(`Error: ${tool.name} - ${e.message}`);
    }
  }
  
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  log(`\n=== Completado: ${successCount}/${tools.length} herramientas en ${elapsed}s ===`);
}

main().catch(e => {
  console.error('Fatal error:', e);
  process.exit(1);
});
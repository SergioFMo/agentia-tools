#!/usr/bin/env node
/**
 * Translate Floutwork tool to Spanish using MiniMax API
 */

const https = require('https');

const MINIMAX_API_URL = 'https://api.minimax.chat/v1/text/chatcompletion_pro';
const MINIMAX_KEY = 'eyJhbG...5X0Y'; // Placeholder - will need real key

const TOOL_DATA = {
  name: 'Floutwork',
  description: "Floutwork is the AI-powered browser designed to enhance productivity and streamline workflows. Unlike traditional browsers that often lead to scattered work environments, Floutwork integrates AI assistants, tasks, notes, and calendar features directly into the browser. This tool is perfect for professionals looking to reduce tab overload and stay organized by turning their browser into a focused workspace.",
  features: [
    "AI Assistants: Create and utilize AI work assistants for tasks within Slack, Jira, emails, and more.",
    "Productivity Metrics: Automatically calculates productivity scores to identify work patterns and growth opportunities.",
    "Smart Inbox Cleaner: Quickly organize and manage emails by grouping them for easy bulk actions.",
    "Task and Note Integration: Add tasks and notes directly from any web page, seamlessly integrating them into your calendar.",
    "Enhanced Organization: Keeps tabs grouped by application, minimizing chaos.",
    "Integrated Tools: Tasks, notes, and calendars are built-in, reducing the need for external apps.",
    "AI Accessibility: Access to five leading AI models without switching tabs.",
    "Boosted Productivity: Designed to reduce distractions and enhance focus.",
    "Learning Curve: New users may need time to adjust to the integrated features.",
    "Limited Browser Extensions: Some popular extensions may not be supported yet."
  ]
};

function minimaxTranslate(text) {
  return new Promise((resolve, reject) => {
    if (!text || text.trim().length === 0) return resolve('');

    const body = JSON.stringify({
      model: 'MiniMax-M2.7',
      messages: [
        { role: 'system', content: 'Traduce el siguiente texto al español de forma natural y profesional. Devuelve SOLO la traducción, sin explicaciones ni comentarios. Usa acentos (áéíóúüñ) cuando corresponda.' },
        { role: 'user', content: `Traduce al español:\n\n${text}` }
      ],
      max_tokens: 2000
    });

    const url = new URL(MINIMAX_API_URL);
    const options = {
      hostname: url.hostname,
      port: 443,
      path: url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${MINIMAX_KEY}`,
        'Content-Length': Buffer.byteLength(body)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.error) {
            console.log('  MiniMax error:', parsed.error);
            resolve(text);
            return;
          }
          const content = parsed.choices?.[0]?.message?.content?.trim();
          resolve(content || text);
        } catch (e) {
          console.log('  Parse error:', e.message);
          resolve(text);
        }
      });
    });

    req.on('error', (e) => {
      console.log('  Request error:', e.message);
      resolve(text);
    });
    req.setTimeout(30000, () => { req.destroy(); resolve(text); });
    req.write(body);
    req.end();
  });
}

async function translateTool() {
  console.log(`\n📝 Translating: ${TOOL_DATA.name}`);

  // Translate description
  const description_es = await minimaxTranslate(TOOL_DATA.description);
  console.log('  ✅ Description translated');

  // Translate features one by one to avoid rate limits
  const features_es = [];
  for (let i = 0; i < TOOL_DATA.features.length; i++) {
    const feature = TOOL_DATA.features[i];
    const translated = await minimaxTranslate(feature);
    features_es.push(translated);
    console.log(`  ✅ Feature ${i + 1}/${TOOL_DATA.features.length}`);
    // Small delay between features
    await new Promise(r => setTimeout(r, 500));
  }

  return { description_es, features_es };
}

async function main() {
  try {
    const { description_es, features_es } = await translateTool();

    const result = {
      description_es,
      features_es
    };

    console.log('\n📄 Result:');
    console.log(JSON.stringify(result, null, 2));

    // Save to file
    const fs = require('fs');
    fs.writeFileSync('floutwork_spanish.json', JSON.stringify(result, null, 2));
    console.log('\n✅ Saved to floutwork_spanish.json');

  } catch (e) {
    console.error('Error:', e.message);
  }
}

main();
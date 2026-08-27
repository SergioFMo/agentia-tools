require('dotenv').config({ path: '.env.local' });
const https = require('https');

const Z_AI_KEY = process.env.Z_AI_API_KEY;

const systemPrompt = 'You are a helpful assistant. Be concise.';
const userPrompt = 'Create a short tagline for an AI tool that helps YouTube creators optimize their videos. Return ONLY JSON like {"tagline": "your tagline here"} with no other text.';

const body = JSON.stringify({
  model: 'glm-4.7-flash',
  messages: [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt }
  ],
  temperature: 0.7,
  max_tokens: 200
});

const options = {
  hostname: 'api.z.ai',
  port: 443,
  path: '/api/paas/v4/chat/completions',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${Z_AI_KEY}`,
    'Content-Length': Buffer.byteLength(body)
  }
};

console.log('Testing Z.AI generation...');

const req = https.request(options, (res) => {
  console.log('Status: ' + res.statusCode);
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('Response:', data);
    try {
      const parsed = JSON.parse(data);
      console.log('Content:', parsed.choices?.[0]?.message?.content);
    } catch(e) {
      console.log('Parse error');
    }
  });
});

req.on('error', (e) => console.error('Error:', e.message));
req.setTimeout(20000, () => { console.log('Timeout'); req.destroy(); });
req.write(body);
req.end();
require('dotenv').config({ path: '.env.local' });
const https = require('https');

const Z_AI_KEY = process.env.Z_AI_API_KEY;

const systemPrompt = 'You are a helpful assistant. Return ONLY the word "TEST OK" no other text.';
const userPrompt = 'Say "TEST OK" if you can understand.';

const body = JSON.stringify({
  model: 'glm-4.7-flash',
  messages: [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt }
  ],
  temperature: 0.7,
  max_tokens: 100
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

console.log('Testing Z.AI API connection...');
console.log('Key: ' + Z_AI_KEY.substring(0, 20) + '...');

const req = https.request(options, (res) => {
  console.log('Status: ' + res.statusCode);
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('Raw response: ' + data);
  });
});

req.on('error', (e) => {
  console.error('Request error: ' + e.message);
});

req.setTimeout(15000, () => {
  console.log('Request timeout');
  req.destroy();
});

req.write(body);
req.end();
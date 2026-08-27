#!/usr/bin/env node
'use strict';

/**
 * test-llm.cjs - Test which LLM API works for translation
 */

require('dotenv').config({ path: '.env.local' });

// Test Z.ai
async function testZai() {
  console.log('Testing Z.ai glm-4-flash...');
  const start = Date.now();
  
  try {
    const response = await fetch('https://api.z.ai/api/paas/v4/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer be41e5d860074ec68b9c689099e69917.92MndZYHzaN6pfJN'
      },
      body: JSON.stringify({
        model: 'glm-4-flash',
        messages: [{ role: 'user', content: 'Translate "Hello, how are you?" to Spanish' }],
        max_tokens: 100
      })
    });
    
    const data = await response.json();
    const elapsed = Date.now() - start;
    console.log(`Z.ai response (${elapsed}ms):`, JSON.stringify(data).substring(0, 200));
  } catch (e) {
    console.log(`Z.ai error: ${e.message}`);
  }
}

// Test MiniMax with different model
async function testMiniMax() {
  console.log('\nTesting MiniMax...');
  const start = Date.now();
  
  try {
    const response = await fetch('https://api.minimax.chat/v1/text/chatcompletion_pro', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'abab6.5s-chat',
        messages: [{ role: 'user', content: 'Translate "Hello, how are you?" to Spanish' }],
        max_tokens: 100
      })
    });
    
    const data = await response.json();
    const elapsed = Date.now() - start;
    console.log(`MiniMax response (${elapsed}ms):`, JSON.stringify(data).substring(0, 200));
  } catch (e) {
    console.log(`MiniMax error: ${e.message}`);
  }
}

async function main() {
  await testZai();
  await testMiniMax();
}

main();
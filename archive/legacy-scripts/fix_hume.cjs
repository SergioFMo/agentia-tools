#!/usr/bin/env node
const { createClient } = require('@supabase/supabase-js');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const apiKey = process.env.OPENROUTER_API_KEY;

const tool = {
  id: "78e1e051-e5d9-41b1-8966-106bd466e6c2",
  name: "Hume AI",
  description: "Hume AI is an innovative AI tool focused on emotional intelligence and empathic AI. It provides APIs that understand and respond to human emotions, making applications more engaging and emotionally aware.",
  features: [
    "Empathic Voice Interface (EVI): Voice API that understands and responds to human emotions.",
    "Expression Measurement API: Captures emotional expressions from audio, video, or images.",
    "Custom Model API: Allows creation of tailored models for accurate predictions.",
    "Research-Driven Innovation: Based on extensive research to align AI with human well-being.",
    "Enhanced User Engagement: Makes applications more engaging by reacting to user emotions.",
    "Innovative Technology: Utilizes cutting-edge AI research.",
    "Flexibility and Customization: Offers customizable API solutions.",
    "Strong Research Foundation: Built on over a decade of research.",
    "Complex Integration: May need significant effort for businesses without AI infrastructure.",
    "Steep Learning Curve: Advanced functionalities can be challenging for beginners."
  ]
};

async function translate() {
  const prompt = `Translate the following AI tool to Spanish. Create:
- description_es: 2-3 sentence Spanish description with proper accents (áéíóúüñ)
- features_es: array of Spanish feature strings (same count as original)

Return ONLY a JSON object with id, description_es, and features_es.
Tool: ${JSON.stringify(tool, null, 2)}`;

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'google/gemini-2.0-flash-thinking-exp-01-21',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 2000,
      temperature: 0.7
    })
  });

  const result = await response.json();
  const text = result.choices[0].message.content;
  
  let jsonStr = text;
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    jsonStr = jsonMatch[0];
  }
  
  const t = JSON.parse(jsonStr);
  
  const { error } = await supabase
    .from('tools')
    .update({
      description_es: t.description_es,
      features_es: t.features_es,
      updated_at: new Date().toISOString()
    })
    .eq('id', tool.id);

  if (error) {
    console.error('Failed to update:', error);
  } else {
    console.log('Updated Hume AI with Spanish translations');
    console.log('description_es:', t.description_es);
    console.log('features_es:', JSON.stringify(t.features_es, null, 2));
  }
}

translate().catch(console.error);

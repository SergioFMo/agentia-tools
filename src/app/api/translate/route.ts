import { NextRequest, NextResponse } from 'next/server';
import * as fs from 'fs';
import * as path from 'path';

// Reuse the key-loading logic from recommend/route.ts
function getOpenRouterKey(): string | null {
  try {
    const homeDir = process.env.HOME || path.join(process.env.HOMEDRIVE || 'C:', '\\Users\\', process.env.USERNAME || '');
    const envPath = path.join(homeDir, '.hermes', '.env');
    const envContent = fs.readFileSync(envPath, 'utf8');
    for (const line of envContent.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx < 0) continue;
      const key = trimmed.substring(0, eqIdx).trim();
      const val = trimmed.substring(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '');
      if (key === 'OPENROUTER_API_KEY') return val;
    }
  } catch (e) {}
  return process.env.OPENROUTER_API_KEY || null;
}

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json();
    if (!text?.trim()) {
      return NextResponse.json({ error: 'text required' }, { status: 400 });
    }

    const key = getOpenRouterKey();
    if (!key) {
      return NextResponse.json({ error: 'OpenRouter key not found' }, { status: 500 });
    }

    const prompt = `Translate to Spanish. Keep it concise (max 120 chars). Return ONLY the translation, no quotes or explanation.\n\n"${text}"`;
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`,
        'HTTP-Referer': 'https://agentia.tools',
        'X-Title': 'Agentia Tools Translation'
      },
      body: JSON.stringify({
        model: 'openai/gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 80,
        temperature: 0.3
      })
    });

    if (!res.ok) {
      return NextResponse.json({ error: `OpenRouter ${res.status}` }, { status: 502 });
    }

    const data = await res.json();
    let translation = data.choices?.[0]?.message?.content?.trim() || '';
    translation = translation.replace(/^["']|["']$/g, '').trim();
    if (translation.length > 120) translation = translation.substring(0, 119);

    return NextResponse.json({ translation });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

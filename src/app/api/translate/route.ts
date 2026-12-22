import { NextRequest, NextResponse } from 'next/server';
import * as fs from 'fs';
import * as path from 'path';

function getOpenRouterKey() {
  const p = path.join(process.env.HOME || '', '.hermes', '.env');
  try {
    const content = fs.readFileSync(p, 'utf8');
    for (const line of content.split('\n')) {
      if (line.startsWith('OPENROUTER_API_KEY=')) {
        return line.split('=')[1].replace(/"/g, '').trim();
      }
    }
  } catch {}
  return process.env.OPENROUTER_API_KEY || '';
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  // Support single text or array of texts
  const texts = Array.isArray(body.texts) ? body.texts
    : body.text ? [body.text]
    : [];

  if (texts.length === 0) {
    return NextResponse.json({ error: 'Provide text or texts[]' }, { status: 400 });
  }

  const key = getOpenRouterKey();
  if (!key) return NextResponse.json({ error: 'No API key' }, { status: 500 });

  const SYSTEM = 'You are a professional translator. Translate ONLY the provided text(s) to Spanish. Return each translation on its own line, nothing else. Be concise and natural.';

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL ?? 'https://tools.agentia.click',
        'X-Title': 'agentia-tools-translate',
      },
      body: JSON.stringify({
        model: 'openai/gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM },
          { role: 'user', content: texts.join('\n') }
        ],
        max_tokens: 512,
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return NextResponse.json({ error: `OpenRouter ${response.status}: ${err}` }, { status: 502 });
    }

    const json = await response.json();
    const content = json.choices?.[0]?.message?.content || '';
    const lines = content.trim().split('\n').map((l: string) => l.trim()).filter(Boolean);

    // Return single or array depending on request
    if (Array.isArray(body.texts)) {
      return NextResponse.json({ translations: lines });
    } else {
      return NextResponse.json({ translation: lines[0] || null });
    }
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

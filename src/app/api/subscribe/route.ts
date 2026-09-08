import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Rate limit simple en memoria: 5 suscripciones por IP y 10 min.
// Protege el endpoint sin depender de la BD (suficiente para el tráfico actual;
// si crece, mover a Upstash o similar).
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (prev.length >= MAX_PER_WINDOW) {
    hits.set(ip, prev);
    return true;
  }
  prev.push(now);
  hits.set(ip, prev);
  // limpieza oportunista del mapa
  if (hits.size > 1000) {
    for (const [k, v] of hits) {
      if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
    }
  }
  return false;
}

export async function POST(req: NextRequest) {
  let body: { email?: string; locale?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  const email = (body.email || '').trim().toLowerCase();
  const locale = body.locale === 'en' ? 'en' : 'es';

  if (!EMAIL_RE.test(email) || email.length > 254) {
    return NextResponse.json({ error: 'invalid_email' }, { status: 400 });
  }

  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (rateLimited(ip)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('subscribers')
    .upsert({ email, locale }, { onConflict: 'email', ignoreDuplicates: true })
    .select('email')
    .maybeSingle();

  if (error) {
    console.error('[subscribe]', error.code, error.message);
    // Tabla no existe todavía (migración 008 pendiente de aplicar en el dashboard)
    const missingTable =
      error.code === '42P01' ||
      error.code === 'PGRST205' ||
      /does not exist|could not be found/i.test(error.message || '');
    if (missingTable) {
      return NextResponse.json({ error: 'not_setup' }, { status: 503 });
    }
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }

  // upsert con ignoreDuplicates: data null si ya existía (no cambia locale)
  return NextResponse.json({
    ok: true,
    already: !data,
  });
}

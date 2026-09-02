import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';

const VOTED_COOKIE = 'agentia_voted';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

function setVotedCookie(response: NextResponse, value: string) {
  response.cookies.set(VOTED_COOKIE, value, {
    httpOnly: true,
    maxAge: COOKIE_MAX_AGE,
    path: '/',
    sameSite: 'lax',
  });
}

export async function POST(req: NextRequest) {
  const { slug } = await req.json();
  if (!slug) {
    return NextResponse.json({ error: 'Missing slug' }, { status: 400 });
  }

  const cookieStore = await cookies();
  const voted = cookieStore.get(VOTED_COOKIE);
  const previous = voted?.value || '';
  const hasVoted = previous.split(',').includes(slug);

  if (hasVoted) {
    return NextResponse.json({ error: 'Already voted for this tool' }, { status: 409 });
  }

  const supabase = getSupabase();
  let newCount: number | null = null;

  // Try atomic RPC first
  const { data: rpcResult, error: rpcError } = await supabase.rpc('increment_upvotes', { tool_slug: slug });

  if (!rpcError && typeof rpcResult === 'number') {
    newCount = rpcResult;
  } else {
    // Fallback: read → increment → write
    const { data: current } = await supabase
      .from('tools')
      .select('upvotes')
      .eq('slug', slug)
      .single();

    const currentCount = (current?.upvotes ?? 0);
    const { error: updateError } = await supabase
      .from('tools')
      .update({ upvotes: currentCount + 1 } as never)
      .eq('slug', slug);

    if (updateError) {
      console.error('Vote update error:', updateError);
      return NextResponse.json({ error: 'Could not record vote' }, { status: 500 });
    }
    newCount = currentCount + 1;
  }

  const newValue = previous ? `${previous},${slug}` : slug;
  const response = NextResponse.json({ success: true, upvotes: newCount });
  setVotedCookie(response, newValue);
  return response;
}

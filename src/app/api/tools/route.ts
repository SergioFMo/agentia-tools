import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return Response.json({ error: 'Missing env vars' }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Explicit columns: avoid embedding/embedding_4096 vectors (~23KB/row → 33MB total)
    const TOOL_COLUMNS = 'id,name,slug,tagline,tagline_es,description,description_es,category,subcategory,pricing_type,price_monthly,price_yearly,logo_url,website_url,avg_rating,review_count,is_featured,is_popular,upvotes,support_spanish';

    // Paginate until the catalogue is exhausted. This endpoint used to fetch
    // two hard-coded ranges (0-999 and 1000-1999), so it silently truncated the
    // catalogue at 2,000 rows — the same cap the listing page had before it
    // was fixed. The loop below keeps going until a batch comes back short.
    const BATCH = 1000;
    const MAX_BATCHES = 10; // safety valve: up to 10,000 tools
    const tools: Record<string, unknown>[] = [];

    for (let i = 0; i < MAX_BATCHES; i++) {
      const { data: batch, error } = await supabase
        .from('tools')
        .select(TOOL_COLUMNS)
        .order('is_featured', { ascending: false })
        .order('avg_rating', { ascending: false })
        // `id` is the primary key and therefore unique: adding it as the final
        // sort key makes the ordering *total*, so a row cannot change position
        // between two pages. Without it, rows sharing the same rating were
        // returned twice and others were skipped entirely.
        .order('id', { ascending: true })
        .range(i * BATCH, (i + 1) * BATCH - 1);

      if (error) throw error;
      if (!batch || batch.length === 0) break;

      tools.push(...batch);
      if (batch.length < BATCH) break; // partial batch: end of catalogue
    }

    return Response.json(tools);
  } catch (err) {
    console.error('API /api/tools error:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

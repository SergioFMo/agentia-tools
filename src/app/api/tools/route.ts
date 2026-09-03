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

    const { data: tools1, error: e1 } = await supabase
      .from('tools')
      .select(TOOL_COLUMNS)
      .order('is_featured', { ascending: false })
      .order('avg_rating', { ascending: false })
      .range(0, 999);

    if (e1) throw e1;

    const { data: tools2, error: e2 } = await supabase
      .from('tools')
      .select(TOOL_COLUMNS)
      .order('is_featured', { ascending: false })
      .order('avg_rating', { ascending: false })
      .range(1000, 1999);

    if (e2) throw e2;

    const tools = [...(tools1 || []), ...(tools2 || [])];

    return Response.json(tools);
  } catch (err) {
    console.error('API /api/tools error:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

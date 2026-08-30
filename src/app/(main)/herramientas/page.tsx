import { createClient } from '@supabase/supabase-js';
import { ToolsClient } from './tools-client';

export const dynamic = 'force-dynamic';

const TOOL_COLUMNS = 'id,slug,name,tagline,tagline_es,logo_url,pricing_type,avg_rating,review_count';

async function getTools() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { data: batch1 } = await supabase
    .from('tools')
    .select(TOOL_COLUMNS)
    .order('is_featured', { ascending: false })
    .order('avg_rating', { ascending: false })
    .range(0, 999);

  let tools: any[] = batch1 || [];

  if (tools.length >= 1000) {
    const { data: batch2 } = await supabase
      .from('tools')
      .select(TOOL_COLUMNS)
      .order('is_featured', { ascending: false })
      .order('avg_rating', { ascending: false })
      .range(1000, 1999);
    if (batch2) tools = [...tools, ...batch2];
  }

  return tools;
}

export default async function HerramientasPage() {
  const tools = await getTools();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Herramientas ({tools.length})</h1>
        <ToolsClient initialTools={tools} />
      </div>
    </div>
  );
}

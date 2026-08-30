import { createClient } from '@supabase/supabase-js';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function HerramientasPage() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { data: batch1 } = await supabase
    .from('tools')
    .select('*')
    .order('is_featured', { ascending: false })
    .order('avg_rating', { ascending: false })
    .range(0, 999);

  let tools = batch1 || [];

  if (tools.length >= 1000) {
    const { data: batch2 } = await supabase
      .from('tools')
      .select('*')
      .order('is_featured', { ascending: false })
      .order('avg_rating', { ascending: false })
      .range(1000, 1999);
    if (batch2) tools = [...tools, ...batch2];
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Herramientas ({tools.length})</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tools.map((tool: any) => (
            <Link
              key={tool.id}
              href={`/herramienta/${tool.slug}`}
              className="border rounded-lg p-4 hover:shadow-md transition flex items-center gap-3"
            >
              {tool.logo_url ? (
                <img
                  src={tool.logo_url}
                  alt={tool.name}
                  className="w-10 h-10 object-contain flex-shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded bg-muted flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {tool.name?.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <div className="font-semibold">{tool.name}</div>
                <div className="text-sm text-muted-foreground">
                  {tool.tagline_es || tool.tagline}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

import { createClient } from '@supabase/supabase-js';
import Link from 'next/link';
import { cookies } from 'next/headers';
import FilterBar from './filter-bar';

export const dynamic = 'force-dynamic';

const TOOL_COLUMNS = 'id,slug,name,tagline,tagline_es,logo_url,pricing_type,avg_rating,review_count,is_featured,category';

async function getLocale(): Promise<'es' | 'en'> {
  try {
    const cookieStore = await cookies();
    const saved = cookieStore.get('agentia-lang')?.value;
    if (saved === 'en' || saved === 'es') return saved;
  } catch {
    // ignore
  }
  return 'es';
}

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

function sortTools(tools: any[], sortBy: string) {
  if (sortBy === 'rating') {
    return [...tools].sort((a, b) => (b.avg_rating ?? 0) - (a.avg_rating ?? 0));
  }
  if (sortBy === 'name') {
    return [...tools].sort((a, b) => a.name.localeCompare(b.name));
  }
  return [...tools].sort((a, b) => {
    if (a.is_featured && !b.is_featured) return -1;
    if (!a.is_featured && b.is_featured) return 1;
    return (b.avg_rating ?? 0) - (a.avg_rating ?? 0);
  });
}

export default async function HerramientasPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; pricing?: string; category?: string; sort?: string }>;
}) {
  const tools = await getTools();
  const locale = await getLocale();
  const isEs = locale === 'es';
  const params = await searchParams;
  const { q = '', pricing = '', category = '', sort = 'featured' } = params;

  // Copy UI según idioma
  const copy = {
    title: isEs ? 'Herramientas' : 'Tools',
    noResults: isEs ? 'No se encontraron herramientas.' : 'No tools found.',
  };

  // Etiquetas de pricing según idioma
  const pricingLabel = (p: string) => {
    const map: Record<string, [string, string]> = {
      free: ['Gratis', 'Free'],
      freemium: ['Freemium', 'Freemium'],
      paid: ['De pago', 'Paid'],
      contact: ['Consultar', 'Contact'],
      'open-source': ['Código abierto', 'Open Source'],
    };
    const pair = map[p];
    return pair ? (isEs ? pair[0] : pair[1]) : p;
  };

  // Filter server-side
  let filtered = tools;

  if (q.trim()) {
    const lower = q.toLowerCase();
    filtered = filtered.filter(
      (t) =>
        t.name.toLowerCase().includes(lower) ||
        (t.tagline_es || t.tagline).toLowerCase().includes(lower) ||
        (t.tagline || '').toLowerCase().includes(lower)
    );
  }

  if (pricing) {
    filtered = filtered.filter((t) => t.pricing_type === pricing);
  }

  if (category) {
    filtered = filtered.filter((t) => t.category === category);
  }

  filtered = sortTools(filtered, sort);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-4">
          {copy.title} ({filtered.length})
        </h1>

        <FilterBar q={q} pricing={pricing} category={category} sort={sort} locale={locale} />

        {filtered.length === 0 ? (
          <p className="text-muted-foreground">{copy.noResults}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((tool) => (
              <Link
                key={tool.id}
                href={`/herramienta/${tool.slug}`}
                className="border rounded-lg p-4 hover:shadow-md hover:border-accent/50 transition flex items-center gap-3"
              >
                {tool.logo_url ? (
                  <img
                    src={tool.logo_url}
                    alt={tool.name}
                    className="w-10 h-10 object-contain flex-shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 bg-muted rounded flex items-center justify-center text-xs">
                    {tool.name.substring(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm truncate">{tool.name}</span>
                    {tool.is_featured && (
                      <span className="text-xs bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded">
                        ★
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {isEs ? (tool.tagline_es || tool.tagline) : (tool.tagline || tool.tagline_es)}
                  </p>
                  <p className="text-xs text-muted-foreground">{pricingLabel(tool.pricing_type)}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

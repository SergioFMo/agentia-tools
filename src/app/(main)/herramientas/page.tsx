import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import FilterBar from './filter-bar';
import ToolList from './tool-list';

export const dynamic = 'force-dynamic';

const TOOL_COLUMNS = 'id,slug,name,tagline,tagline_es,logo_url,pricing_type,upvotes,is_featured,category';

/** Row shape returned by the `TOOL_COLUMNS` projection above. */
interface ListingTool {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  tagline_es: string | null;
  logo_url: string | null;
  pricing_type: string;
  upvotes: number | null;
  is_featured: boolean | null;
  category: string | null;
}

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

  let tools: ListingTool[] = [];
  const BATCH = 1000;
  const MAX_BATCHES = 10; // seguridad: hasta 10.000 tools

  for (let i = 0; i < MAX_BATCHES; i++) {
    const { data: batch } = await supabase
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
    if (!batch || batch.length === 0) break;
    tools = [...tools, ...batch];
    if (batch.length < BATCH) break; // lote parcial: fin del catálogo
  }

  return tools;
}

function sortTools(tools: ListingTool[], sortBy: string) {
  if (sortBy === 'rating') {
    return [...tools].sort((a, b) => (b.upvotes ?? 0) - (a.upvotes ?? 0));
  }
  if (sortBy === 'name') {
    return [...tools].sort((a, b) => a.name.localeCompare(b.name));
  }
  return [...tools].sort((a, b) => {
    if (a.is_featured && !b.is_featured) return -1;
    if (!a.is_featured && b.is_featured) return 1;
    return (b.upvotes ?? 0) - (a.upvotes ?? 0);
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

  // Filter server-side
  let filtered = tools;

  if (q.trim()) {
    const lower = q.toLowerCase();
    filtered = filtered.filter(
      (t) =>
        t.name.toLowerCase().includes(lower) ||
        (t.tagline_es || t.tagline || '').toLowerCase().includes(lower) ||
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
          <ToolList tools={filtered} isEs={isEs} />
        )}
      </div>
    </div>
  );
}

import { MetadataRoute } from 'next';
import { createClient } from '@supabase/supabase-js';

// Sitemap 100% estático: se genera en build y lo sirve el CDN de Vercel.
// Cero consultas a Supabase en runtime y cero ventanas de regeneración ISR:
// ningún crawler (GSC incluido) puede recibir un timeout por cold-start.
// Se refresca en cada deploy (el sync diario de herramientas lo actualiza).
// Nota: con force-static no usar `revalidate` (reintroduciría ISR).
export const dynamic = 'force-static';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// buildDate fija por build: evita que cada generación escriba un lastmod
// distinto para las páginas estáticas (ruido innecesario para Google).
const BUILD_DATE = new Date();

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://tools.agentia.click';

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: BUILD_DATE, changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/herramientas`, lastModified: BUILD_DATE, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/recomendador`, lastModified: BUILD_DATE, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/comparativas`, lastModified: BUILD_DATE, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/precios`, lastModified: BUILD_DATE, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/privacidad`, lastModified: BUILD_DATE, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/terminos`, lastModified: BUILD_DATE, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/cookies`, lastModified: BUILD_DATE, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/sobre-nosotros`, lastModified: BUILD_DATE, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/afiliados`, lastModified: BUILD_DATE, changeFrequency: 'yearly', priority: 0.3 },
  ];

  // Dynamic tool pages
  // PostgREST caps queries at 1000 rows by default (Supabase max-rows):
  // .limit(5000) silently returns only 1000. Paginate to cover the full catalog.
  // Try/catch: si Supabase falla en build, el deploy NO se rompe — se publica
  // el sitemap con las páginas estáticas y los detalles se recuperan al día
  // siguiente con el sync diario.
  const allTools: { slug: string; updated_at: string | null }[] = [];
  try {
    const PAGE = 1000;
    for (let from = 0; ; from += PAGE) {
      const { data: page } = await supabase
        .from('tools')
        .select('slug, updated_at')
        .order('id', { ascending: true })
        .range(from, from + PAGE - 1);
      if (!page || page.length === 0) break;
      allTools.push(...page);
      if (page.length < PAGE) break;
    }
  } catch (err) {
    console.error('[sitemap] Supabase falló en build, sitemap solo estáticas:', err);
  }

  const toolPages: MetadataRoute.Sitemap = allTools.map((tool) => ({
    url: `${baseUrl}/herramienta/${tool.slug}`,
    lastModified: new Date(tool.updated_at || Date.now()),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  return [...staticPages, ...toolPages];
}

import { MetadataRoute } from 'next';
import { createClient } from '@supabase/supabase-js';

// Cache ISR 1h: el sitemap se regenera como máximo una vez por hora.
// Evita que un cold-start de Supabase provoque timeouts ante crawlers (GSC).
export const revalidate = 3600;

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://tools.agentia.click';

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/herramientas`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/recomendador`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/comparativas`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/precios`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/privacidad`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/terminos`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/cookies`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/sobre-nosotros`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/afiliados`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
  ];

  // Dynamic tool pages
  // PostgREST caps queries at 1000 rows by default (Supabase max-rows):
  // .limit(5000) silently returns only 1000. Paginate to cover the full catalog.
  const PAGE = 1000;
  const allTools: { slug: string; updated_at: string | null }[] = [];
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

  const toolPages: MetadataRoute.Sitemap = allTools.map((tool) => ({
    url: `${baseUrl}/herramienta/${tool.slug}`,
    lastModified: new Date(tool.updated_at || Date.now()),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  return [...staticPages, ...toolPages];
}

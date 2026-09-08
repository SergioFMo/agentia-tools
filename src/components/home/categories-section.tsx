import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { CATEGORIES } from "@/lib/categories";
import { createClient } from "@supabase/supabase-js";

/**
 * Server Component que carga categorías + counts reales desde Supabase
 * Cache: ISR cada 5 minutos (los counts cambian cuando se añaden tools)
 */
export const revalidate = 300;

async function getCategoryCounts(): Promise<Record<string, number>> {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const { data, error } = await supabase
      .from('tools')
      .select('category', { count: 'exact', head: true });

    // Para counts por categoría necesitamos query agregada.
    // RPC si existe, sino fallback con sample
    if (error) return {};

    // Traemos todos los category (1338 rows × 1 col = pequeño)
    const { data: rows, error: err2 } = await supabase
      .from('tools')
      .select('category');
    if (err2) return {};

    const counts: Record<string, number> = {};
    for (const r of rows ?? []) {
      counts[r.category] = (counts[r.category] ?? 0) + 1;
    }
    return counts;
  } catch {
    return {};
  }
}

interface CategoriesSectionProps {
  /** Traducciones inyectadas desde el cliente padre */
  t: {
    title: string;
    tools: string;
  };
  /** Idioma para los nombres de categoría (default: es) */
  locale?: 'es' | 'en';
}

export async function CategoriesSection({ t, locale = 'es' }: CategoriesSectionProps) {
  const counts = await getCategoryCounts();

  // Ordenar categorías por count descendente, "other" al final
  const ordered = [...CATEGORIES]
    .filter(c => c.slug !== 'other')
    .sort((a, b) => (counts[b.slug] ?? 0) - (counts[a.slug] ?? 0))
    .slice(0, 8);

  // Si hay menos de 8 con count > 0, añadir las primeras del array
  if (ordered.length < 8) {
    for (const c of CATEGORIES) {
      if (c.slug === 'other') continue;
      if (ordered.find(o => o.slug === c.slug)) continue;
      ordered.push(c);
      if (ordered.length >= 8) break;
    }
  }

  return (
    <section className="py-10 md:py-12 bg-muted/50">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl font-bold text-center mb-6">{t.title}</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {ordered.map((cat) => {
            const n = counts[cat.slug] ?? 0;
            return (
              <Link key={cat.slug} href={`/herramientas?category=${cat.slug}`}>
                <Card className="group cursor-pointer hover:border-accent transition-colors">
                  <CardContent className="p-5 text-center">
                    {cat.icon.endsWith('.svg') ? (
                      <img
                        src={cat.icon}
                        alt={locale === 'en' ? cat.en : cat.es}
                        loading="lazy"
                        decoding="async"
                        className="w-12 h-12 mx-auto mb-2 object-contain"
                        style={{ filter: 'drop-shadow(0 2px 8px rgba(99,102,241,0.3))' }}
                      />
                    ) : (
                      <div className="text-4xl mb-2">{cat.icon}</div>
                    )}
                    <h3 className="font-semibold group-hover:text-accent transition-colors">
                      {locale === 'en' ? cat.en : cat.es}
                    </h3>
                    <p className="text-sm text-muted-foreground">{n} {t.tools}</p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

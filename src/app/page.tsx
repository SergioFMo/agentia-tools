import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Search, Zap, TrendingUp, ArrowRight, ThumbsUp } from 'lucide-react';
import { CategoriesSection } from '@/components/home/categories-section';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

async function getLocale(): Promise<'es' | 'en'> {
  try {
    const cookieStore = await cookies();
    const saved = cookieStore.get('agentia-lang')?.value;
    if (saved === 'en' || saved === 'es') return saved;
  } catch { /* ignore */ }
  return 'es';
}

const PRICING_LABELS: Record<string, { es: string; en: string }> = {
  free: { es: 'Gratis', en: 'Free' },
  freemium: { es: 'Freemium', en: 'Freemium' },
  paid: { es: 'De pago', en: 'Paid' },
  contact: { es: 'Consultar', en: 'Contact' },
  'open-source': { es: 'Open source', en: 'Open source' },
};

async function getFeaturedTools() {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const { data } = await supabase
      .from('tools')
      .select('name, slug, tagline, tagline_es, logo_url, pricing_type, upvotes')
      .order('upvotes', { ascending: false })
      .order('is_featured', { ascending: false })
      .limit(4);
    return data ?? [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const tools = await getFeaturedTools();
  const locale = await getLocale();

  const pricingLabel = (type: string) => {
    const labels = PRICING_LABELS[type] ?? { es: 'Gratis', en: 'Free' };
    return locale === 'es' ? labels.es : labels.en;
  };

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative py-12 md:py-20 overflow-hidden">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            {locale === 'es'
              ? 'Encuentra la herramienta de IA perfecta para tu negocio'
              : 'Find the perfect AI tool for your business'}
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            {locale === 'es'
              ? 'Nuestro recomendador inteligente analiza miles de herramientas para sugerirte las más adecuadas según tus necesidades específicas.'
              : 'Our intelligent recommender analyzes thousands of tools to suggest the most suitable ones based on your specific needs.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/herramientas">
              <Button size="lg" className="gap-2">
                <Sparkles className="h-5 w-5" />
                {locale === 'es' ? 'Explorar Directorio' : 'Explore Directory'}
              </Button>
            </Link>
            <Link href="/recomendador">
              <Button variant="outline" size="lg" className="gap-2">
                <Zap className="h-5 w-5" />
                {locale === 'es' ? 'Probar el Recomendador' : 'Try the Recommender'}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <CategoriesSection
        locale={locale}
        t={{
          title: locale === 'es' ? 'Explora por categoría' : 'Explore by category',
          tools: locale === 'es' ? 'herramientas' : 'tools',
        }}
      />

      {/* Featured Tools Section */}
      <section className="py-10 md:py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold">
                {locale === 'es' ? 'Herramientas Destacadas' : 'Featured Tools'}
              </h2>
              <p className="text-muted-foreground">
                {locale === 'es'
                  ? 'Las más valoradas por nuestra comunidad'
                  : 'Most valued by our community'}
              </p>
            </div>
            <Link
              href="/herramientas"
              className="inline-flex items-center justify-center rounded-lg text-sm font-medium hover:bg-muted h-8 gap-1.5 px-2.5"
            >
              {locale === 'es' ? 'Ver todas' : 'View all'}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {tools.map((tool) => (
              <Link key={tool.slug} href={`/herramienta/${tool.slug}`}>
                <Card className="group cursor-pointer hover:shadow-lg transition-all h-full">
                  <CardContent className="p-5 flex flex-col h-full">
                    <div className="flex items-start justify-between mb-3">
                      {tool.logo_url ? (
                        <div className="h-12 w-12 rounded-lg bg-white/5 flex items-center justify-center overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={tool.logo_url}
                            alt={tool.name}
                            loading="lazy"
                            decoding="async"
                            className="h-9 w-9 object-contain"
                          />
                        </div>
                      ) : (
                        <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-2xl font-bold">
                          {tool.name[0]}
                        </div>
                      )}
                      <Badge variant="secondary">{pricingLabel(tool.pricing_type)}</Badge>
                    </div>
                    <h3 className="font-semibold mb-1 group-hover:text-accent transition-colors">
                      {tool.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2 flex-grow">
                      {locale === 'es' ? (tool.tagline_es || tool.tagline) : tool.tagline}
                    </p>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-auto pt-2 border-t border-border">
                      <ThumbsUp className="h-3.5 w-3.5" />
                      <span className="font-medium">{tool.upvotes}</span>
                      <span className="text-xs">
                        {locale === 'es' ? 'votos' : 'votes'}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-12 md:py-16 bg-dark text-white">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold text-center mb-12">
            {locale === 'es' ? 'Cómo funciona' : 'How It Works'}
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="h-16 w-16 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-4">
                <Search className="h-8 w-8 text-accent" />
              </div>
              <h3 className="font-semibold text-lg mb-2">
                {locale === 'es' ? '1. Describe tu necesidad' : '1. Describe your need'}
              </h3>
              <p className="text-gray-400">
                {locale === 'es'
                  ? 'Usa el Wizard guiado o habla en lenguaje natural sobre qué necesitas resolver.'
                  : 'Use the guided Wizard or speak in natural language about what you need to solve.'}
              </p>
            </div>
            <div className="text-center">
              <div className="h-16 w-16 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-4">
                <Zap className="h-8 w-8 text-accent" />
              </div>
              <h3 className="font-semibold text-lg mb-2">
                {locale === 'es' ? '2. La IA analiza opciones' : '2. AI analyzes options'}
              </h3>
              <p className="text-gray-400">
                {locale === 'es'
                  ? 'Nuestro algoritmo evalúa cientos de herramientas considerando precios, features y opiniones.'
                  : 'Our algorithm evaluates hundreds of tools considering prices, features, and reviews.'}
              </p>
            </div>
            <div className="text-center">
              <div className="h-16 w-16 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-8 w-8 text-accent" />
              </div>
              <h3 className="font-semibold text-lg mb-2">
                {locale === 'es' ? '3. Recibe recomendaciones' : '3. Get recommendations'}
              </h3>
              <p className="text-gray-400">
                {locale === 'es'
                  ? 'Obtén un stack personalizado con comparativas, costes y enlaces de afiliado.'
                  : 'Get a personalized stack with comparisons, costs, and affiliate links.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-10 md:py-12">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            {locale === 'es' ? '¿Listo para encontrar tu herramienta ideal?' : 'Ready to find your ideal tool?'}
          </h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            {locale === 'es'
              ? 'Únete a miles de profesionales que ya usan nuestro recomendador para ahorrar tiempo y dinero.'
              : 'Join thousands of professionals who already use our recommender to save time and money.'}
          </p>
          <Link href="/recomendador">
            <Button size="lg" className="gap-2">
              <Zap className="h-5 w-5" />
              {locale === 'es' ? 'Comenzar ahora — Es gratis' : 'Start now — It\'s free'}
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}

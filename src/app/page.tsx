'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Search, Zap, TrendingUp, ArrowRight, ThumbsUp } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { CategoriesSection } from '@/components/home/categories-section';

interface FeaturedTool {
  name: string;
  slug: string;
  tagline: string;
  tagline_es: string;
  logo_url: string | null;
  pricing_type: string;
  upvotes: number;
}

const PRICING_LABELS: Record<string, { es: string; en: string }> = {
  free: { es: 'Gratis', en: 'Free' },
  freemium: { es: 'Freemium', en: 'Freemium' },
  paid: { es: 'De pago', en: 'Paid' },
  contact: { es: 'Consultar', en: 'Contact' },
  'open-source': { es: 'Open source', en: 'Open source' },
};

export default function HomePage() {
  const { t, locale } = useLanguage();
  const [featuredTools, setFeaturedTools] = useState<FeaturedTool[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFeatured() {
      try {
        const res = await fetch('/api/featured-tools');
        if (res.ok) {
          const data = await res.json();
          setFeaturedTools(data);
        }
      } catch {
        // silently ignore — featuredTools stays empty
      } finally {
        setLoading(false);
      }
    }
    fetchFeatured();
  }, []);

  const pricingLabel = (type: string) =>
    PRICING_LABELS[type]?.[locale] ?? (locale === 'es' ? 'Gratis' : 'Free');

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            {t.home.heroTitle}
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            {t.home.heroSubtitle}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/herramientas">
              <Button size="lg" className="gap-2">
                <Sparkles className="h-5 w-5" />
                {t.home.exploreDirectory}
              </Button>
            </Link>
            <Link href="/recomendador">
              <Button variant="outline" size="lg" className="gap-2">
                <Zap className="h-5 w-5" />
                {t.cta.tryRecommender}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <CategoriesSection
        t={{
          title: t.home.exploreByCategory,
          tools: t.home.tools,
        }}
      />

      {/* Featured Tools Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold">{t.home.featuredTools}</h2>
              <p className="text-muted-foreground">{t.home.mostValued}</p>
            </div>
            <Link href="/herramientas" className="inline-flex items-center justify-center rounded-lg text-sm font-medium hover:bg-muted h-8 gap-1.5 px-2.5">
                {t.home.verTodas} <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[0,1,2,3].map(i => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-5">
                    <div className="h-12 w-12 rounded-lg bg-muted mb-3" />
                    <div className="h-5 bg-muted rounded mb-2 w-3/4" />
                    <div className="h-4 bg-muted rounded w-full mb-1" />
                    <div className="h-4 bg-muted rounded w-2/3" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : featuredTools.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredTools.map((tool) => (
                <Link key={tool.slug} href={`/herramienta/${tool.slug}`}>
                  <Card className="group cursor-pointer hover:shadow-lg transition-all h-full">
                    <CardContent className="p-5 flex flex-col h-full">
                      <div className="flex items-start justify-between mb-3">
                        {tool.logo_url ? (
                          <div className="h-12 w-12 rounded-lg bg-white/5 flex items-center justify-center overflow-hidden">
                            <img
                              src={tool.logo_url}
                              alt={tool.name}
                              className="h-9 w-9 object-contain"
                              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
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
                        {locale === 'es' ? tool.tagline_es : tool.tagline}
                      </p>
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-auto pt-2 border-t border-border">
                        <ThumbsUp className="h-3.5 w-3.5" />
                        <span className="font-medium">{tool.upvotes}</span>
                        <span className="text-xs">{locale === 'es' ? 'votos' : 'votes'}</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">{locale === 'es' ? 'Cargando herramientas…' : 'Loading tools…'}</p>
          )}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 bg-dark text-white">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold text-center mb-12">{t.home.howItWorks}</h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="h-16 w-16 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-4">
                <Search className="h-8 w-8 text-accent" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{t.home.describeNeed}</h3>
              <p className="text-gray-400">
                {t.home.describeNeedDesc}
              </p>
            </div>
            <div className="text-center">
              <div className="h-16 w-16 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-4">
                <Zap className="h-8 w-8 text-accent" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{t.home.aiAnalyzes}</h3>
              <p className="text-gray-400">
                {t.home.aiAnalyzesDesc}
              </p>
            </div>
            <div className="text-center">
              <div className="h-16 w-16 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-8 w-8 text-accent" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{t.home.getRecommendations}</h3>
              <p className="text-gray-400">
                {t.home.getRecommendationsDesc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">{t.home.readyToFind}</h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            {t.home.joinProfessionals}
          </p>
          <Link href="/recomendador">
            <Button size="lg" className="gap-2">
              <Zap className="h-5 w-5" />
              {t.home.startNow}
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}

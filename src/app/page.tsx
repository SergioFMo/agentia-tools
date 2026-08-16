'use client';

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Search, Zap, TrendingUp, ArrowRight, Star } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

const featuredTools = [
  {
    name: "ChatGPT",
    tagline_es: "El asistente de IA más popular del mundo",
    tagline_en: "The world's most popular AI assistant",
    category: "agents",
    pricing_es: "Freemium",
    pricing_en: "Freemium",
    rating: 4.8,
    reviews: 15420,
  },
  {
    name: "Midjourney",
    tagline_es: "Imágenes breathtaking desde descripciones de texto",
    tagline_en: "Breathtaking images from text descriptions",
    category: "design",
    pricing_es: "De pago",
    pricing_en: "Paid",
    rating: 4.7,
    reviews: 8932,
  },
  {
    name: "Claude",
    tagline_es: "IA avanzada con enfoque en seguridad y utilidad",
    tagline_en: "Advanced AI focused on safety and usefulness",
    category: "agents",
    pricing_es: "Freemium",
    pricing_en: "Freemium",
    rating: 4.9,
    reviews: 11234,
  },
  {
    name: "Jasper",
    tagline_es: "Creación de contenido marketing a escala",
    tagline_en: "Marketing content creation at scale",
    category: "marketing",
    pricing_es: "De pago",
    pricing_en: "Paid",
    rating: 4.6,
    reviews: 6789,
  },
];

export default function HomePage() {
  const { t, locale } = useLanguage();

  const categories = [
    { slug: "agents", icon: "🤖", count: 45 },
    { slug: "marketing", icon: "📈", count: 78 },
    { slug: "support", icon: "💬", count: 34 },
    { slug: "productivity", icon: "⚡", count: 92 },
    { slug: "analytics", icon: "📊", count: 56 },
    { slug: "code", icon: "💻", count: 41 },
    { slug: "content", icon: "✍️", count: 67 },
    { slug: "design", icon: "🎨", count: 38 },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="container mx-auto px-4 relative">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <Badge variant="outline" className="px-4 py-1.5 text-sm border-accent text-accent">
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
              {t.home.recommenderActive}
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground">
              {t.home.heroTitle}
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              {t.home.heroSubtitle}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link href="/recomendador" className="inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground hover:bg-primary/80 h-10 px-4 gap-2 text-sm font-medium">
                  <Sparkles className="mr-2 h-5 w-5" />
                  {t.home.tryRecommender}
                </Link>
              <Link href="/herramientas" className="inline-flex items-center justify-center rounded-lg border border-input bg-background hover:bg-muted h-9 gap-1.5 px-3 text-sm font-medium">
                  {t.home.exploreDirectory}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold text-center mb-10">{t.home.exploreByCategory}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <Link key={cat.slug} href={`/herramientas?category=${cat.slug}`}>
                <Card className="group cursor-pointer hover:border-accent transition-colors">
                  <CardContent className="p-4 text-center">
                    <div className="text-3xl mb-2">{cat.icon}</div>
                    <h3 className="font-semibold group-hover:text-accent transition-colors">
                      {t.homeCategories[cat.slug as keyof typeof t.homeCategories]}
                    </h3>
                    <p className="text-sm text-muted-foreground">{cat.count} {t.home.tools}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Tools Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold">{t.home.featuredTools}</h2>
              <p className="text-muted-foreground">{t.home.mostValued}</p>
            </div>
            <Link href="/herramientas?featured=true" className="inline-flex items-center justify-center rounded-lg text-sm font-medium hover:bg-muted h-8 gap-1.5 px-2.5">
                {t.home.verTodas} <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredTools.map((tool) => (
              <Link key={tool.name} href={`/herramienta/${tool.name.toLowerCase().replace(/\s+/g, '-')}`}>
                <Card className="group cursor-pointer hover:shadow-lg transition-all">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-2xl">
                        {tool.name[0]}
                      </div>
                      <Badge variant="secondary">{locale === 'es' ? tool.pricing_es : tool.pricing_en}</Badge>
                    </div>
                    <h3 className="font-semibold mb-1 group-hover:text-accent transition-colors">
                      {tool.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                      {locale === 'es' ? tool.tagline_es : tool.tagline_en}
                    </p>
                    <div className="flex items-center gap-1 text-sm">
                      <Star className="h-4 w-4 fill-accent text-accent" />
                      <span className="font-medium">{tool.rating}</span>
                      <span className="text-muted-foreground">({new Intl.NumberFormat('en-US').format(tool.reviews)})</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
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
                {t.home.describeNeedDesc}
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
      <section className="py-20 bg-primary text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            {t.home.readyToFind}
          </h2>
          <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
            {t.home.joinProfessionals}
          </p>
          <Link href="/recomendador" className="inline-flex items-center justify-center rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 h-10 px-4 gap-2 text-sm font-semibold text-primary">
              <Sparkles className="mr-2 h-5 w-5" />
              {t.home.startNow}
            </Link>
        </div>
      </section>
    </div>
  );
}
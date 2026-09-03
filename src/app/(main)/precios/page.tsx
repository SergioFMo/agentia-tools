import { Metadata } from 'next';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Zap, Mail } from 'lucide-react';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Planes y Precios — Agentia Tools',
  description:
    'Planes de Agentia Tools para profesionales y equipos. Próximamente. / Agentia Tools plans for professionals and teams. Coming soon.',
};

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

const t = {
  es: {
    comingSoon: 'Muy pronto',
    title: 'Planes y Precios',
    subtitle:
      'Estamos preparando planes adaptados a cada tipo de usuario. Muy pronto los tendrás disponibles.',
    workingTitle: '¡Estamos trabajando en ello!',
    workingBody:
      'Estamos preparando planes con funciones avanzadas para profesionales y equipos. Mientras tanto, puedes explorar todas las herramientas de forma gratuita.',
    ctaExplore: 'Explorar directorio gratis',
    ctaContact: 'Contactar',
  },
  en: {
    comingSoon: 'Coming soon',
    title: 'Plans & Pricing',
    subtitle: 'We are preparing plans tailored to every type of user. They will be available very soon.',
    workingTitle: "We're working on it!",
    workingBody:
      'We are preparing plans with advanced features for professionals and teams. In the meantime, you can explore all the tools for free.',
    ctaExplore: 'Explore the directory for free',
    ctaContact: 'Contact',
  },
};

export default async function PricingPage() {
  const locale = await getLocale();
  const c = t[locale];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-dark text-white py-24">
        <div className="container mx-auto px-4 text-center">
          <Badge variant="secondary" className="bg-accent text-dark mb-6">
            <Zap className="h-3.5 w-3.5 mr-1" />
            {c.comingSoon}
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{c.title}</h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">{c.subtitle}</p>
        </div>
      </div>

      {/* Coming Soon Content */}
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <div className="flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10">
              <Sparkles className="h-8 w-8 text-accent" />
            </div>
          </div>

          <h2 className="text-2xl font-semibold">{c.workingTitle}</h2>

          <p className="text-muted-foreground text-lg">{c.workingBody}</p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <a href="/herramientas">
              <Button size="lg" className="bg-accent text-dark hover:bg-accent/90">
                <Sparkles className="mr-2 h-4 w-4" />
                {c.ctaExplore}
              </Button>
            </a>
            <a href="mailto:synaptialab@gmail.com">
              <Button variant="outline" size="lg">
                <Mail className="mr-2 h-4 w-4" />
                {c.ctaContact}
              </Button>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

import { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { ArrowLeft, Sparkles } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Sobre Nosotros — Agentia Tools',
  description: 'Conoce quién hay detrás de Agentia Tools y cuál es nuestra misión. / Who is behind Agentia Tools and what our mission is.',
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
    back: 'Volver al inicio',
    title: 'Sobre Nosotros',
    missionTitle: 'Nuestra misión',
    missionBody:
      'Agentia Tools nació con una idea clara: hacer accesible a empresas y profesionales la información sobre herramientas de inteligencia artificial que necesitan para mejorar su productividad. El ecosistema de IA crece tan rápido que es imposible seguir el ritmo sin un guía que filtre el ruido.',
    whatTitle: 'Qué hacemos',
    whatBody:
      'Mantenemos un directorio curado de más de 1.300 herramientas de IA, traducimos la información al español para hacerla accesible, y ofrecemos un recomendador inteligente que analiza tus necesidades y sugiere las herramientas más adecuadas. Todo esto de forma gratuita, porque creemos que la información de calidad debe ser accesible.',
    howTitle: 'Cómo funcionamos',
    howBody:
      'Nuestro directorio se actualiza regularmente con nuevas herramientas y datos verificados. El recomendador usa inteligencia artificial para analizar miles de opciones y presentar las más relevantes para cada caso. No somos vendedores ni tenemos relaciones comerciales ocultas con las herramientas que recomendamos.',
    dataTitle: 'Datos y limitaciones',
    dataBody:
      'Trabajamos con datos agregados de múltiples fuentes, incluyendo documentación oficial, directorios especializados y información de mercado. Los precios y valoraciones se actualizaron por última vez en abril de 2024. Dado el dinamismo del sector, siempre recomendamos verificar la información directamente en el sitio de cada herramienta antes de tomar decisiones.',
    transparencyTitle: 'Transparencia',
    transparencyBody:
      'Somos transparentes: algunas recomendaciones pueden incluir enlaces de afiliado, lo que nos permite mantener el servicio gratuito. Siempre indicamos cuando un enlace es de afiliado. Las opiniones y recomendaciones son independientes y no están influenciadas por relaciones comerciales.',
    contactTitle: 'Contacto',
    contactBody: 'Puedes escribirnos a',
    contactTail: 'para cualquier consulta, sugerencia o colaboración.',
  },
  en: {
    back: 'Back to home',
    title: 'About Us',
    missionTitle: 'Our mission',
    missionBody:
      'Agentia Tools was born with a clear idea: making the information about artificial intelligence tools that companies and professionals need to improve their productivity accessible to them. The AI ecosystem grows so fast that it is impossible to keep up without a guide that filters out the noise.',
    whatTitle: 'What we do',
    whatBody:
      'We maintain a curated directory of more than 1,300 AI tools, translate the information to make it accessible, and offer an intelligent recommender that analyzes your needs and suggests the most suitable tools. All of this for free, because we believe quality information should be accessible.',
    howTitle: 'How we work',
    howBody:
      'Our directory is regularly updated with new tools and verified data. The recommender uses artificial intelligence to analyze thousands of options and present the most relevant ones for each case. We are not sellers and have no hidden commercial relationships with the tools we recommend.',
    dataTitle: 'Data and limitations',
    dataBody:
      'We work with aggregated data from multiple sources, including official documentation, specialized directories and market information. Prices and ratings were last updated in April 2024. Given the dynamism of the sector, we always recommend verifying the information directly on each tool\u2019s website before making decisions.',
    transparencyTitle: 'Transparency',
    transparencyBody:
      'We are transparent: some recommendations may include affiliate links, which allows us to keep the service free. We always indicate when a link is an affiliate link. Opinions and recommendations are independent and are not influenced by commercial relationships.',
    contactTitle: 'Contact',
    contactBody: 'You can write to us at',
    contactTail: 'for any question, suggestion or collaboration.',
  },
};

export default async function AboutPage() {
  const locale = await getLocale();
  const c = t[locale];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-16 max-w-3xl">
        <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          {c.back}
        </Link>

        <div className="flex items-center gap-3 mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-4xl font-bold">{c.title}</h1>
        </div>

        <div className="prose prose-gray max-w-none space-y-6">
          <section>
            <h2 className="text-xl font-semibold mb-3">{c.missionTitle}</h2>
            <p className="text-muted-foreground">{c.missionBody}</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">{c.whatTitle}</h2>
            <p className="text-muted-foreground">{c.whatBody}</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">{c.howTitle}</h2>
            <p className="text-muted-foreground">{c.howBody}</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">{c.dataTitle}</h2>
            <p className="text-muted-foreground">{c.dataBody}</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">{c.transparencyTitle}</h2>
            <p className="text-muted-foreground">{c.transparencyBody}</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">{c.contactTitle}</h2>
            <p className="text-muted-foreground">
              {c.contactBody}{' '}
              <a href="mailto:synaptialab@gmail.com" className="text-accent hover:underline">
                synaptialab@gmail.com
              </a>{' '}
              {c.contactTail}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

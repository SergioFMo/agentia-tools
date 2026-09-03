import { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { ArrowLeft, ExternalLink, ShieldCheck, Scale, Cookie, Mail } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Divulgación de Afiliados — Agentia Tools',
  description:
    'Cómo funcionan los enlaces de afiliados en Agentia Tools: transparencia total sobre comisiones, precios y objetividad de nuestras recomendaciones.',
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
    title: 'Divulgación de Afiliados',
    updated: 'Última actualización: septiembre 2026',
    intro:
      'En Agentia Tools la transparencia es fundamental. Esta página explica de forma clara y honesta cómo funcionan los enlaces de afiliado en nuestro directorio y recomendador, y qué significan para ti.',
    howTitle: '¿Qué es un enlace de afiliado?',
    howBody:
      'Algunos enlaces a herramientas de nuestro directorio son enlaces de afiliado. Si haces clic en uno de ellos y te registras o contratas un plan, el proveedor nos paga una pequeña comisión. Para ti el precio es exactamente el mismo: pagarías lo mismo si entraras directamente a su web.',
    objectivityTitle: 'Nuestra objetividad no está en venta',
    objectivityBody:
      'Las comisiones de afiliado nunca influyen en nuestras recomendaciones. El orden y la puntuación de las herramientas se basan en su idoneidad para tu necesidad concreta, calculada por nuestro recomendador semántico, y en los votos de la comunidad. De hecho, muchas de las herramientas mejor valoradas del directorio no tienen programa de afiliados.',
    identifyTitle: '¿Cómo identifico un enlace de afiliado?',
    identifyBody:
      'No ocultamos nada: los enlaces de afiliado pueden llevar parámetros de seguimiento (por ejemplo, ?via= o ?ref=) visibles en la URL de destino. Cuando un enlace genera comisión, lo indicamos junto al enlace. Si un enlace no lleva esta marca, es un enlace normal sin beneficio económico para nosotros.',
    cookiesTitle: 'Cookies de terceros',
    cookiesBody:
      'Al hacer clic en un enlace de afiliado, el sitio de destino puede instalar su propia cookie de seguimiento para atribuirte la referencia. Esas cookies las gestiona el proveedor, no nosotros. Puedes consultar más detalle en nuestra',
    cookiesLink: 'Política de Cookies',
    supportTitle: 'Para qué usamos las comisiones',
    supportList: [
      'Mantener el directorio gratuito y sin publicidad intrusiva',
      'Costear la infraestructura (hosting, base de datos vectorial, embeddings)',
      'Investigar y añadir nuevas herramientas cada semana',
      'Mejorar el recomendador semántico y las traducciones',
    ],
    contactTitle: 'Preguntas o dudas',
    contactBody: 'Si tienes cualquier pregunta sobre esta política, escríbenos:',
  },
  en: {
    back: 'Back to home',
    title: 'Affiliate Disclosure',
    updated: 'Last updated: September 2026',
    intro:
      'At Agentia Tools, transparency is essential. This page clearly and honestly explains how affiliate links work in our directory and recommender, and what they mean for you.',
    howTitle: 'What is an affiliate link?',
    howBody:
      'Some links to tools in our directory are affiliate links. If you click one and sign up or purchase a plan, the provider pays us a small commission. The price is exactly the same for you: you would pay the same if you went directly to their site.',
    objectivityTitle: 'Our objectivity is not for sale',
    objectivityBody:
      'Affiliate commissions never influence our recommendations. Tool ranking and scoring are based on their fit for your specific need, computed by our semantic recommender, and on community votes. In fact, many of the highest-rated tools in the directory have no affiliate program at all.',
    identifyTitle: 'How do I identify an affiliate link?',
    identifyBody:
      'We hide nothing: affiliate links may carry tracking parameters (for example, ?via= or ?ref=) visible in the destination URL. When a link earns a commission, we mark it next to the link. If a link has no such mark, it is a plain link with no economic benefit to us.',
    cookiesTitle: 'Third-party cookies',
    cookiesBody:
      'When you click an affiliate link, the destination site may set its own tracking cookie to attribute the referral. Those cookies are managed by the provider, not by us. You can find more detail in our',
    cookiesLink: 'Cookie Policy',
    supportTitle: 'What we use commissions for',
    supportList: [
      'Keeping the directory free and free of intrusive ads',
      'Paying for infrastructure (hosting, vector database, embeddings)',
      'Researching and adding new tools every week',
      'Improving the semantic recommender and translations',
    ],
    contactTitle: 'Questions or doubts',
    contactBody: 'If you have any questions about this policy, write to us:',
  },
};

export default async function AffiliatesPage() {
  const locale = await getLocale();
  const c = t[locale];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-16 max-w-3xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {c.back}
        </Link>

        <h1 className="text-4xl font-bold mb-4">{c.title}</h1>
        <p className="text-sm text-muted-foreground mb-8">{c.updated}</p>

        <p className="text-muted-foreground mb-8 leading-relaxed">{c.intro}</p>

        <div className="space-y-8">
          <section className="border rounded-lg p-6">
            <h2 className="flex items-center gap-2 text-xl font-semibold mb-3">
              <ExternalLink className="h-5 w-5 text-accent" />
              {c.howTitle}
            </h2>
            <p className="text-muted-foreground leading-relaxed">{c.howBody}</p>
          </section>

          <section className="border rounded-lg p-6">
            <h2 className="flex items-center gap-2 text-xl font-semibold mb-3">
              <Scale className="h-5 w-5 text-accent" />
              {c.objectivityTitle}
            </h2>
            <p className="text-muted-foreground leading-relaxed">{c.objectivityBody}</p>
          </section>

          <section className="border rounded-lg p-6">
            <h2 className="flex items-center gap-2 text-xl font-semibold mb-3">
              <ShieldCheck className="h-5 w-5 text-accent" />
              {c.identifyTitle}
            </h2>
            <p className="text-muted-foreground leading-relaxed">{c.identifyBody}</p>
          </section>

          <section className="border rounded-lg p-6">
            <h2 className="flex items-center gap-2 text-xl font-semibold mb-3">
              <Cookie className="h-5 w-5 text-accent" />
              {c.cookiesTitle}
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              {c.cookiesBody}{' '}
              <Link href="/cookies" className="text-accent hover:underline">
                {c.cookiesLink}
              </Link>
              .
            </p>
          </section>

          <section className="border rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-3">{c.supportTitle}</h2>
            <ul className="list-disc pl-6 text-muted-foreground space-y-1">
              {c.supportList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="border rounded-lg p-6">
            <h2 className="flex items-center gap-2 text-xl font-semibold mb-3">
              <Mail className="h-5 w-5 text-accent" />
              {c.contactTitle}
            </h2>
            <p className="text-muted-foreground">
              {c.contactBody}{' '}
              <a href="mailto:synaptialab@gmail.com" className="text-accent hover:underline">
                synaptialab@gmail.com
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

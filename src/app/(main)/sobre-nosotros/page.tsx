import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Sobre Nosotros — Agentia Tools',
  description: 'Conoce quién hay detrás de Agentia Tools y cuál es nuestra misión.',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-16 max-w-3xl">
        <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Volver al inicio
        </Link>

        <div className="flex items-center gap-3 mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-4xl font-bold">Sobre Nosotros</h1>
        </div>

        <div className="prose prose-gray max-w-none space-y-6">
          <section>
            <h2 className="text-xl font-semibold mb-3">Nuestra misión</h2>
            <p className="text-muted-foreground">
              Agentia Tools nació con una idea clara: hacer accesible a empresas y profesionales 
              la información sobre herramientas de inteligencia artificial que necesitan para 
              mejorar su productividad. El ecosistema de IA crece tan rápido que es imposible 
              seguir el ritmo sin un guía que filtre el ruido.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Qué hacemos</h2>
            <p className="text-muted-foreground">
              Mantenemos un directorio curado de más de 1.300 herramientas de IA, traducimos 
              la información al español para hacerla accesible, y ofrecemos un recomendador 
              inteligente que analiza tus necesidades y sugiere las herramientas más adecuadas. 
              Todo esto de forma gratuita, porque creemos que la información de calidad 
              debe ser accesible.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Cómo funcionamos</h2>
            <p className="text-muted-foreground">
              Nuestro directorio se actualiza regularmente con nuevas herramientas y datos 
              verificados. El recomendador usa inteligencia artificial para analizar miles 
              de opciones y presentar las más relevantes para cada caso. No somos vendedores 
              ni tenemos relaciones comerciales ocultas con las herramientas que recomendamos.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Datos y limitaciones</h2>
            <p className="text-muted-foreground">
              Trabajamos con datos agregados de múltiples fuentes, incluyendo documentación 
              oficial, directorios especializados y información de mercado. Los precios y 
              valoraciones se actualizaron por última vez en abril de 2024. Dado el 
              dinamismo del sector, siempre recomendamos verificar la información directamente 
              en el sitio de cada herramienta antes de tomar decisiones.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Transparencia</h2>
            <p className="text-muted-foreground">
              Somos transparentes: algunas recomendaciones pueden incluir enlaces de afiliado, 
              lo que nos permite mantener el servicio gratuito. Siempre indicamos cuando 
              un enlace es de afiliado. Las opiniones y recomendaciones son independientes 
              y no están influenciadas por relaciones comerciales.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Contacto</h2>
            <p className="text-muted-foreground">
              Puedes escribirnos a{' '}
              <a href="mailto:hola@agentia.tools" className="text-accent hover:underline">
                hola@agentia.tools
              </a>{' '}
              para cualquier consulta, sugerencia o colaboración.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

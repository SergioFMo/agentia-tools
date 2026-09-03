import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Política de Cookies — Agentia Tools',
  description: 'Información sobre el uso de cookies en Agentia Tools.',
};

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-16 max-w-3xl">
        <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Volver al inicio
        </Link>

        <h1 className="text-4xl font-bold mb-8">Política de Cookies</h1>
        <p className="text-sm text-muted-foreground mb-8">Última actualización: septiembre 2026</p>

        <div className="prose prose-gray max-w-none space-y-6">
          <section>
            <h2 className="text-xl font-semibold mb-3">¿Qué son las cookies?</h2>
            <p className="text-muted-foreground">
              Las cookies son pequeños archivos de texto que se almacenan en tu dispositivo 
              cuando visitas un sitio web. Se utilizan ampliamente para que los sitios web 
              funcionen de manera más eficiente y proporcionar información a los propietarios 
              del sitio.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Cookies que utilizamos</h2>
            <p className="text-muted-foreground">
              Agentia Tools utiliza únicamente cookies esenciales para el funcionamiento 
              del sitio:
            </p>
            <table className="w-full text-sm text-muted-foreground border-collapse mt-3">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium">Cookie</th>
                  <th className="text-left py-2 font-medium">Propósito</th>
                  <th className="text-left py-2 font-medium">Duración</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="py-2">agentia-lang</td>
                  <td className="py-2">Guarda tu preferencia de idioma (ES/EN)</td>
                  <td className="py-2">1 año</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">No utilizamos cookies de terceros</h2>
            <p className="text-muted-foreground">
              Agentia Tools no utiliza cookies de análisis, publicidad ni seguimiento de 
              terceros. No tenemos Google Analytics, Facebook Pixel ni ningún sistema similar 
              instalado.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Gestionar cookies</h2>
            <p className="text-muted-foreground">
              La mayoría de navegadores web te permiten controlar las cookies a través de 
              sus preferencias. Ten en cuenta que bloquear cookies esenciales puede afectar 
              al funcionamiento del sitio (por ejemplo, tu preferencia de idioma se 
              restablecerá en cada visita).
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Cambios en esta política</h2>
            <p className="text-muted-foreground">
              Cualquier cambio en nuestra política de cookies se publicará en esta página.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Contacto</h2>
            <p className="text-muted-foreground">
              Para cualquier duda sobre nuestra política de cookies, contacta con nosotros 
              en <a href="mailto:synaptialab@gmail.com" className="text-accent hover:underline">synaptialab@gmail.com</a>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

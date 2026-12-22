import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Política de Privacidad — Agentia Tools',
  description: 'Política de privacidad de Agentia Tools. Cómo recopilamos, usamos y protegemos tus datos.',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-16 max-w-3xl">
        <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Volver al inicio
        </Link>

        <h1 className="text-4xl font-bold mb-8">Política de Privacidad</h1>
        <p className="text-sm text-muted-foreground mb-8">Última actualización: septiembre 2026</p>

        <div className="prose prose-gray max-w-none space-y-6">
          <section>
            <h2 className="text-xl font-semibold mb-3">Responsable del tratamiento</h2>
            <p className="text-muted-foreground">
              Agentia Tools<br />
              Email de contacto: <a href="mailto:synaptialab@gmail.com" className="text-accent hover:underline">synaptialab@gmail.com</a>
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Datos que recopilamos</h2>
            <p className="text-muted-foreground">
              Cuando utilizas nuestro directorio y recomendador, podemos recopilar la siguiente información:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-1 mt-2">
              <li>Consultas que realizas en el recomendador (para mejorar las recomendaciones)</li>
              <li>Preferencias de idioma y configuración de la interfaz</li>
              <li>Datos de navegación anónimos a través de cookies esenciales</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">No compartimos tus datos</h2>
            <p className="text-muted-foreground">
              Agentia Tools no vende, alquila ni comparte tus datos personales con terceros. 
              Las consultas que haces en el recomendador se usan exclusivamente para generar 
              recomendaciones personalizadas y nunca se almacenan de forma identificable.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Cookies</h2>
            <p className="text-muted-foreground">
              Utilizamos cookies esenciales únicamente para el funcionamiento del sitio (idioma, 
              preferencias de sesión). No utilizamos cookies de seguimiento ni publicidad de terceros.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Tus derechos</h2>
            <p className="text-muted-foreground">
              Puedes ejercer tus derechos de acceso, rectificación, supresión y portabilidad 
              escribiendo a <a href="mailto:synaptialab@gmail.com" className="text-accent hover:underline">synaptialab@gmail.com</a>.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Cambios en esta política</h2>
            <p className="text-muted-foreground">
              Esta política puede actualizarse ocasionalmente. Cualquier cambio se publicará 
              en esta misma página con una fecha de &quot;última actualización&quot; actualizada.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

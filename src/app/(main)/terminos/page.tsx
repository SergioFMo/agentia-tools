import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Términos y Condiciones — Agentia Tools',
  description: 'Términos y condiciones de uso de Agentia Tools.',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-16 max-w-3xl">
        <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Volver al inicio
        </Link>

        <h1 className="text-4xl font-bold mb-8">Términos y Condiciones</h1>
        <p className="text-sm text-muted-foreground mb-8">Última actualización: septiembre 2026</p>

        <div className="prose prose-gray max-w-none space-y-6">
          <section>
            <h2 className="text-xl font-semibold mb-3">Aceptación de los términos</h2>
            <p className="text-muted-foreground">
              Al acceder y utilizar Agentia Tools, aceptas estos términos y condiciones 
              en su totalidad. Si no estás de acuerdo con alguno de estos términos, 
              por favor no utilices este sitio.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Descripción del servicio</h2>
            <p className="text-muted-foreground">
              Agentia Tools es un directorio de herramientas de inteligencia artificial y un 
              recomendador inteligente. Nuestro objetivo es ayudarte a encontrar herramientas 
              de IA adecuadas para tus necesidades, pero no somos responsables de las 
              decisiones que tomes basándote en nuestras recomendaciones.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Exactitud de la información</h2>
            <p className="text-muted-foreground">
              Nos esforzamos por mantener la información actualizada y precisa, pero no 
              garantizamos que toda la información sobre precios, features o disponibilidad 
              de las herramientas listadas sea exacta en todo momento. Los datos de las 
              herramientas se actualizaron por última vez en abril de 2024.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Enlaces de afiliado</h2>
            <p className="text-muted-foreground">
              Algunas recomendaciones pueden incluir enlaces de afiliado. Esto significa que 
              podemos recibir una comisión si realizas una compra a través de esos enlaces, 
              sin ningún coste adicional para ti.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Uso aceptable</h2>
            <p className="text-muted-foreground">
              Te comprometes a utilizar Agentia Tools de manera legal y no realizar acciones 
              que puedan dañar, sobrecargar o impedir el funcionamiento normal del sitio.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Propiedad intelectual</h2>
            <p className="text-muted-foreground">
              Todo el contenido original de Agentia Tools está protegido por derechos de 
              autor. Las marcas registradas de las herramientas pertenecen a sus respectivos 
              propietarios.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Limitación de responsabilidad</h2>
            <p className="text-muted-foreground">
              Agentia Tools no se hace responsable de pérdidas o daños derivados del uso 
              de las herramientas recomendadas. Las decisiones sobre contratación de 
              servicios de terceros son responsabilidad exclusiva del usuario.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Cambios en los términos</h2>
            <p className="text-muted-foreground">
              Podemos modificar estos términos en cualquier momento. Los cambios se 
              publicarán en esta página con una fecha de actualización actualizada.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Contacto</h2>
            <p className="text-muted-foreground">
              Para cualquier cuestión relacionada con estos términos, contacta con nosotros 
              en <a href="mailto:synaptialab@gmail.com" className="text-accent hover:underline">synaptialab@gmail.com</a>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

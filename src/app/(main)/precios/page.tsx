'use client';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Zap, Mail } from 'lucide-react';

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-dark text-white py-24">
        <div className="container mx-auto px-4 text-center">
          <Badge variant="secondary" className="bg-accent text-dark mb-6">
            <Zap className="h-3.5 w-3.5 mr-1" />
            Muy pronto
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Planes y Precios</h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Estamos preparando planes adaptados a cada tipo de usuario. Muy pronto los tendrás disponibles.
          </p>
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
          
          <h2 className="text-2xl font-semibold">¡Estamos trabajando en ello!</h2>
          
          <p className="text-muted-foreground text-lg">
            Estamos preparando planes con funciones avanzadas para profesionales y equipos. 
            Mientras tanto, puedes explorar todas las herramientas de forma gratuita.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <a href="/herramientas">
              <Button size="lg" className="bg-accent text-dark hover:bg-accent/90">
                <Sparkles className="mr-2 h-4 w-4" />
                Explorar directorio gratis
              </Button>
            </a>
            <a href="mailto:hola@agentia.tools">
              <Button variant="outline" size="lg">
                <Mail className="mr-2 h-4 w-4" />
                Contactar
              </Button>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

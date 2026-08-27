'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Sparkles, Zap, Users, HelpCircle } from 'lucide-react';
import { PLANS } from '@/lib/stripe';

const faqItems = [
  {
    q: '¿Puedo cancelar en cualquier momento?',
    a: 'Sí, puedes cancelar tu suscripción en cualquier momento desde tu cuenta. No hay penalizaciones ni compromisos a largo plazo.',
  },
  {
    q: '¿Qué pasa si no estoy satisfecho?',
    a: 'Ofrecemos una garantía de devolución de 30 días. Si no estás satisfecho, te devolvemos el dinero íntegro.',
  },
  {
    q: '¿Cómo funcionan las recomendaciones?',
    a: 'El plan gratuito incluye 3 recomendaciones al mes. Los planes Premium y Team incluyen recomendaciones ilimitadas.',
  },
  {
    q: '¿Puedo cambiar de plan más adelante?',
    a: 'Sí, puedes actualizar o rebajar tu plan en cualquier momento. Los cambios se aplican inmediatamente.',
  },
];

export default function PricingPage() {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('yearly');

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-dark text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <Badge variant="secondary" className="bg-accent text-dark mb-4">
            <Zap className="h-3.5 w-3.5 mr-1" />
            Precios simples y transparentes
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Planes y Precios</h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Elige el plan que mejor se adapte a tus necesidades. Todos los planes incluyen acceso al directorio.
          </p>

          {/* Billing Toggle */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <span className={billing === 'monthly' ? 'text-white' : 'text-gray-400'}>Mensual</span>
            <button
              onClick={() => setBilling(billing === 'monthly' ? 'yearly' : 'monthly')}
              className={`relative w-14 h-7 rounded-full transition-colors ${
                billing === 'yearly' ? 'bg-accent' : 'bg-gray-600'
              }`}
            >
              <div
                className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-transform ${
                  billing === 'yearly' ? 'left-8' : 'left-1'
                }`}
              />
            </button>
            <span className={billing === 'yearly' ? 'text-white' : 'text-gray-400'}>
              Anual
              <Badge variant="outline" className="ml-2 border-accent text-accent">
                Ahorra 2 meses
              </Badge>
            </span>
          </div>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Free Plan */}
          <Card className="relative">
            <CardHeader>
              <CardTitle>{PLANS.free.name}</CardTitle>
              <CardDescription>{PLANS.free.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <span className="text-4xl font-bold">$0</span>
                <span className="text-muted-foreground">/mes</span>
              </div>
              <ul className="space-y-3">
                {PLANS.free.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <a href="/auth/signup" className="inline-flex items-center justify-center rounded-lg border border-input bg-background hover:bg-muted h-8 gap-1.5 px-2.5 text-sm font-medium w-full">Crear cuenta gratis</a>
            </CardFooter>
          </Card>

          {/* Premium Plan */}
          <Card className="relative border-accent shadow-lg">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <Badge className="bg-accent text-dark">Más popular</Badge>
            </div>
            <CardHeader>
              <CardTitle>{PLANS.premium.name}</CardTitle>
              <CardDescription>{PLANS.premium.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <span className="text-4xl font-bold">
                  ${billing === 'yearly' ? PLANS.premium.price_yearly / 12 : PLANS.premium.price_monthly}
                </span>
                <span className="text-muted-foreground">/mes</span>
                {billing === 'yearly' && (
                  <p className="text-sm text-accent mt-1">Facturado ${PLANS.premium.price_yearly}/año</p>
                )}
              </div>
              <ul className="space-y-3">
                {PLANS.premium.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <Check className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <a href="/auth/signup?plan=premium" className="inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground h-9 gap-1.5 px-2.5 text-sm font-medium hover:bg-primary/80 w-full">
                  <Sparkles className="mr-2 h-4 w-4" />
                  Empezar Premium
                </a>
            </CardFooter>
          </Card>

          {/* Team Plan */}
          <Card className="relative">
            <CardHeader>
              <CardTitle>{PLANS.team.name}</CardTitle>
              <CardDescription>{PLANS.team.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <span className="text-4xl font-bold">
                  ${billing === 'yearly' ? PLANS.team.price_yearly / 12 : PLANS.team.price_monthly}
                </span>
                <span className="text-muted-foreground">/mes</span>
                {billing === 'yearly' && (
                  <p className="text-sm text-accent mt-1">Facturado ${PLANS.team.price_yearly}/año</p>
                )}
              </div>
              <ul className="space-y-3">
                {PLANS.team.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <a href="/contact-sales" className="inline-flex items-center justify-center rounded-lg border border-input bg-background hover:bg-muted h-8 gap-1.5 px-2.5 text-sm font-medium w-full">
                  <Users className="mr-2 h-4 w-4" />
                  Hablar con ventas
                </a>
            </CardFooter>
          </Card>
        </div>

        {/* Money Back Guarantee */}
        <div className="text-center mt-12 p-6 bg-muted/50 rounded-lg max-w-2xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Zap className="h-5 w-5 text-accent" />
            <span className="font-semibold">Garantía de devolución de 30 días</span>
          </div>
          <p className="text-muted-foreground">
            Si no estás satisfecho con tu plan Premium o Team, te devolvemos el dinero íntegro en los primeros 30 días.
          </p>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="bg-muted/50 py-16">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="text-2xl font-bold text-center mb-8">Preguntas Frecuentes</h2>
          <div className="space-y-4">
            {faqItems.map((item, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <HelpCircle className="h-5 w-5 text-accent" />
                    {item.q}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{item.a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="py-16 bg-primary text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">¿Listo para empezar?</h2>
          <p className="text-lg text-white/80 mb-8">
            Únete a miles de profesionales que ya usan Agentia Tools.
          </p>
          <a href="/auth/signup" className="inline-flex items-center justify-center rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 h-9 gap-1.5 px-3 text-sm font-semibold text-primary">
              <Sparkles className="mr-2 h-5 w-5" />
              Crear cuenta gratis
            </a>
        </div>
      </div>
    </div>
  );
}
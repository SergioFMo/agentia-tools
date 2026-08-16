'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Star, ExternalLink, Zap, CheckCircle, XCircle, ArrowLeft, MessageSquare } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { useTranslatedTool } from '@/lib/use-translated-tool';
import type { Tool } from '@/lib/types';

interface ToolDetailClientProps {
  tool: Tool;
  initialLocale?: string;
}

export default function ToolDetailClient({ tool, initialLocale }: ToolDetailClientProps) {
  // Use initialLocale from server for SSR, then LanguageContext for client updates
  const { locale, t } = useLanguage();
  const activeLocale = initialLocale || locale;
  const translated = useTranslatedTool(tool, activeLocale);

  // Localized UI strings
  const backLabel = locale === 'es' ? 'Volver al directorio' : 'Back to directory';
  const featuredLabel = locale === 'es' ? 'Destacada' : 'Featured';
  const reviewsLabel = locale === 'es' ? 'reseñas' : 'reviews';
  const apiAvailableLabel = locale === 'es' ? 'API disponible' : 'API available';
  const visitWebsiteLabel = locale === 'es' ? 'Visitar web' : 'Visit website';
  const tryNowLabel = locale === 'es' ? 'Probar ahora' : 'Try now';
  const descriptionLabel = locale === 'es' ? 'Descripción' : 'Description';
  const featuresLabel = locale === 'es' ? 'Características' : 'Features';
  const useCasesLabel = locale === 'es' ? 'Casos de uso' : 'Use cases';
  const pricingLabel = locale === 'es' ? 'Precios' : 'Pricing';
  const advantagesLabel = locale === 'es' ? 'Ventajas' : 'Advantages';
  const disadvantagesLabel = locale === 'es' ? 'Desventajas' : 'Disadvantages';
  const informationLabel = locale === 'es' ? 'Información' : 'Information';
  const bestForLabel = locale === 'es' ? 'Mejor para' : 'Best for';
  const targetAudienceLabel = locale === 'es' ? 'Audiencia objetivo' : 'Target audience';
  const languagesLabel = locale === 'es' ? 'Idiomas' : 'Languages';
  const integrationsLabel = locale === 'es' ? 'Integraciones' : 'Integrations';
  const apiLabel = locale === 'es' ? 'API' : 'API';
  const docsAvailableLabel = locale === 'es' ? 'Documentación disponible' : 'Documentation available';
  const viewDocsLabel = locale === 'es' ? 'Ver documentación' : 'View documentation';
  const freeLabel = locale === 'es' ? 'Gratis' : 'Free';
  const perMonthLabel = locale === 'es' ? '€/mes' : '/mo';
  const orLabel = locale === 'es' ? 'O' : 'Or';
  const perYearLabel = locale === 'es' ? '€/año' : '/yr';
  const saveLabel = locale === 'es' ? 'ahorra' : 'save';
  const translatingLabel = locale === 'es' ? 'Traduciendo...' : 'Translating...';

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="bg-dark text-white py-12">
        <div className="container mx-auto px-4">
          <Link href="/herramientas" className="inline-flex items-center gap-2 text-gray-300 hover:text-white mb-6">
            <ArrowLeft className="h-4 w-4" />
            {backLabel}
          </Link>

          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Logo */}
            {tool.logo_url && (
              <img
                src={tool.logo_url}
                alt={`${tool.name} logo`}
                className="h-32 w-32 rounded-xl object-contain bg-white/10 p-2"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            )}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                {tool.is_featured && (
                  <Badge className="bg-accent text-dark">{featuredLabel}</Badge>
                )}
                <Badge variant="outline" className="border-gray-600 text-gray-300">
                  {tool.category}
                </Badge>
              </div>

              <h1 className="text-3xl md:text-4xl font-bold mb-2">{tool.name}</h1>
              <p className="text-xl text-gray-300 mb-4">{translated.tagline}</p>

              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-1">
                  <Star className="h-5 w-5 text-yellow-400 fill-yellow-400" />
                  <span className="font-semibold">{tool.avg_rating?.toFixed(1) || 'N/A'}</span>
                  <span className="text-gray-400">({tool.review_count || 0} {reviewsLabel})</span>
                </div>
                {tool.api_available && (
                  <div className="flex items-center gap-1 text-green-400">
                    <Zap className="h-4 w-4" />
                    <span className="text-sm">{apiAvailableLabel}</span>
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <a href={tool.website_url} target="_blank" rel="noopener noreferrer">
                  <Button className="gap-2">
                    <ExternalLink className="h-4 w-4" />
                    {visitWebsiteLabel}
                  </Button>
                </a>
                {tool.affiliate_url && (
                  <a href={tool.affiliate_url} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" className="gap-2">
                      <Zap className="h-4 w-4" />
                      {tryNowLabel}
                    </Button>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Translation loading indicator */}
        {translated._loading && (
          <div className="mb-4 p-3 bg-muted/50 rounded-lg text-sm text-muted-foreground">
            {translatingLabel}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <Card>
              <CardHeader>
                <CardTitle>{descriptionLabel}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-line">
                  {translated.long_description || translated.description}
                </p>
              </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs defaultValue="features" className="w-full">
              <TabsList className="w-full justify-start">
                <TabsTrigger value="features">{featuresLabel}</TabsTrigger>
                <TabsTrigger value="usecases">{useCasesLabel}</TabsTrigger>
                <TabsTrigger value="pricing">{pricingLabel}</TabsTrigger>
              </TabsList>

              <TabsContent value="features" className="mt-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {translated.features.map((feature, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="usecases" className="mt-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      {translated.use_cases.map((useCase, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <MessageSquare className="h-4 w-4 text-blue-500 mt-1 flex-shrink-0" />
                          <span>{useCase}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="pricing" className="mt-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Badge variant={tool.pricing_type === 'free' ? 'default' : tool.pricing_type === 'freemium' ? 'secondary' : 'outline'}>
                        {tool.pricing_type === 'open-source' ? (locale === 'es' ? 'Código abierto' : 'Open Source') : tool.pricing_type?.charAt(0).toUpperCase() + tool.pricing_type?.slice(1)}
                      </Badge>
                    </div>
                    {tool.price_monthly && (
                      <div className="space-y-2">
                        <p className="text-2xl font-bold">{tool.price_monthly}{perMonthLabel}</p>
                        {tool.price_yearly && (
                          <p className="text-muted-foreground">{orLabel} {tool.price_yearly}{perYearLabel} ({saveLabel} {Math.round((1 - tool.price_yearly / (tool.price_monthly * 12)) * 100)}%)</p>
                        )}
                      </div>
                    )}
                    {!tool.price_monthly && tool.pricing_type === 'free' && (
                      <p className="text-xl font-semibold">{freeLabel}</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Pros & Cons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-green-600 flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    {advantagesLabel}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {translated.pros.map((pro, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-green-500">+</span>
                        <span className="text-sm">{pro}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-red-600 flex items-center gap-2">
                    <XCircle className="h-5 w-5" />
                    {disadvantagesLabel}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {translated.cons.map((con, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-red-500">−</span>
                        <span className="text-sm">{con}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{informationLabel}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {translated.best_for && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">{bestForLabel}</p>
                    <p className="text-sm">{translated.best_for}</p>
                  </div>
                )}
                {translated.target_audience && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">{targetAudienceLabel}</p>
                    <p className="text-sm">{translated.target_audience}</p>
                  </div>
                )}
                {tool.supported_languages && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">{languagesLabel}</p>
                    <p className="text-sm">{tool.supported_languages.join(', ')}</p>
                  </div>
                )}
                {tool.integration_with && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">{integrationsLabel}</p>
                    <div className="flex flex-wrap gap-1">
                      {tool.integration_with.map((int, i) => (
                        <Badge key={i} variant="outline" className="text-xs">{int}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {tool.api_available && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">{apiLabel}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">{docsAvailableLabel}</p>
                  {tool.api_docs_url && (
                    <a href={tool.api_docs_url} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="sm" className="w-full gap-2">
                        <ExternalLink className="h-4 w-4" />
                        {viewDocsLabel}
                      </Button>
                    </a>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
'use client';

import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, ExternalLink, Zap } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import type { Tool } from '@/lib/types';

interface ToolCardProps {
  tool: Tool;
  variant?: 'default' | 'compact';
}

export function ToolCard({ tool, variant = 'default' }: ToolCardProps) {
  const { locale } = useLanguage();
  const hasApi = tool.api_available;
  const isFeatured = tool.is_featured;

  // Localized tagline
  const tagline = locale === 'es' && tool.tagline_es
    ? tool.tagline_es
    : (locale === 'en' && tool.tagline_en ? tool.tagline_en : tool.tagline);

  // Pricing label
  const getPricingLabel = () => {
    if (tool.pricing_type === 'free') return locale === 'es' ? 'Gratis' : 'Free';
    if (tool.pricing_type === 'freemium') return 'Freemium';
    if (tool.pricing_type === 'paid') {
      if (tool.price_monthly) {
        return locale === 'es' ? `€${tool.price_monthly}/mes` : `$${tool.price_monthly}/mo`;
      }
      return locale === 'es' ? 'De pago' : 'Paid';
    }
    if (tool.pricing_type === 'contact') return locale === 'es' ? 'Consultar' : 'Contact';
    if (tool.pricing_type === 'open-source') return locale === 'es' ? 'Código abierto' : 'Open Source';
    return tool.pricing_type;
  };

  const viewDetailsLabel = locale === 'es' ? 'Ver detalles' : 'View details';

  return (
    <Link href={`/herramienta/${tool.slug}`}>
      <Card className="group cursor-pointer hover:shadow-lg hover:border-accent/50 transition-all duration-200 h-full">
        <CardContent className="p-5 flex flex-col h-full">
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            {/* Logo */}
            {tool.logo_url ? (
              <img
                src={tool.logo_url}
                alt={`${tool.name} logo`}
                className="h-12 w-12 rounded-lg object-contain"
                onError={(e) => {
                  const img = e.target as HTMLImageElement;
                  img.style.display = 'none';
                  const fallback = img.nextElementSibling as HTMLElement;
                  if (fallback) fallback.classList.remove('hidden');
                }}
              />
            ) : null}
            <div
              className={`h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-xl font-bold text-primary ${tool.logo_url ? 'hidden' : ''}`}
            >
              {tool.name.charAt(0)}
            </div>
            <div className="flex flex-col items-end gap-1">
              <Badge className={
                tool.pricing_type === 'free' ? 'bg-green-100 text-green-800' :
                tool.pricing_type === 'freemium' ? 'bg-blue-100 text-blue-800' :
                tool.pricing_type === 'paid' ? 'bg-purple-100 text-purple-800' :
                tool.pricing_type === 'contact' ? 'bg-gray-100 text-gray-800' :
                'bg-orange-100 text-orange-800'
              }>
                {getPricingLabel()}
              </Badge>
              {hasApi && (
                <Badge variant="outline" className="text-xs">
                  <Zap className="h-3 w-3 mr-1" />
                  API
                </Badge>
              )}
            </div>
          </div>

          {/* Content */}
          <h3 className="font-semibold text-lg mb-1 group-hover:text-accent transition-colors">
            {tool.name}
          </h3>
          <p className="text-sm text-muted-foreground mb-3 line-clamp-2 flex-grow">
            {tagline}
          </p>

          {/* Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-border mt-auto">
            {tool.avg_rating && tool.avg_rating > 0 ? (
              <div className="flex items-center gap-1 text-sm">
                <Star className="h-4 w-4 fill-accent text-accent" />
                <span className="font-medium">{tool.avg_rating.toFixed(1)}</span>
                <span className="text-muted-foreground">({tool.review_count})</span>
              </div>
            ) : (
              <div />
            )}
            <div className="flex items-center gap-1 text-sm text-muted-foreground group-hover:text-accent transition-colors">
              {viewDetailsLabel}
              <ExternalLink className="h-3.5 w-3.5" />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export function ToolCardSkeleton() {
  return (
    <Card className="animate-pulse">
      <CardContent className="p-5 space-y-3">
        <div className="flex items-start justify-between">
          <div className="h-12 w-12 rounded-lg bg-muted" />
          <div className="h-5 w-16 rounded bg-muted" />
        </div>
        <div className="h-5 w-3/4 bg-muted rounded" />
        <div className="h-4 w-full bg-muted rounded" />
        <div className="h-4 w-2/3 bg-muted rounded" />
      </CardContent>
    </Card>
  );
}
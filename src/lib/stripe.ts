// Stripe client setup
// Usage: import { stripe, PLANS } from '@/lib/stripe'

// Note: Initialize Stripe in server components only
// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export const PLANS = {
  free: {
    name: 'Gratuito',
    name_en: 'Free',
    description: 'Para explorar el directorio',
    description_en: 'For exploring the directory',
    price_monthly: 0,
    price_yearly: 0,
    features: [
      'Acceso al directorio de herramientas',
      'Filtros básicos',
      '3 recomendaciones/mes',
      'Comparativas básicas',
    ],
    features_en: [
      'Access to tool directory',
      'Basic filters',
      '3 recommendations/month',
      'Basic comparisons',
    ],
  },
  premium: {
    name: 'Premium',
    name_en: 'Premium',
    description: 'Para profesionales y equipos',
    description_en: 'For professionals and teams',
    price_monthly: 19,
    price_yearly: 190,
    features: [
      'Todo lo del plan gratuito',
      'Recomendaciones ilimitadas',
      'Recomendador conversacional completo',
      'Stack personalizado con estimación de costes',
      'Simulador de ROI',
      'Historial de recomendaciones',
      'Alertas de nuevas herramientas',
      'Acceso prioritario a nuevas features',
    ],
    features_en: [
      'Everything in Free plan',
      'Unlimited recommendations',
      'Full conversational recommender',
      'Custom stack with cost estimation',
      'ROI simulator',
      'Recommendation history',
      'New tool alerts',
      'Priority access to new features',
    ],
    is_popular: true,
  },
  team: {
    name: 'Team',
    name_en: 'Team',
    description: 'Para equipos y empresas',
    description_en: 'For teams and enterprises',
    price_monthly: 49,
    price_yearly: 490,
    features: [
      'Todo lo del plan Premium',
      'Hasta 10 usuarios',
      'Reportes mensuales',
      'Integración con Slack/Teams',
      'API access',
      'SLA 99.9%',
    ],
    features_en: [
      'Everything in Premium plan',
      'Up to 10 users',
      'Monthly reports',
      'Slack/Teams integration',
      'API access',
      '99.9% SLA',
    ],
  },
} as const;

export type PlanKey = keyof typeof PLANS;
export type { PricingPlan } from './types';
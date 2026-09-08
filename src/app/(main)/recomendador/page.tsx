'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  ThumbsUp,
  Loader2,
  DollarSign,
  Clock,
  Lightbulb,
  ExternalLink,
  Zap,
  Sliders,
} from 'lucide-react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import type { Tool } from '@/lib/types';

// Global type for dynamic recommendations (populated by API calls)
declare global {
  interface Window {
    __agentiaRecommendations?: Array<{
      tool: Tool;
      score: number;
      reason: string;
    }>;
  }
}

// Wizard Questions
const wizardSteps = [
  {
    id: 'area',
    question_es: '¿Para qué área principal necesitas la herramienta?',
    question_en: 'What main area do you need the tool for?',
    type: 'single' as const,
    options: [
      { value: 'agents', label_es: 'Agentes IA / Asistentes', label_en: 'AI Agents / Assistants', icon: '🤖' },
      { value: 'marketing', label_es: 'Marketing / Contenido', label_en: 'Marketing / Content', icon: '📈' },
      { value: 'support', label_es: 'Atención al cliente', label_en: 'Customer Support', icon: '💬' },
      { value: 'productivity', label_es: 'Productividad / Organización', label_en: 'Productivity / Organization', icon: '⚡' },
      { value: 'analytics', label_es: 'Análisis / Datos', label_en: 'Analytics / Data', icon: '📊' },
      { value: 'code', label_es: 'Desarrollo de código', label_en: 'Code Development', icon: '💻' },
      { value: 'design', label_es: 'Diseño / Creatividad', label_en: 'Design / Creativity', icon: '🎨' },
      { value: 'sales', label_es: 'Ventas / CRM', label_en: 'Sales / CRM', icon: '💼' },
    ],
  },
  {
    id: 'team_size',
    question_es: '¿Cuál es el tamaño de tu empresa o equipo?',
    question_en: 'What is the size of your company or team?',
    type: 'single' as const,
    options: [
      { value: 'solo', label_es: 'Solo / Freelance', label_en: 'Solo / Freelance', icon: '👤' },
      { value: 'small', label_es: '2-10 personas', label_en: '2-10 people', icon: '👥' },
      { value: 'medium', label_es: '11-50 personas', label_en: '11-50 people', icon: '🏢' },
      { value: 'large', label_es: '51-200 personas', label_en: '51-200 people', icon: '🏬' },
      { value: 'enterprise', label_es: '200+ personas', label_en: '200+ people', icon: '🌐' },
    ],
  },
  {
    id: 'budget',
    question_es: '¿Cuál es tu presupuesto mensual aproximado?',
    question_en: 'What is your approximate monthly budget?',
    type: 'single' as const,
    options: [
      { value: 'free', label_es: 'Gratis / Sin presupuesto', label_en: 'Free / No budget', icon: '🆓' },
      { value: 'low', label_es: 'Menos de 50€/mes', label_en: 'Less than $50/month', icon: '💵' },
      { value: 'medium', label_es: '50-200€/mes', label_en: '$50-200/month', icon: '💰' },
      { value: 'high', label_es: '200-500€/mes', label_en: '$200-500/month', icon: '💎' },
      { value: 'enterprise', label_es: 'Más de 500€/mes', label_en: 'More than $500/month', icon: '👑' },
    ],
  },
  {
    id: 'coding_level',
    question_es: '¿Prefieres herramientas sin código, con poco código o con código?',
    question_en: 'Do you prefer no-code, low-code, or code-based tools?',
    type: 'single' as const,
    options: [
      { value: 'nocode', label_es: 'Sin código (no-code)', label_en: 'No-code', icon: '🚫' },
      { value: 'lowcode', label_es: 'Con poco código (low-code)', label_en: 'Low-code', icon: '📝' },
      { value: 'code', label_es: 'Con código', label_en: 'Code-based', icon: '⌨️' },
      { value: 'any', label_es: 'Me da igual', label_en: 'No preference', icon: '🤷' },
    ],
  },
  {
    id: 'language',
    question_es: '¿Necesitas soporte en español o cumplimiento RGPD?',
    question_en: 'Do you need Spanish support or GDPR compliance?',
    type: 'single' as const,
    options: [
      { value: 'spanish', label_es: 'Sí, español es importante', label_en: 'Yes, Spanish is important', icon: '🇪🇸' },
      { value: 'gdpr', label_es: 'Sí, RGPD/GDPR necesario', label_en: 'Yes, GDPR needed', icon: '🔒' },
      { value: 'both', label_es: 'Ambos', label_en: 'Both', icon: '✅' },
      { value: 'no', label_es: 'No es prioritario', label_en: 'Not a priority', icon: '❌' },
    ],
  },
  {
    id: 'use_case',
    question_es: 'Describe brevemente tu caso de uso principal',
    question_en: 'Briefly describe your main use case',
    type: 'text' as const,
    placeholder_es: 'Ej: Quiero automatizar respuestas a clientes en mi tienda online...',
    placeholder_en: 'E.g.: I want to automate customer responses in my online store...',
  },
];

// Sample recommendations
const sampleRecommendations: {
  tool: Tool;
  score: number;
  reason: string;
}[] = [
  {
    tool: {
      id: '1',
      name: 'ChatGPT',
      slug: 'chatgpt',
      tagline: 'El asistente de IA más popular del mundo',
      description: 'Perfecto para automatización de soporte y generación de contenido.',
      category: 'chatbots' as const,
      pricing_type: 'freemium' as const,
      price_monthly: 20,
      website_url: 'https://chat.openai.com',
      api_available: true,
      features: ['Conversaciones naturales', 'Código', 'Análisis', 'Traducción'],
      use_cases: ['Soporte automatizado', 'Chatbots', 'Asistentes'],
      pros: ['Interfaz intuitiva', 'Altamente versátil', 'API completa'],
      cons: ['Coste en uso intensivo', 'Limitaciones en tiempo real'],
      upvotes: 342,

      is_featured: true,
      created_at: '2024-01-01',
      updated_at: '2024-01-01',
    },
    score: 95,
    reason: 'Excelente para automatizar soporte con su API de Assistant. Soporta español y tiene opción de fine-tuning.',
  },
  {
    tool: {
      id: '3',
      name: 'Claude',
      slug: 'claude',
      tagline: 'IA avanzada con enfoque en seguridad y utilidad',
      description: 'Ideal para análisis complejos y tareas que requieren precisión.',
      category: 'chatbots' as const,
      pricing_type: 'freemium' as const,
      price_monthly: 25,
      website_url: 'https://claude.ai',
      api_available: true,
      features: ['Análisis de documentos', 'Escritura creativa', 'Código', 'Razonamiento'],
      use_cases: ['Análisis', 'Asistentes', 'Documentos'],
      pros: ['Contexto largo (200k)', 'Seguridad', 'RGPD compliant'],
      cons: ['Menos plugins', 'Interfaz menos intuitiva'],
      upvotes: 2851,

      is_featured: true,
      created_at: '2024-01-01',
      updated_at: '2024-01-01',
    },
    score: 88,
    reason: 'Mayor capacidad de contexto (200k tokens) y enfoque en respuestas seguras y útiles. RGPD compliant.',
  },
  {
    tool: {
      id: '4',
      name: 'Intercom',
      slug: 'intercom',
      tagline: 'Plataforma de atención al cliente con IA',
      description: 'Solución completa para soporte y automatización de conversaciones.',
      category: 'chatbots' as const,
      pricing_type: 'paid' as const,
      price_monthly: 74,
      website_url: 'https://intercom.com',
      api_available: true,
      features: ['Chatbot Builder', 'Help Center', 'Analytics', 'Integrations'],
      use_cases: ['Soporte', 'Onboarding', 'Conversational Marketing'],
      pros: ['Plataforma completa', 'Integraciones', 'Analytics'],
      cons: ['Precio alto', 'Curva de aprendizaje'],
      upvotes: 187,

      is_featured: false,
      created_at: '2024-01-01',
      updated_at: '2024-01-01',
    },
    score: 82,
    reason: 'Perfecto para empresas con volumen alto de soporte. Integración directa con ChatGPT posible.',
  },
];

// Translations
const t = {
  es: {
    stackTitle: 'Tu Stack Recomendado',
    basedOnNeeds: 'Basado en tus necesidades, te recomendamos:',
    estimatedCost: 'Coste estimado mensual',
    implementationTime: 'Tiempo de implementación',
    roiExpected: 'ROI esperado',
    implementationDays: '2-5 días',
    roiHours: 'Ahorro de ~15h/semana',
    scoreLabel: 'Puntuación',
    perMonth: '/mes',
    recommendedTools: 'Herramientas Recomendadas',
    noResultsTitle: 'No hay herramientas disponibles',
    noResultsMessage: 'Intenta con otros términos o ajusta tu búsqueda para encontrar herramientas que coincidan mejor con tus necesidades.',
    matchPercent: 'de coincidencia',
    startOver: 'Volver a empezar',
    viewDetails: 'Ver detalles',
    free: 'Gratis',
    whyThisTool: 'Por qué esta herramienta',
    mainFeatures: 'Features principales',
    visitWebsite: 'Visitar web',
    personalizedResults: 'Resultados personalizados',
    resetButton: 'Hacer otra recomendación',
    unlockPremium: 'Desbloquear Premium para más recomendaciones',
    yourToolIdeal: 'Encuentra tu herramienta ideal',
    tellUsWhat: 'Dinos qué necesitas y te recomendaremos las mejores opciones',
    intelligentRecommender: 'Recomendador Inteligente',
    guidedWizard: 'Wizard guiado',
    conversationalMode: 'Modo conversacional',
    describeSituation: 'Describe tu situación',
    naturalLanguage: 'Escribe en lenguaje natural qué necesitas resolver. Cuanto más detalles, mejores recomendaciones.',
    analyzing: 'Analizando...',
    searching: 'Buscando herramientas...',
    workingOnIt: 'El Recomendador está buscando tus herramientas perfectas. Un momento...',
    getRecommendations: 'Obtener recomendaciones',
    previous: 'Anterior',
    next: 'Siguiente',
    stepOf: 'Paso %d de %d',
    exampleQueries: 'Ejemplos de consultas:',
  },
  en: {
    stackTitle: 'Your Recommended Stack',
    basedOnNeeds: 'Based on your needs, we recommend:',
    estimatedCost: 'Estimated monthly cost',
    implementationTime: 'Implementation time',
    roiExpected: 'Expected ROI',
    implementationDays: '2-5 days',
    roiHours: '~15h/week saved',
    scoreLabel: 'Score',
    perMonth: '/mo',
    recommendedTools: 'Recommended Tools',
    noResultsTitle: 'No tools available',
    noResultsMessage: 'Try different terms or adjust your search to find tools that better match your needs.',
    matchPercent: 'match',
    startOver: 'Start over',
    viewDetails: 'View details',
    free: 'Free',
    whyThisTool: 'Why this tool',
    mainFeatures: 'Main features',
    visitWebsite: 'Visit website',
    personalizedResults: 'Personalized results',
    resetButton: 'Make another recommendation',
    unlockPremium: 'Unlock Premium for more recommendations',
    yourToolIdeal: 'Find your ideal tool',
    tellUsWhat: 'Tell us what you need and we\'ll recommend the best options',
    intelligentRecommender: 'Intelligent Recommender',
    guidedWizard: 'Guided wizard',
    conversationalMode: 'Conversational mode',
    describeSituation: 'Describe your situation',
    naturalLanguage: 'Write in natural language what you need to solve. The more details, the better recommendations.',
    analyzing: 'Analyzing...',
    searching: 'Searching tools...',
    workingOnIt: 'The Recommender is finding your perfect tools. One moment...',
    getRecommendations: 'Get recommendations',
    previous: 'Previous',
    next: 'Next',
    stepOf: 'Step %d of %d',
    exampleQueries: 'Example queries:',
  },
};

export default function RecommenderPage() {
  const { lang } = useLanguage();
  const translations = t[lang] || t.es;

  const [mode, setMode] = useState<'wizard' | 'conversational'>('wizard');
  const [wizardStep, setWizardStep] = useState(0);
  const [wizardAnswers, setWizardAnswers] = useState<Record<string, string>>({});

  // Filtros duros
  const [filterFreeOnly, setFilterFreeOnly] = useState(false);
  const [filterApiOnly, setFilterApiOnly] = useState(false);
  const [filterMaxPrice, setFilterMaxPrice] = useState<number>(500);
  const [conversationalInput, setConversationalInput] = useState('');
  const [interpretedQuery, setInterpretedQuery] = useState('');
  const [autoSubmitEnabled, setAutoSubmitEnabled] = useState(true);
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const currentStep = wizardSteps[wizardStep];

  const handleWizardAnswer = (questionId: string, value: string) => {
    setWizardAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleWizardNext = () => {
    if (wizardStep < wizardSteps.length - 1) {
      setWizardStep((prev) => prev + 1);
    } else {
      handleGetRecommendations();
    }
  };

  const handleWizardBack = () => {
    if (wizardStep > 0) {
      setWizardStep((prev) => prev - 1);
    }
  };

  const handleGetRecommendations = async () => {
    setIsLoading(true);
    try {
      const parts = Object.entries(wizardAnswers)
        .filter(([key, value]) => value && key !== 'use_case')
        .map(([key, value]) => {
          const step = wizardSteps.find(s => s.id === key);
          const option = step?.options?.find(o => o.value === value);
          return option ? (lang === 'es' ? option.label_es : option.label_en) : value;
        });

      const useCase = wizardAnswers.use_case || '';
      const query = `Necesito una herramienta de IA para: ${parts.join(', ')}. ${useCase}`.trim();

      const response = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, locale: lang, limit: 5 })
      });

      const data = await response.json();

      if (data.error) {
        console.error('API error:', data.error);
        setShowResults(true);
        return;
      }

      if (data.tools && data.tools.length > 0) {
        window.__agentiaRecommendations = data.tools.map((tool: any) => ({
          tool: {
            id: tool.id,
            name: tool.name,
            slug: tool.slug,
            tagline: tool.tagline || tool.name,
            description: tool.description || '',
            category: tool.category || 'other',
            pricing_type: tool.pricing?.type || 'free',
            price_monthly: tool.pricing?.monthly || 0,
            website_url: tool.website_url || '#',
            logo_url: tool.logo_url || '',
            api_available: !!tool.api_available,
            features: tool.features || [],
            use_cases: [],
            pros: tool.pros || [],
            cons: tool.cons || [],
            avg_rating: tool.rating || 4.0,
            upvotes: tool.upvotes ?? 0,
            is_featured: tool.is_featured || false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          score: tool.similarity || 80,
          reason: tool.best_for || `Recomendada con ${tool.similarity}% de ${translations.matchPercent}`
        }));
      }

      setShowResults(true);
    } catch (err) {
      console.error('Recommendation error:', err);
      setShowResults(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConversationalSubmit = async () => {
    if (!conversationalInput.trim()) return;
    setIsLoading(true);
    try {
      const query = conversationalInput;
      const response = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, locale: lang, limit: 5 })
      });

      const data = await response.json();

      if (data.tools && data.tools.length > 0) {
        window.__agentiaRecommendations = data.tools.map((tool: any) => ({
          tool: {
            id: tool.id,
            name: tool.name,
            slug: tool.slug,
            tagline: tool.tagline || tool.name,
            description: tool.description || '',
            category: tool.category || 'other',
            pricing_type: tool.pricing?.type || 'free',
            price_monthly: tool.pricing?.monthly || 0,
            website_url: tool.website_url || '#',
            logo_url: tool.logo_url || '',
            api_available: !!tool.api_available,
            features: tool.features || [],
            use_cases: [],
            pros: tool.pros || [],
            cons: tool.cons || [],
            avg_rating: tool.rating || 4.0,
            upvotes: tool.upvotes ?? 0,
            is_featured: tool.is_featured || false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          score: tool.similarity || 80,
          reason: tool.best_for || `Recomendada con ${tool.similarity}% de ${translations.matchPercent}`
        }));
      }

      setShowResults(true);
    } catch (err) {
      console.error('Conversational recommendation error:', err);
      setShowResults(true);
    } finally {
      setIsLoading(false);
    }
  };

  const resetRecommender = () => {
    setWizardStep(0);
    setWizardAnswers({});
    setConversationalInput('');
    setInterpretedQuery('');
    setShowResults(false);
    setIsLoading(false);
  };

  // =====================================================
  // Debounce auto-submit (Fase 2.C) + query interpretada (Fase 2.D)
  // =====================================================
  // Cuando el usuario deja de escribir 1.5s, auto-envía la búsqueda.
  // Muestra la query que se enviará al backend para que el usuario vea
  // exactamente cómo se interpreta su texto.
  useEffect(() => {
    if (!autoSubmitEnabled) return;
    if (!conversationalInput.trim()) {
      setInterpretedQuery('');
      return;
    }
    setInterpretedQuery(conversationalInput); // Mostrar mientras escribe
    const timer = setTimeout(() => {
      // Auto-enviar solo si tiene más de 8 chars y no está loading
      if (conversationalInput.trim().length >= 8 && !isLoading) {
        handleConversationalSubmit();
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, [conversationalInput, autoSubmitEnabled]);

  // Results View - use client-side only access to window
  // IMPORTANT: Don't fall back to hardcoded sampleRecommendations - show empty state instead
  const recommendations = typeof window !== 'undefined' ? (window.__agentiaRecommendations || []) : [];

  // Filtro duro client-side sobre los resultados del embedding
  const filteredRecommendations = recommendations.filter((rec: any) => {
    if (filterFreeOnly && rec.tool.pricing_type !== 'free' && rec.tool.pricing_type !== 'freemium') return false;
    if (filterApiOnly && !rec.tool.api_available) return false;
    const price = rec.tool.price_monthly || 0;
    if (price > 0 && price > filterMaxPrice) return false;
    return true;
  });

  // Dynamic summary calculations from actual recommended tools (based on filtered set)
  const prices = filteredRecommendations.map((r: any) => r.tool.price_monthly || 0).filter((p: number) => p > 0);
  const totalMonthly = prices.reduce((s: number, p: number) => s + p, 0);
  const avgMonthly = prices.length > 0 ? Math.round(totalMonthly / prices.length) : 0;
  const minMonthly = prices.length > 0 ? Math.min(...prices) : 0;
  const maxMonthly = prices.length > 0 ? Math.max(...prices) : 0;
  const roiHoursTotal = Math.min(filteredRecommendations.length * 5, 20);
  const roiHoursPerTool = recommendations.length > 0 ? Math.max(3, Math.round(18 / recommendations.length)) : 0;
  const implDaysMap: Record<number, string> = { 1: '1', 2: '1-2', 3: '1-3', 4: '2-4', 5: '2-5' };
  const implDaysKey = Math.min(filteredRecommendations.length, 5) as keyof typeof implDaysMap;
  const dynImplDays = implDaysMap[implDaysKey] || '1-3';

  if (showResults) {
    return (
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="bg-dark text-white py-12">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-6 w-6 text-accent" />
              <Badge variant="secondary" className="bg-accent text-dark">{translations.personalizedResults}</Badge>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">{translations.stackTitle}</h1>
            <p className="text-gray-300">{translations.basedOnNeeds}</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8 max-w-5xl">
          {/* Summary Card */}
          <Card className="mb-8 border-accent/50 bg-accent/5">
            <CardContent className="p-6">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-accent/20 flex items-center justify-center">
                    <DollarSign className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{translations.estimatedCost}</p>
                    <p className="text-2xl font-bold">{minMonthly > 0 && maxMonthly > 0 ? (minMonthly === maxMonthly ? `$${minMonthly}` : `$${minMonthly} - $${maxMonthly}`) : translations.free}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-accent/20 flex items-center justify-center">
                    <Clock className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{translations.implementationTime}</p>
                    <p className="text-xl font-bold">{dynImplDays}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-accent/20 flex items-center justify-center">
                    <Lightbulb className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{translations.roiExpected}</p>
                    <p className="text-xl font-bold">{lang === 'es' ? `Ahorro de ~${roiHoursTotal}h/semana` : `~${roiHoursTotal}h/week saved`}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recommended Tools */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-bold">{translations.recommendedTools}</h2>
              <div className="flex flex-wrap items-center gap-3 ml-auto">
                {/* Toggle: Solo gratuitas */}
                <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={filterFreeOnly}
                    onChange={(e) => setFilterFreeOnly(e.target.checked)}
                    className="w-4 h-4 accent-accent"
                  />
                  {lang === 'es' ? 'Solo gratuitas' : 'Free only'}
                </label>
                {/* Toggle: Solo con API */}
                <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={filterApiOnly}
                    onChange={(e) => setFilterApiOnly(e.target.checked)}
                    className="w-4 h-4 accent-accent"
                  />
                  {lang === 'es' ? 'Solo con API' : 'API only'}
                </label>
                {/* Precio máximo */}
                <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
                  {lang === 'es' ? 'Max:' : 'Max:'}
                  <select
                    value={filterMaxPrice}
                    onChange={(e) => setFilterMaxPrice(Number(e.target.value))}
                    className="border border-input bg-background rounded-md px-2 py-1 text-sm"
                  >
                    <option value={500}>$500</option>
                    <option value={200}>$200</option>
                    <option value={100}>$100</option>
                    <option value={50}>$50</option>
                    <option value={20}>$20</option>
                    <option value={0}>{lang === 'es' ? 'Gratis' : 'Free'}</option>
                  </select>
                </label>
                {(filterFreeOnly || filterApiOnly || filterMaxPrice < 500) && (
                  <button
                    onClick={() => { setFilterFreeOnly(false); setFilterApiOnly(false); setFilterMaxPrice(500); }}
                    className="text-xs text-accent hover:underline"
                  >
                    {lang === 'es' ? 'Limpiar' : 'Clear'}
                  </button>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
              <span>
                {filteredRecommendations.length !== recommendations.length
                  ? `${lang === 'es'
                      ? `${filteredRecommendations.length} de ${recommendations.length} herramientas`
                      : `${filteredRecommendations.length} of ${recommendations.length} tools`
                    }`
                  : `${recommendations.length} ${lang === 'es' ? 'herramientas' : 'tools'}`
                }
              </span>
            </div>
            {filteredRecommendations.length === 0 && recommendations.length > 0 && (
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-muted-foreground">
                    {lang === 'es'
                      ? 'Ningún resultado con los filtros activos. Prueba a limpiarlos.'
                      : 'No results match the active filters. Try clearing them.'}
                  </p>
                </CardContent>
              </Card>
            )}
            {recommendations.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Sparkles className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-xl font-semibold mb-2">{translations.noResultsTitle}</h3>
                  <p className="text-muted-foreground">
                    {translations.noResultsMessage}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {filteredRecommendations.map((rec, index) => {
                  const isSelected = selectedForCompare.includes(rec.tool.id);
                  return (
                  <Card key={rec.tool.id} className={`overflow-hidden ${isSelected ? 'ring-2 ring-accent' : ''}`}>
                    <div className="flex flex-col md:flex-row">
                      <div className="md:w-1/3 bg-muted/30 p-6">
                        {/* Checkbox de comparación */}
                        <div className="flex items-center gap-2 mb-3">
                          <input
                            type="checkbox"
                            id={`compare-${rec.tool.id}`}
                            checked={isSelected}
                            onChange={() => {
                              setSelectedForCompare(prev =>
                                prev.includes(rec.tool.id)
                                  ? prev.filter(id => id !== rec.tool.id)
                                  : prev.length < 5
                                    ? [...prev, rec.tool.id]
                                    : prev
                              );
                            }}
                            className="rounded w-4 h-4 accent-accent"
                          />
                          <label htmlFor={`compare-${rec.tool.id}`} className="text-xs cursor-pointer select-none">
                            {lang === 'es' ? 'Seleccionar para comparar' : 'Select to compare'}
                          </label>
                        </div>
                        <div className="flex items-start gap-4">
                          <div className="h-14 w-14 shrink-0">
                            {rec.tool.logo_url ? (
                              <img
                                src={rec.tool.logo_url}
                                alt={`${rec.tool.name} logo`}
                                loading="lazy"
                                decoding="async"
                                className="h-14 w-14 rounded-xl object-contain bg-white p-1.5 border"
                                onError={(e) => {
                                  const img = e.target as HTMLImageElement;
                                  img.style.display = 'none';
                                  const fallback = img.nextElementSibling as HTMLElement;
                                  if (fallback) fallback.style.display = 'flex';
                                }}
                              />
                            ) : null}
                            <div
                              className={`h-14 w-14 rounded-xl bg-primary items-center justify-center text-2xl font-bold text-white ${rec.tool.logo_url ? 'hidden' : 'flex'}`}
                            >
                              {rec.tool.name.charAt(0)}
                            </div>
                          </div>
                          <div>
                            <h3 className="text-xl font-semibold">{rec.tool.name}</h3>
                            <p className="text-sm text-muted-foreground">{rec.tool.tagline}</p>
                            <div className="flex items-center gap-1 mt-2 text-sm text-muted-foreground">
                              <ThumbsUp className="h-3.5 w-3.5" />
                              <span className="font-medium">{rec.tool.upvotes ?? 0}</span>
                              <span className="text-xs">{lang === 'es' ? 'votos' : 'votes'}</span>
                            </div>
                          </div>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <Badge variant="secondary">{rec.tool.category}</Badge>
                          <Badge className={
                            rec.tool.pricing_type === 'free' ? 'bg-green-100 text-green-800' :
                            rec.tool.pricing_type === 'paid' ? 'bg-purple-100 text-purple-800' :
                            'bg-blue-100 text-blue-800'
                          }>
                            {rec.tool.pricing_type === 'free' ? translations.free : rec.tool.pricing_type === 'freemium' ? 'Freemium' : `$${rec.tool.price_monthly}${translations.perMonth}`}
                          </Badge>
                          {rec.tool.api_available && (
                            <Badge variant="outline" className="gap-1">
                              <Zap className="h-3 w-3" /> API
                            </Badge>
                          )}
                        </div>
                        <div className="mt-4">
                          <p className="text-sm font-medium text-accent mb-1">{translations.scoreLabel}: {rec.score}%</p>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-accent"
                              style={{ width: `${rec.score}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="md:w-2/3 p-6">
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          {translations.whyThisTool}
                        </h4>
                        <p className="text-muted-foreground mb-4">{rec.reason}</p>
                        {/* Fase 3.A: Match reasons */}
                        {((rec.tool as any).match_reasons || []).length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-4">
                            {((rec.tool as any).match_reasons as string[]).map((reason: string, i: number) => (
                              <span key={i} className="text-xs bg-accent/10 text-accent border border-accent/20 rounded-full px-2 py-1">
                                ✓ {reason}
                              </span>
                            ))}
                          </div>
                        )}
                        <h4 className="font-semibold mb-2">{translations.mainFeatures}</h4>
                        <ul className="grid grid-cols-2 gap-2 mb-4">
                          {rec.tool.features.slice(0, 4).map((feature: string, i: number) => (
                            <li key={i} className="text-sm flex items-center gap-2">
                              <CheckCircle className="h-3 w-3 text-green-600" />
                              {feature}
                            </li>
                          ))}
                        </ul>
                        <div className="flex gap-3">
                          <Link href={`/herramienta/${rec.tool.slug}`} className="inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground hover:bg-primary/80 h-9 px-3 gap-1.5 text-sm font-medium flex-1">
                            {translations.viewDetails}
                            <ExternalLink className="ml-2 h-4 w-4" />
                          </Link>
                          <a href={rec.tool.website_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center rounded-lg border border-input bg-background hover:bg-muted h-9 px-3 gap-1.5 text-sm font-medium">
                            {translations.visitWebsite}
                          </a>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
                })}
              </div>
            )}
          </div>

          {/* Botón flotante comparar (Fase 3.B) */}
          {selectedForCompare.length >= 2 && (
            <div className="fixed bottom-6 right-6 z-50">
              <a
                href={`/comparativas?tools=${selectedForCompare.join(',')}`}
                className="inline-flex items-center gap-2 bg-accent text-dark font-semibold rounded-full px-6 py-3 shadow-lg hover:bg-accent/90 transition-colors"
              >
                <Sliders className="h-5 w-5" />
                {lang === 'es'
                  ? `Comparar ${selectedForCompare.length} herramientas`
                  : `Compare ${selectedForCompare.length} tools`}
              </a>
            </div>
          )}

          {/* Affiliate Disclaimer */}
          <Card className="mt-8 bg-muted/50">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground text-center">
                {lang === 'es'
                  ? 'Algunos enlaces pueden ser de afiliado. Esto no afecta tu precio ni nuestra objetividad.'
                  : 'Some links may be affiliate links. This does not affect your price or our objectivity.'}
                <Link href="/afiliados" className="text-accent ml-1">
                  {lang === 'es' ? 'Más info sobre afiliados →' : 'More about affiliates →'}
                </Link>
              </p>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            <Button variant="outline" onClick={resetRecommender}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              {translations.resetButton}
            </Button>
            <Link href="/precios" className="inline-flex items-center justify-center rounded-lg text-sm font-medium whitespace-nowrap transition-all h-8 gap-1.5 px-2.5">
              <Sparkles className="mr-2 h-4 w-4" />
              {translations.unlockPremium}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Input View
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-dark text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-6 w-6 text-accent" />
            <Badge variant="secondary" className="bg-accent text-dark">{translations.intelligentRecommender}</Badge>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">{translations.yourToolIdeal}</h1>
          <p className="text-gray-300">{translations.tellUsWhat}</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Tabs value={mode} onValueChange={(v) => setMode(v as 'wizard' | 'conversational')}>
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="wizard" className="gap-2">
              <Zap className="h-4 w-4" />
              {translations.guidedWizard}
            </TabsTrigger>
            <TabsTrigger value="conversational" className="gap-2">
              <Sparkles className="h-4 w-4" />
              {translations.conversationalMode}
            </TabsTrigger>
          </TabsList>

          {/* Wizard Mode */}
          <TabsContent value="wizard">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{lang === 'es' ? currentStep.question_es : currentStep.question_en}</CardTitle>
                  <Badge variant="outline">
                    {translations.stepOf.replace('%d', String(wizardStep + 1)).replace('%d', String(wizardSteps.length))}
                  </Badge>
                </div>
                <Progress value={(wizardStep / wizardSteps.length) * 100} className="mt-2" />
              </CardHeader>
              <CardContent className="space-y-6">
                {currentStep.type === 'single' && currentStep.options && (
                  <RadioGroup
                    value={wizardAnswers[currentStep.id] || ''}
                    onValueChange={(v) => handleWizardAnswer(currentStep.id, v)}
                    className="grid grid-cols-1 md:grid-cols-2 gap-3"
                  >
                    {currentStep.options.map((option) => (
                      <Label
                        key={option.value}
                        htmlFor={option.value}
                        className={`flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-colors hover:bg-muted ${
                          wizardAnswers[currentStep.id] === option.value ? 'border-accent bg-accent/5' : ''
                        }`}
                      >
                        <RadioGroupItem value={option.value} id={option.value} />
                        <span className="text-2xl">{option.icon}</span>
                        <span className="font-medium">{lang === 'es' ? option.label_es : option.label_en}</span>
                      </Label>
                    ))}
                  </RadioGroup>
                )}

                {currentStep.type === 'text' && (
                  <Textarea
                    value={wizardAnswers[currentStep.id] || ''}
                    onChange={(e) => handleWizardAnswer(currentStep.id, e.target.value)}
                    placeholder={lang === 'es' ? currentStep.placeholder_es : currentStep.placeholder_en}
                    rows={4}
                  />
                )}

                <Separator />

                <div className="flex justify-between">
                  <Button
                    variant="outline"
                    onClick={handleWizardBack}
                    disabled={wizardStep === 0}
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    {translations.previous}
                  </Button>
                  <Button
                    onClick={handleWizardNext}
                    disabled={!wizardAnswers[currentStep.id] || (wizardStep === wizardSteps.length - 1 && isLoading)}
                  >
                    {wizardStep === wizardSteps.length - 1 ? (
                      isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          {translations.searching}
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-4 w-4" />
                          {translations.getRecommendations}
                        </>
                      )
                    ) : (
                      <>
                        {translations.next}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
                {wizardStep === wizardSteps.length - 1 && isLoading && (
                  <div className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{translations.workingOnIt}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Conversational Mode */}
          <TabsContent value="conversational">
            <Card>
              <CardHeader>
                <CardTitle>{translations.describeSituation}</CardTitle>
                <CardDescription>
                  {translations.naturalLanguage}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <Textarea
                  value={conversationalInput}
                  onChange={(e) => setConversationalInput(e.target.value)}
                  placeholder={lang === 'es' ? 'Ej: Quiero automatizar la generación de informes mensuales de ventas y enviarlos automáticamente por email a mi equipo. Somos 5 personas y tenemos presupuesto de unos 100€/mes.' : 'E.g: I want to automate our monthly sales reporting and email it automatically to my team. We are 5 people with a budget of around $100/month.'}
                  rows={6}
                />
                {/* Fase 2.D: Query interpretada */}
                {interpretedQuery && conversationalInput.trim() && (
                  <div className="text-xs text-muted-foreground bg-muted/40 rounded-md px-3 py-2 border border-dashed">
                    <span className="font-semibold">
                      {lang === 'es' ? '📝 Buscaremos:' : '📝 We will search:'}
                    </span>{' '}
                    <span className="italic">"{interpretedQuery}"</span>
                  </div>
                )}
                {/* Fase 2.C: Toggle auto-submit */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <input
                    type="checkbox"
                    id="auto-submit"
                    checked={autoSubmitEnabled}
                    onChange={(e) => setAutoSubmitEnabled(e.target.checked)}
                    className="rounded"
                  />
                  <label htmlFor="auto-submit" className="cursor-pointer">
                    {lang === 'es' ? 'Buscar automáticamente al dejar de escribir' : 'Auto-search when I stop typing'}
                  </label>
                </div>
                <div className="flex justify-end">
                  <Button
                    onClick={handleConversationalSubmit}
                    disabled={!conversationalInput.trim() || isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Sparkles className="mr-2 h-4 w-4 animate-spin" />
                        {translations.analyzing}
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-4 w-4" />
                        {translations.getRecommendations}
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Example prompts */}
            <div className="mt-6">
              <p className="text-sm text-muted-foreground mb-3">{translations.exampleQueries}</p>
              <div className="flex flex-wrap gap-2">
                {(lang === 'es'
                  ? [
                      'Automatizar soporte al cliente de mi e-commerce',
                      'Crear contenido para redes sociales',
                      'Análisis predictivo de ventas',
                      'Asistente virtual para agenda y tareas',
                    ]
                  : [
                      'Automate customer support for my e-commerce',
                      'Create content for social media',
                      'Predictive sales analytics',
                      'Virtual assistant for scheduling and tasks',
                    ]
                ).map((example) => (
                  <Button
                    key={example}
                    variant="outline"
                    size="sm"
                    className="text-xs"
                    onClick={() => setConversationalInput(example)}
                  >
                    {example}
                  </Button>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
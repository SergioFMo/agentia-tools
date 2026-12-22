'use client';
import { createContext, useContext, ReactNode } from 'react';
import { useLanguageValue } from '@/lib/use-local-storage-value';
import { useRouter } from 'next/navigation';

export type Locale = 'es' | 'en';

const STORAGE_KEY = 'agentia-lang';

const translations = {
  es: {
    nav: {
      tools: 'Herramientas',
      recommender: 'Recomendador',
      comparisons: 'Comparativas',
      pricing: 'Precios',
    },
    cta: {
      tryRecommender: 'Probar Recomendador',
      viewPricing: 'Ver Precios',
    },
    home: {
      heroTitle: 'Encuentra la herramienta de IA perfecta para tu negocio',
      heroSubtitle: 'Nuestro recomendador inteligente analiza miles de herramientas para sugerirte las más adecuadas según tus necesidades específicas.',
      recommenderActive: 'El Recomendador Inteligente está activo',
      tryRecommender: 'Probar el Recomendador',
      exploreDirectory: 'Explorar Directorio',
      exploreByCategory: 'Explora por categoría',
      tools: 'herramientas',
      featuredTools: 'Herramientas Destacadas',
      mostValued: 'Las más valoradas por nuestra comunidad',
      verTodas: 'Ver todas',
      howItWorks: 'Cómo funciona',
      describeNeed: '1. Describe tu necesidad',
      describeNeedDesc: 'Usa el Wizard guiado o habla en lenguaje natural sobre qué necesitas resolver.',
      aiAnalyzes: '2. IA analiza opciones',
      aiAnalyzesDesc: 'Nuestro algoritmo evalúa cientos de herramientas considerando precios, features y opiniones.',
      getRecommendations: '3. Recibe recomendaciones',
      getRecommendationsDesc: 'Obtén un stack personalizado con comparativas, costes y enlaces de afiliado.',
      readyToFind: '¿Listo para encontrar tu herramienta ideal?',
      joinProfessionals: 'Únete a miles de profesionales que ya usan nuestro recomendador para ahorrar tiempo y dinero.',
      startNow: 'Comenzar ahora — Es gratis',
      intelligentRecommender: 'Recomendador Inteligente',
    },
    homeCategories: {
      writing: 'Escritura',
      image: 'Imágenes',
      video: 'Vídeo',
      audio: 'Audio',
      code: 'Código',
      chatbots: 'Chatbots',
      productivity: 'Productividad',
      marketing: 'Marketing',
      research: 'Investigación',
      design: 'Diseño',
      analytics: 'Analítica',
      business: 'Negocios',
      other: 'Otros',
    },
    categories: {
      all: 'Todas',
      writing: 'Generación de texto',
      image: 'Creación de imágenes',
      video: 'Producción de vídeo',
      audio: 'Voz y audio',
      code: 'Asistencia de código',
      chatbots: 'Chatbots y asistentes',
      productivity: 'Productividad',
      marketing: 'Marketing y SEO',
      research: 'Investigación y datos',
      design: 'Diseño creativo',
      analytics: 'Analítica y BI',
      business: 'Negocio y ventas',
      other: 'Otros',
    },
    toolsPage: {
      directoryTitle: 'Directorio de Herramientas IA',
      filters: 'Filtros',
      allPrices: 'Todos los precios',
      sortBy: 'Ordenar por',
      popularity: 'Popularidad',
      rating: 'Valoración',
      newest: 'Más recientes',
      name: 'Nombre',
      searchPlaceholder: 'Buscar herramientas...',
      noResults: 'No se encontraron herramientas',
      clearFilters: 'Limpiar filtros',
    },
    pricing: {
      title: 'Planes y Precios',
      subtitle: 'Elige el plan que mejor se adapte a tus necesidades. Todos los planes incluyen acceso al directorio.',
      monthly: 'Mensual',
      yearly: 'Anual',
      save: 'Ahorra',
      perMonth: '/mes',
      perYear: '/año',
      features: 'Características',
      recommendations: 'recomendaciones',
      unlimited: 'Ilimitadas',
      popular: 'Popular',
      getStarted: 'Empezar',
      faqTitle: 'Preguntas Frecuentes',
    },
    recommender: {
      guidedWizard: 'Wizard guiado',
      conversationalMode: 'Modo conversacional',
      describeSituation: 'Describe tu situación',
      naturalLanguageHint: 'Escribe en lenguaje natural qué necesitas resolver. Cuanto más detalles, mejores recomendaciones.',
      analyzing: 'Analizando...',
      getRecommendations: 'Obtener recomendaciones',
      previous: 'Anterior',
      next: 'Siguiente',
      stepOf: 'Paso %d de %d',
      exampleQueries: 'Ejemplos de consultas:',
    },
    footer: {
      quickLinks: 'Enlaces rápidos',
      legal: 'Legal',
      contact: 'Contacto',
      directory: 'El directorio inteligente de herramientas de IA para empresas y profesionales.',
      privacy: 'Privacidad',
      terms: 'Términos',
      cookies: 'Cookies',
      aboutUs: 'Sobre nosotros',
      copyright: 'Todos los derechos reservados.',
      newsletterTitle: 'Novedades de IA en tu correo',
      newsletterDesc: 'Cada semana: las mejores herramientas nuevas, comparativas y trucos. Sin spam.',
      newsletterPlaceholder: 'tu@email.com',
      newsletterCta: 'Suscribirme',
      newsletterOk: '¡Listo! Estás suscrito.',
      newsletterAlready: 'Ya estabas suscrito. ¡Gracias!',
      newsletterError: 'No se pudo completar. Inténtalo de nuevo en unos minutos.',
      newsletterHint: '1 email semanal · date de baja cuando quieras · sin spam',
    },
    common: {
      free: 'Gratis',
      perMonth: '/mes',
    },
  },
  en: {
    nav: {
      tools: 'Tools',
      recommender: 'Recommender',
      comparisons: 'Comparisons',
      pricing: 'Pricing',
    },
    cta: {
      tryRecommender: 'Try Recommender',
      viewPricing: 'View Pricing',
    },
    home: {
      heroTitle: 'Find the perfect AI tool for your business',
      heroSubtitle: 'Our intelligent recommender analyzes thousands of tools to suggest the most suitable ones based on your specific needs.',
      recommenderActive: 'The Intelligent Recommender is active',
      tryRecommender: 'Try the Recommender',
      exploreDirectory: 'Explore Directory',
      exploreByCategory: 'Explore by category',
      tools: 'tools',
      featuredTools: 'Featured Tools',
      mostValued: 'Most valued by our community',
      verTodas: 'View all',
      howItWorks: 'How it works',
      describeNeed: '1. Describe your need',
      describeNeedDesc: 'Use the guided Wizard or speak in natural language about what you need to solve.',
      aiAnalyzes: '2. AI analyzes options',
      aiAnalyzesDesc: 'Our algorithm evaluates hundreds of tools considering prices, features and reviews.',
      getRecommendations: '3. Get recommendations',
      getRecommendationsDesc: 'Get a personalized stack with comparisons, costs and affiliate links.',
      readyToFind: 'Ready to find your ideal tool?',
      joinProfessionals: 'Join thousands of professionals who already use our recommender to save time and money.',
      startNow: "Start now — It's free",
      intelligentRecommender: 'Intelligent Recommender',
    },
    homeCategories: {
      writing: 'Writing',
      image: 'Images',
      video: 'Video',
      audio: 'Audio',
      code: 'Code',
      chatbots: 'Chatbots',
      productivity: 'Productivity',
      marketing: 'Marketing',
      research: 'Research',
      design: 'Design',
      analytics: 'Analytics',
      business: 'Business',
      other: 'Other',
    },
    categories: {
      all: 'All',
      writing: 'Text Generation',
      image: 'Image Generation',
      video: 'Video Production',
      audio: 'Voice & Audio',
      code: 'Code Assistance',
      chatbots: 'Chatbots',
      productivity: 'Productivity',
      marketing: 'Marketing & SEO',
      research: 'Research & Data',
      design: 'Creative Design',
      analytics: 'Analytics & BI',
      business: 'Business & Sales',
      other: 'Other',
    },
    toolsPage: {
      directoryTitle: 'AI Tools Directory',
      filters: 'Filters',
      allPrices: 'All prices',
      sortBy: 'Sort by',
      popularity: 'Popularity',
      rating: 'Rating',
      newest: 'Newest',
      name: 'Name',
      searchPlaceholder: 'Search tools...',
      noResults: 'No tools found',
      clearFilters: 'Clear filters',
    },
    pricing: {
      title: 'Plans & Pricing',
      subtitle: 'Choose the plan that best fits your needs. All plans include directory access.',
      monthly: 'Monthly',
      yearly: 'Yearly',
      save: 'Save',
      perMonth: '/mo',
      perYear: '/yr',
      features: 'Features',
      recommendations: 'recommendations',
      unlimited: 'Unlimited',
      popular: 'Popular',
      getStarted: 'Get Started',
      faqTitle: 'Frequently Asked Questions',
    },
    recommender: {
      guidedWizard: 'Guided wizard',
      conversationalMode: 'Conversational mode',
      describeSituation: 'Describe your situation',
      naturalLanguageHint: 'Write in natural language what you need to solve. The more details, the better recommendations.',
      analyzing: 'Analyzing...',
      getRecommendations: 'Get recommendations',
      previous: 'Previous',
      next: 'Next',
      stepOf: 'Step %d of %d',
      exampleQueries: 'Example queries:',
    },
    footer: {
      quickLinks: 'Quick links',
      legal: 'Legal',
      contact: 'Contact',
      directory: 'The intelligent directory of AI tools for businesses and professionals.',
      privacy: 'Privacy',
      terms: 'Terms',
      cookies: 'Cookies',
      aboutUs: 'About us',
      copyright: 'All rights reserved.',
      newsletterTitle: 'AI news in your inbox',
      newsletterDesc: 'Weekly: the best new tools, comparisons and tips. No spam.',
      newsletterPlaceholder: 'you@email.com',
      newsletterCta: 'Subscribe',
      newsletterOk: 'Done! You are subscribed.',
      newsletterAlready: 'You were already subscribed. Thanks!',
      newsletterError: 'Could not complete. Please try again in a few minutes.',
      newsletterHint: '1 weekly email · unsubscribe anytime · no spam',
    },
    common: {
      free: 'Free',
      perMonth: '/mo',
    },
  },
} as const;

type Translations = typeof translations.es | typeof translations.en;

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Translations;
  isSpanish: boolean;
  isEnglish: boolean;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const router = useRouter();

  // The stored preference is read through `useSyncExternalStore` instead of a
  // `useEffect` + `setState`: React 19 flags synchronous setState inside an
  // effect because it cascades an extra render on every mount. The server
  // snapshot reports "nothing stored", so the first client render matches
  // the SSR markup and there is no hydration mismatch.
  const [storedLocale, setStoredLocale] = useLanguageValue<Locale>(STORAGE_KEY);

  // Fall back to the browser language when the user has never chosen one.
  // The hook returns `null` when nothing is stored, so this fallback is
  // reachable — with the previous `?? 'es'` default it was dead code and
  // English browsers were served Spanish.
  const locale: Locale =
    storedLocale ??
    (typeof navigator !== 'undefined' && navigator.language.startsWith('en') ? 'en' : 'es');

  const setLocale = (newLocale: Locale) => {
    setStoredLocale(newLocale);
    document.cookie = `${STORAGE_KEY}=${newLocale};path=/;max-age=31536000`;
    // Refrescar Server Components (listado /herramientas renderiza según cookie)
    router.refresh();
  };

  // Always render with 'es' on server to prevent hydration mismatch
  const safeLocale = locale;
  const t = translations[safeLocale];

  return (
    <LanguageContext.Provider value={{
      locale: safeLocale,
      setLocale,
      t,
      isSpanish: safeLocale === 'es',
      isEnglish: safeLocale === 'en',
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    return {
      locale: 'es' as Locale,
      lang: 'es' as Locale,
      setLocale: () => {},
      setLang: () => {},
      t: translations.es,
      isSpanish: true,
      isEnglish: false,
    };
  }
  return {
    ...context,
    lang: context.locale,
    setLang: context.setLocale,
  };
}

export { translations };
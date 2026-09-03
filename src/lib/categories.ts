/**
 * Categorías oficiales de Agentia Tools
 * Fuente única de verdad para taxonomy en frontend y backend.
 * Cualquier script que cree/actualice tools debe usar estos slugs.
 */

export const CATEGORIES = [
  { slug: 'writing',       icon: '/icons/cat-writing.svg',      es: 'Generación de texto', en: 'Text Generation' },
  { slug: 'image',         icon: '/icons/cat-image.svg',       es: 'Creación de imágenes', en: 'Image Generation' },
  { slug: 'video',         icon: '/icons/cat-video.svg',        es: 'Producción de vídeo', en: 'Video Production' },
  { slug: 'audio',         icon: '/icons/cat-audio.svg',        es: 'Voz y audio', en: 'Voice & Audio' },
  { slug: 'code',          icon: '/icons/cat-code.svg',         es: 'Asistencia de código', en: 'Code Assistance' },
  { slug: 'chatbots',      icon: '/icons/cat-chatbots.svg',     es: 'Chatbots y asistentes', en: 'Chatbots' },
  { slug: 'productivity',  icon: '/icons/cat-productivity.svg', es: 'Productividad', en: 'Productivity' },
  { slug: 'marketing',     icon: '/icons/cat-marketing.svg',    es: 'Marketing y SEO', en: 'Marketing & SEO' },
  { slug: 'research',      icon: '🔍', es: 'Investigación y datos', en: 'Research & Data' },
  { slug: 'design',        icon: '/icons/cat-image.svg',        es: 'Diseño creativo', en: 'Design' },
  { slug: 'analytics',     icon: '📊', es: 'Analítica y BI', en: 'Analytics & BI' },
  { slug: 'business',      icon: '💼', es: 'Negocio y ventas', en: 'Business & Sales' },
  { slug: 'other',         icon: '🔮', es: 'Otros', en: 'Other' },
] as const;

export type CategorySlug = typeof CATEGORIES[number]['slug'];

export const CATEGORY_SLUGS: CategorySlug[] = CATEGORIES.map(c => c.slug);

/** Helper para obtener el icono de una categoría */
export function getCategoryIcon(slug: string): string {
  return CATEGORIES.find(c => c.slug === slug)?.icon ?? '🔮';
}

/** Helper para obtener la etiqueta traducida */
export function getCategoryLabel(slug: string, locale: 'es' | 'en'): string {
  const c = CATEGORIES.find(x => x.slug === slug);
  if (!c) return slug;
  return locale === 'es' ? c.es : c.en;
}

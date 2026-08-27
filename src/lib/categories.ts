/**
 * Categorías oficiales de Agentia Tools
 * Fuente única de verdad para taxonomy en frontend y backend.
 * Cualquier script que cree/actualice tools debe usar estos slugs.
 */

export const CATEGORIES = [
  { slug: 'writing',       icon: '✍️', es: 'Generación de texto', en: 'Text Generation' },
  { slug: 'image',         icon: '🎨', es: 'Creación de imágenes', en: 'Image Generation' },
  { slug: 'video',         icon: '🎬', es: 'Producción de vídeo', en: 'Video Production' },
  { slug: 'audio',         icon: '🎙️', es: 'Voz y audio', en: 'Voice & Audio' },
  { slug: 'code',          icon: '💻', es: 'Asistencia de código', en: 'Code Assistance' },
  { slug: 'chatbots',      icon: '🤖', es: 'Chatbots y asistentes', en: 'Chatbots' },
  { slug: 'productivity',  icon: '⚡', es: 'Productividad', en: 'Productivity' },
  { slug: 'marketing',     icon: '📈', es: 'Marketing y SEO', en: 'Marketing & SEO' },
  { slug: 'research',      icon: '🔍', es: 'Investigación y datos', en: 'Research & Data' },
  { slug: 'design',        icon: '🎨', es: 'Diseño creativo', en: 'Design' },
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

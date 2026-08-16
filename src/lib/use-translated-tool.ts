'use client';

import type { Tool } from '@/lib/types';

export function useTranslatedTool(tool: Tool, locale?: string) {
  const isSpanish = locale === 'es';

  return {
    tool,
    translatedTool: tool,
    tagline: isSpanish ? (tool.tagline_es || tool.tagline) : tool.tagline || tool.name || '',
    tagline_es: tool.tagline_es || '',
    tagline_en: tool.tagline_en || tool.tagline || '',
    description: isSpanish ? (tool.description_es || tool.description) : tool.description || '',
    description_es: tool.description_es || '',
    description_en: tool.description_en || tool.description || '',
    long_description: isSpanish ? (tool.long_description_es || (tool as any).long_description) : (tool as any).long_description || tool.description || '',
    features: isSpanish ? (tool.features_es || tool.features) : (tool.features || []),
    pros: isSpanish ? (tool.pros_es || tool.pros) : (tool.pros || []),
    cons: isSpanish ? (tool.cons_es || tool.cons) : (tool.cons || []),
    use_cases: isSpanish ? (tool.use_cases_es || tool.use_cases || []) : (tool.use_cases || []),
    best_for: isSpanish ? (tool.best_for_es || tool.best_for || '') : (tool.best_for || ''),
    target_audience: isSpanish ? (tool.target_audience_es || tool.target_audience || '') : (tool.target_audience || ''),
    isTranslating: false,
    hasTranslation: true,
    _loading: false,
  };
}
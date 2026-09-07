'use client';

import type { Tool } from '@/lib/types';

// Sanitiza arrays que pueden contener objetos {title, description} por bugs de datos:
// convierte cada elemento a string de forma segura.
function strArr(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v
    .map((x) => {
      if (typeof x === 'string') return x;
      if (x && typeof x === 'object') {
        const o = x as Record<string, unknown>;
        const s = o.title ?? o.description ?? o.name;
        if (typeof s === 'string' && s) return s;
        try {
          return JSON.stringify(x);
        } catch {
          return '';
        }
      }
      if (x === null || x === undefined) return '';
      return String(x);
    })
    .filter(Boolean);
}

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
    features: isSpanish ? strArr(tool.features_es?.length ? tool.features_es : tool.features) : strArr(tool.features),
    pros: isSpanish ? strArr(tool.pros_es?.length ? tool.pros_es : tool.pros) : strArr(tool.pros),
    cons: isSpanish ? strArr(tool.cons_es?.length ? tool.cons_es : tool.cons) : strArr(tool.cons),
    use_cases: isSpanish
      ? (tool.use_cases_es?.length ? strArr(tool.use_cases_es) : strArr(tool.use_cases))
      : strArr(tool.use_cases),
    best_for: isSpanish ? (tool.best_for_es || tool.best_for || '') : (tool.best_for || ''),
    target_audience: isSpanish ? (tool.target_audience_es || tool.target_audience || '') : (tool.target_audience || ''),
    isTranslating: false,
    hasTranslation: true,
    _loading: false,
  };
}

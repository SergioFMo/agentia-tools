'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X, Plus, ArrowRight, Sparkles, ThumbsUp, Check, Minus, ExternalLink } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { getCategoryLabel, getCategoryIcon } from '@/lib/categories';
import Link from 'next/link';
import type { Tool } from '@/lib/types';

type Lite = { id: string; slug: string; name: string; logo_url?: string };

const MIN_COMPARE = 2;
const MAX_COMPARE = 5;

export default function ComparativasClient() {
  const { locale } = useLanguage();
  const [availableTools, setAvailableTools] = useState<Lite[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [detailedTools, setDetailedTools] = useState<Record<string, Tool>>({});
  const [loading, setLoading] = useState(false);
  const [toolsLoaded, setToolsLoaded] = useState(false);

  // Fetch inicial de tools desde Supabase (client-side)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
        const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
        const res = await fetch(
          `${supabaseUrl}/rest/v1/tools?select=id,slug,name,logo_url&order=name&limit=2000`,
          { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` } }
        );
        if (res.ok && !cancelled) {
          const data: Lite[] = await res.json();
          setAvailableTools(data);
          setToolsLoaded(true);
        }
      } catch (e) {
        console.error('Fetch tools error:', e);
        setToolsLoaded(true);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // Leer ?tools= de la URL al montar (compartir link) — solo cuando hay tools.
  // Se resuelve durante el render (patrón documentado de React) en lugar de en
  // un efecto: `setSelectedIds` dentro de un efecto provocaba un render extra.
  const [urlSelectionResolved, setUrlSelectionResolved] = useState(false);
  if (toolsLoaded && !urlSelectionResolved) {
    setUrlSelectionResolved(true);
    const params = new URLSearchParams(window.location.search);
    const toolsParam = params.get('tools'); // param name from recommendador
    if (toolsParam) {
      const parts = toolsParam.split(',').filter(Boolean).slice(0, MAX_COMPARE);
      const ids: string[] = [];
      for (const part of parts) {
        // part may be a slug (preferred) or an id — try slug first
        const t = availableTools.find(x => x.slug === part || x.id === part);
        if (t && !ids.includes(t.id)) ids.push(t.id);
      }
      if (ids.length >= MIN_COMPARE) setSelectedIds(ids);
    }
  }

  // Ids whose detail has already been fetched. Kept in a ref because it is a
  // cache of *what has been requested*, not render state: listing it as an
  // effect dependency would re-run the effect after every fetch.
  const loadedIdsRef = useRef<Set<string>>(new Set());

  // Cuando cambian los selectedIds, cargar detalle completo de cada tool
  useEffect(() => {
    if (selectedIds.length === 0) {
      return;
    }
    const toFetch = selectedIds.filter(id => !loadedIdsRef.current.has(id));
    if (toFetch.length === 0) return;
    (async () => {
      // `setLoading` is called inside the async IIFE, not synchronously in the
      // effect body: React 19 rejects a synchronous setState there because it
      // cascades an extra render.
      setLoading(true);
      try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
        const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
        const res = await fetch(
          `${supabaseUrl}/rest/v1/tools?id=in.(${toFetch.join(',')})`,
          { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` } }
        );
        if (res.ok) {
          const data: Tool[] = await res.json();
          toFetch.forEach(id => loadedIdsRef.current.add(id));
          // Functional update: avoids reading a stale `detailedTools` snapshot
          // when two selections resolve concurrently.
          setDetailedTools(prev => {
            const map: Record<string, Tool> = { ...prev };
            for (const t of data) map[t.id] = t;
            return map;
          });
        }
      } catch (e) {
        console.error('Fetch detail error:', e instanceof Error ? e.message : e);
      } finally {
        setLoading(false);
      }
    })();
  }, [selectedIds]);

  const filteredSuggestions = useMemo(() => {
    if (!search.trim()) return availableTools.slice(0, 8);
    const q = search.toLowerCase();
    return availableTools
      .filter(t => t.name.toLowerCase().includes(q) && !selectedIds.includes(t.id))
      .slice(0, 8);
  }, [search, availableTools, selectedIds]);

  const selectedLite = useMemo(
    () => selectedIds.map(id => availableTools.find(t => t.id === id)).filter(Boolean) as Lite[],
    [selectedIds, availableTools]
  );

  const addTool = (id: string) => {
    if (selectedIds.includes(id)) return;
    if (selectedIds.length >= MAX_COMPARE) return;
    setSelectedIds(prev => [...prev, id]);
    setSearch('');
    setShowDropdown(false);
  };

  const removeTool = (id: string) => {
    setSelectedIds(prev => prev.filter(x => x !== id));
  };

  const swapUrl = useMemo(() => {
    if (selectedIds.length < MIN_COMPARE) return '';
    const slugs = selectedIds
      .map(id => availableTools.find(t => t.id === id)?.slug)
      .filter(Boolean);
    const base = typeof window !== 'undefined' ? window.location.origin + '/comparativas' : '/comparativas';
    return `${base}?ids=${slugs.join(',')}`;
  }, [selectedIds, availableTools]);

  const copyShareLink = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(swapUrl);
    }
  };

  const t = (es: string, en: string) => (locale === 'es' ? es : en);
  const canCompare = selectedIds.length >= MIN_COMPARE;

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-dark text-white py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            {t('Comparar herramientas', 'Compare tools')}
          </h1>
          <p className="text-gray-300">
            {t(
              `Selecciona entre ${MIN_COMPARE} y ${MAX_COMPARE} herramientas de IA y compáralas lado a lado`,
              `Select between ${MIN_COMPARE} and ${MAX_COMPARE} AI tools and compare them side by side`
            )}
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Selector */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <h2 className="font-semibold mb-4">{t('Herramientas a comparar', 'Tools to compare')}</h2>

            {/* Chips de seleccionadas */}
            <div className="flex flex-wrap gap-2 mb-4">
              {selectedLite.map(t => (
                <div
                  key={t.id}
                  className="flex items-center gap-2 bg-primary/10 border border-primary/30 rounded-full px-3 py-1.5"
                >
                  {t.logo_url ? (
                    <Image src={t.logo_url} alt="" width={20} height={20} className="h-5 w-5 rounded object-contain bg-white" />
                  ) : (
                    <div className="h-5 w-5 rounded bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                      {t.name.charAt(0)}
                    </div>
                  )}
                  <span className="text-sm font-medium">{t.name}</span>
                  <button
                    onClick={() => removeTool(t.id)}
                    className="ml-1 text-muted-foreground hover:text-destructive"
                    aria-label="Remove"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              {selectedIds.length < MAX_COMPARE && (
                <div className="relative flex-1 min-w-[200px]">
                  <div className="flex items-center gap-2 border border-dashed border-input rounded-full px-3 py-1.5">
                    <Plus className="h-4 w-4 text-muted-foreground" />
                    <Input
                      value={search}
                      onChange={(e) => { setSearch(e.target.value); setShowDropdown(true); }}
                      onFocus={() => setShowDropdown(true)}
                      placeholder={t('Añadir herramienta...', 'Add tool...')}
                      className="border-0 bg-transparent h-7 p-0 focus-visible:ring-0"
                    />
                  </div>
                  {showDropdown && filteredSuggestions.length > 0 && (
                    <div className="absolute z-50 mt-1 w-full bg-popover border rounded-md shadow-lg max-h-80 overflow-auto">
                      {filteredSuggestions.map(s => (
                        <button
                          key={s.id}
                          onClick={() => addTool(s.id)}
                          className="w-full flex items-center gap-2 px-3 py-2 hover:bg-muted text-left"
                        >
                          {s.logo_url ? (
                            <Image src={s.logo_url} alt="" width={24} height={24} className="h-6 w-6 rounded object-contain bg-white" />
                          ) : (
                            <div className="h-6 w-6 rounded bg-primary/10 flex items-center justify-center text-xs font-bold">
                              {s.name.charAt(0)}
                            </div>
                          )}
                          <span className="text-sm">{s.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Acciones */}
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <div className="text-sm text-muted-foreground">
                {selectedIds.length === 0 && t(`Selecciona al menos ${MIN_COMPARE} herramientas`, `Select at least ${MIN_COMPARE} tools`)}
                {selectedIds.length === 1 && t(`Necesitas ${MIN_COMPARE - 1} más`, `${MIN_COMPARE - 1} more needed`)}
                {selectedIds.length >= MIN_COMPARE && t(`✓ ${selectedIds.length} herramientas listas`, `✓ ${selectedIds.length} tools ready`)}
              </div>
              <div className="flex gap-2">
                {canCompare && (
                  <Button variant="outline" size="sm" onClick={copyShareLink}>
                    <ExternalLink className="h-4 w-4 mr-1" />
                    {t('Copiar enlace', 'Copy link')}
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedIds([])}
                  disabled={selectedIds.length === 0}
                >
                  {t('Limpiar', 'Clear')}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sugerencias rápidas cuando no hay selección */}
        {selectedIds.length === 0 && (
          <Card className="mb-8 border-dashed">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="h-5 w-5 text-accent" />
                <h3 className="font-semibold">{t('Comparativas populares', 'Popular comparisons')}</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {popularComparisons.map((comp, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      const ids: string[] = [];
                      for (const slug of comp.slugs) {
                        const t = availableTools.find(x => x.slug === slug);
                        if (t && !ids.includes(t.id)) ids.push(t.id);
                        if (ids.length >= MAX_COMPARE) break;
                      }
                      if (ids.length >= MIN_COMPARE) setSelectedIds(ids);
                    }}
                    className="text-left p-4 rounded-lg border hover:border-accent hover:bg-muted/30 transition-colors"
                  >
                    <div className="font-medium">{t(comp.titleEs, comp.titleEn)}</div>
                    <div className="text-sm text-muted-foreground mt-1">
                      {comp.slugs.length} {t('herramientas', 'tools')}
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tabla comparativa */}
        {canCompare && (
          <ComparisonTable tools={selectedIds.map(id => detailedTools[id]).filter(Boolean) as Tool[]} loading={loading} />
        )}

        {/* CTA al recomendador si no hay selección */}
        {selectedIds.length === 0 && (
          <div className="text-center mt-8 text-muted-foreground">
            <p className="mb-3">{t('¿No sabes cuáles comparar? Prueba el', "Don't know which to compare? Try the")}</p>
            <Link
              href="/recomendador"
              className="inline-flex items-center text-accent hover:underline"
            >
              {t('Recomendador inteligente', 'Intelligent Recommender')}
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function ComparisonTable({ tools, loading }: { tools: Tool[]; loading: boolean }) {
  const { locale } = useLanguage();
  const tn = (es: string, en: string) => (locale === 'es' ? es : en);
  // Sufijo de campos localizados según idioma seleccionado
  const suf: '_es' | '_en' = locale === 'es' ? '_es' : '_en';

  // Helper para campos localizados
  const loc = (t: Tool, base: string, suffix: '_es' | '_en'): string => {
    const k1 = `${base}${suffix}` as keyof Tool;
    const k2 = base as keyof Tool;
    const v1 = t[k1];
    const v2 = t[k2];
    if (typeof v1 === 'string' && v1) return v1;
    if (typeof v2 === 'string' && v2) return v2;
    return '';
  };

  const locArr = (t: Tool, base: string, suffix: '_es' | '_en'): string[] => {
    const k1 = `${base}${suffix}` as keyof Tool;
    const k2 = base as keyof Tool;
    const v1 = t[k1];
    const v2 = t[k2];
    if (Array.isArray(v1) && v1.length) return v1;
    if (Array.isArray(v2) && v2.length) return v2;
    return [];
  };

  const getPricingLabel = (t: Tool) => {
    if (t.pricing_type === 'free') return tn('Gratis', 'Free');
    if (t.pricing_type === 'freemium') return 'Freemium';
    if (t.pricing_type === 'paid') {
      if (t.price_monthly) return `€${t.price_monthly}/${tn('mes', 'mo')}`;
      return tn('De pago', 'Paid');
    }
    if (t.pricing_type === 'contact') return tn('Consultar', 'Contact');
    if (t.pricing_type === 'open-source') return tn('Código abierto', 'Open Source');
    return t.pricing_type;
  };

  return (
    <Card>
      <CardContent className="p-0 overflow-x-auto">
        <table className="w-full">
          {/* Header con logos */}
          <thead>
            <tr className="border-b">
              <th className="sticky left-0 z-10 bg-card p-4 text-left font-medium text-sm text-muted-foreground w-32 align-bottom">
                {tn('Herramienta', 'Tool')}
              </th>
              {tools.map(t => (
                <th key={t.id} className="p-4 text-left align-top min-w-[220px]">
                  <Link href={`/herramienta/${t.slug}`} className="flex items-start gap-3 hover:text-accent group">
                    {t.logo_url ? (
                      <Image src={t.logo_url} alt="" width={48} height={48} className="h-12 w-12 rounded-lg object-contain bg-white border" />
                    ) : (
                      <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-xl font-bold text-primary">
                        {t.name.charAt(0)}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-bold group-hover:text-accent truncate">{t.name}</div>
                      <div className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                        {loc(t, 'tagline', suf)}
                      </div>
                    </div>
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* Categoría */}
            <Row label={tn('Categoría', 'Category')} tools={tools}>
              {(t) => (
                <Badge variant="outline" className="gap-1">
                  <span>{getCategoryIcon(t.category)}</span>
                  {getCategoryLabel(t.category, locale as 'es' | 'en')}
                </Badge>
              )}
            </Row>
            {/* Pricing */}
            <Row label={tn('Precio', 'Price')} tools={tools}>
              {(t) => (
                <Badge
                  className={
                    t.pricing_type === 'free' ? 'bg-green-100 text-green-800' :
                    t.pricing_type === 'freemium' ? 'bg-blue-100 text-blue-800' :
                    t.pricing_type === 'paid' ? 'bg-purple-100 text-purple-800' :
                    t.pricing_type === 'contact' ? 'bg-gray-100 text-gray-800' :
                    'bg-orange-100 text-orange-800'
                  }
                >
                  {getPricingLabel(t)}
                </Badge>
              )}
            </Row>
            {/* Votes */}
            <Row label={tn('Votos', 'Votes')} tools={tools}>
              {(t) => t.upvotes ? (
                <div className="flex items-center gap-1">
                  <ThumbsUp className="h-4 w-4 text-muted-foreground" />
                  <span className="font-semibold">{t.upvotes}</span>
                </div>
              ) : <Minus className="h-4 w-4 text-muted-foreground" />}
            </Row>
            {/* API */}
            <Row label={tn('API', 'API')} tools={tools}>
              {(t) => t.api_available ? (
                <div className="flex items-center gap-1 text-green-700">
                  <Check className="h-4 w-4" />
                  <span className="text-sm">{tn('Disponible', 'Available')}</span>
                </div>
              ) : (
                <span className="text-sm text-muted-foreground">{tn('No', 'No')}</span>
              )}
            </Row>
            {/* Tagline */}
            <Row label={tn('Descripción', 'Description')} tools={tools}>
              {(t) => (
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {loc(t, 'description', suf)}
                </p>
              )}
            </Row>
            {/* Features */}
            <Row label={tn('Características', 'Features')} tools={tools}>
              {(t) => {
                const fs = locArr(t, 'features', suf);
                return fs.length > 0 ? (
                  <ul className="space-y-1 text-sm">
                    {fs.slice(0, 4).map((f, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <Check className="h-3.5 w-3.5 mt-0.5 text-green-600 flex-shrink-0" />
                        <span className="line-clamp-2">{f}</span>
                      </li>
                    ))}
                    {fs.length > 4 && <li className="text-xs text-muted-foreground">+{fs.length - 4} más...</li>}
                  </ul>
                ) : <Minus className="h-4 w-4 text-muted-foreground" />;
              }}
            </Row>
            {/* Pros */}
            <Row label={tn('Pros', 'Pros')} tools={tools}>
              {(t) => {
                const ps = locArr(t, 'pros', suf);
                return ps.length > 0 ? (
                  <ul className="space-y-1 text-sm">
                    {ps.slice(0, 3).map((p, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-green-600 font-bold">+</span>
                        <span className="line-clamp-2">{p}</span>
                      </li>
                    ))}
                  </ul>
                ) : <Minus className="h-4 w-4 text-muted-foreground" />;
              }}
            </Row>
            {/* Cons */}
            <Row label={tn('Contras', 'Cons')} tools={tools}>
              {(t) => {
                const cs = locArr(t, 'cons', suf);
                return cs.length > 0 ? (
                  <ul className="space-y-1 text-sm">
                    {cs.slice(0, 3).map((c, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-red-600 font-bold">−</span>
                        <span className="line-clamp-2">{c}</span>
                      </li>
                    ))}
                  </ul>
                ) : <Minus className="h-4 w-4 text-muted-foreground" />;
              }}
            </Row>
            {/* Use cases */}
            <Row label={tn('Casos de uso', 'Use cases')} tools={tools}>
              {(t) => {
                const uc = locArr(t, 'use_cases', suf);
                return uc.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {uc.slice(0, 3).map((u, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">{u}</Badge>
                    ))}
                  </div>
                ) : <Minus className="h-4 w-4 text-muted-foreground" />;
              }}
            </Row>
            {/* Ver detalle */}
            <Row label={tn('Ver detalle', 'View detail')} tools={tools}>
              {(t) => (
                <Link
                  href={`/herramienta/${t.slug}`}
                  className="inline-flex items-center text-sm text-accent hover:underline"
                >
                  {tn('Ir a ficha', 'Open')}
                  <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </Link>
              )}
            </Row>
          </tbody>
        </table>
        {loading && (
          <div className="text-center py-4 text-sm text-muted-foreground">
            {tn('Cargando detalles...', 'Loading details...')}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Row({ label, tools, children }: { label: string; tools: Tool[]; children: (t: Tool) => React.ReactNode }) {
  return (
    <tr className="border-b last:border-0 hover:bg-muted/30">
      <td className="sticky left-0 z-10 bg-card p-4 text-sm font-medium text-muted-foreground align-top">
        {label}
      </td>
      {tools.map(t => (
        <td key={t.id} className="p-4 align-top text-sm">
          {children(t)}
        </td>
      ))}
    </tr>
  );
}

const popularComparisons: { titleEs: string; titleEn: string; slugs: string[] }[] = [
  { titleEs: 'ChatGPT vs Claude vs Google Gemini', titleEn: 'ChatGPT vs Claude vs Google Gemini', slugs: ['chatgpt', 'claude', 'google-gemini'] },
  { titleEs: 'Midjourney vs DALL-E vs Stable Diffusion', titleEn: 'Midjourney vs DALL-E vs Stable Diffusion', slugs: ['midjourney', 'dall-e-3', 'stable-diffusion'] },
  { titleEs: 'GitHub Copilot vs Cursor vs Windsurf', titleEn: 'GitHub Copilot vs Cursor vs Windsurf', slugs: ['copilot', 'cursor', 'windsurf'] },
  { titleEs: 'Notion AI vs ClickUp vs Asana', titleEn: 'Notion AI vs ClickUp vs Asana', slugs: ['notion-ai', 'clickup', 'asana'] },
  { titleEs: 'Runway vs Pika vs Synthesia', titleEn: 'Runway vs Pika vs Synthesia', slugs: ['runway', 'pika', 'synthesia'] },
  { titleEs: 'Jasper vs Rytr vs Writesonic', titleEn: 'Jasper vs Rytr vs Writesonic', slugs: ['jasper', 'rytr', 'writesonic'] },
];

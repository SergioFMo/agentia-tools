'use client';

import Link from 'next/link';
import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ToolCard, ToolCardSkeleton } from '@/components/tools/tool-card';
import { Search, SlidersHorizontal, X, Sparkles } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import type { Tool, ToolCategory } from '@/lib/types';

interface ToolsClientProps {
  initialTools: Tool[];
}

export default function ToolsClient({ initialTools }: ToolsClientProps) {
  const { t, locale } = useLanguage();
  const [tools] = useState<Tool[]>(initialTools);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ToolCategory | 'all'>('all');
  const [pricing, setPricing] = useState('all');
  const [sort, setSort] = useState('popularity');
  const [showFilters, setShowFilters] = useState(false);

  const categories = [
    { value: 'all' as const, icon: '🔍' },
    { value: 'agents' as const, icon: '🤖' },
    { value: 'marketing' as const, icon: '📈' },
    { value: 'support' as const, icon: '💬' },
    { value: 'productivity' as const, icon: '⚡' },
    { value: 'analytics' as const, icon: '📊' },
    { value: 'code' as const, icon: '💻' },
    { value: 'content' as const, icon: '✍️' },
    { value: 'design' as const, icon: '🎨' },
    { value: 'video' as const, icon: '🎬' },
    { value: 'audio' as const, icon: '🎵' },
    { value: 'writing' as const, icon: '📝' },
    { value: 'research' as const, icon: '🔬' },
    { value: 'sales' as const, icon: '💼' },
    { value: 'hr' as const, icon: '👥' },
    { value: 'finance' as const, icon: '💰' },
  ];

  const pricingOptions = [
    { value: 'all' as const },
    { value: 'free' as const },
    { value: 'freemium' as const },
    { value: 'paid' as const },
    { value: 'open-source' as const },
  ];

  const sortOptions = [
    { value: 'popularity' as const },
    { value: 'rating' as const },
    { value: 'name' as const },
  ];

  const filteredTools = useMemo(() => {
    let result = [...tools];

    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(searchLower) ||
          t.tagline.toLowerCase().includes(searchLower) ||
          t.description.toLowerCase().includes(searchLower)
      );
    }

    if (category !== 'all') {
      result = result.filter((t) => t.category === category);
    }

    if (pricing !== 'all') {
      result = result.filter((t) => t.pricing_type === pricing);
    }

    switch (sort) {
      case 'rating':
        result.sort((a, b) => (b.avg_rating || 0) - (a.avg_rating || 0));
        break;
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'popularity':
      default:
        result.sort((a, b) => (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0));
        break;
    }

    return result;
  }, [tools, search, category, pricing, sort]);

  const resetFilters = () => {
    setSearch('');
    setCategory('all');
    setPricing('all');
    setSort('popularity');
  };

  const hasActiveFilters = search || category !== 'all' || pricing !== 'all';
  const toolCountLabel = filteredTools.length === 1
    ? (locale === 'es' ? 'herramienta encontrada' : 'tool found')
    : (locale === 'es' ? 'herramientas encontradas' : 'tools found');

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-dark text-white py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            {t.toolsPage.directoryTitle}
          </h1>
          <p className="text-gray-300">
            {locale === 'es'
              ? 'Descubre las mejores herramientas de inteligencia artificial para tu negocio'
              : 'Discover the best artificial intelligence tools for your business'}
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t.toolsPage.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="gap-2">
            <SlidersHorizontal className="h-4 w-4" />
            {t.toolsPage.filters}
          </Button>
        </div>

        {showFilters && (
          <div className="bg-muted/50 rounded-lg p-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  {locale === 'es' ? 'Categoría' : 'Category'}
                </label>
                <Select value={category} onValueChange={(v) => setCategory(v as ToolCategory | 'all')}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.icon} {t.categories[cat.value]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  {locale === 'es' ? 'Precio' : 'Price'}
                </label>
                <Select value={pricing} onValueChange={(v) => v && setPricing(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t.toolsPage.allPrices}</SelectItem>
                    {pricingOptions.filter(p => p.value !== 'all').map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.value === 'free' ? t.common.free : opt.value}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">{t.toolsPage.sortBy}</label>
                <Select value={sort} onValueChange={(v) => v && setSort(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="popularity">{t.toolsPage.popularity}</SelectItem>
                    <SelectItem value="rating">{t.toolsPage.rating}</SelectItem>
                    <SelectItem value="name">{t.toolsPage.name}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mb-6">
          <p className="text-muted-foreground">
            {filteredTools.length} {toolCountLabel}
          </p>
          <Link href="/recomendador" className="inline-flex items-center justify-center rounded-lg border border-input bg-background hover:bg-muted h-8 gap-1.5 px-2.5 text-sm font-medium">
            <Sparkles className="mr-2 h-4 w-4" />
            {t.nav.recommender} IA
          </Link>
        </div>

        {filteredTools.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool as unknown as Tool} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-4">{t.toolsPage.noResults}</p>
            <Button variant="outline" onClick={resetFilters}>{t.toolsPage.clearFilters}</Button>
          </div>
        )}
      </div>
    </div>
  );
}
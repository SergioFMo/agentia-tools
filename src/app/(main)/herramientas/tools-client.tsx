'use client';

import { useState, useMemo } from 'react';

interface Tool {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  tagline_es?: string;
  logo_url?: string;
  pricing_type: string;
  avg_rating?: number;
  review_count?: number;
  is_featured?: boolean;
}

interface Props {
  initialTools: Tool[];
}

const PRICING = [
  { value: '', label: 'Todos' },
  { value: 'free', label: 'Gratis' },
  { value: 'freemium', label: 'Freemium' },
  { value: 'paid', label: 'De pago' },
  { value: 'contact', label: 'Consultar' },
];

export function ToolsClient({ initialTools }: Props) {
  const [query, setQuery] = useState('');
  const [pricing, setPricing] = useState('');
  const [sortBy, setSortBy] = useState<'rating' | 'name' | 'featured'>('featured');

  const filtered = useMemo(() => {
    let result = initialTools;

    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          (t.tagline_es || t.tagline).toLowerCase().includes(q)
      );
    }

    if (pricing) {
      result = result.filter((t) => t.pricing_type === pricing);
    }

    if (sortBy === 'rating') {
      result = [...result].sort((a, b) => (b.avg_rating ?? 0) - (a.avg_rating ?? 0));
    } else if (sortBy === 'name') {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    } else {
      result = [...result].sort((a, b) => {
        if (a.is_featured && !b.is_featured) return -1;
        if (!a.is_featured && b.is_featured) return 1;
        return (b.avg_rating ?? 0) - (a.avg_rating ?? 0);
      });
    }

    return result;
  }, [query, pricing, sortBy, initialTools]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Herramientas ({filtered.length})</h1>

      <div className="mb-4">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar herramientas..."
          className="w-full max-w-xl px-4 py-2.5 border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <select
          value={pricing}
          onChange={(e) => setPricing(e.target.value)}
          className="px-3 py-2 border rounded-lg bg-background text-foreground text-sm"
        >
          {PRICING.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'rating' | 'name' | 'featured')}
          className="px-3 py-2 border rounded-lg bg-background text-foreground text-sm"
        >
          <option value="featured">Destacadas</option>
          <option value="rating">Mejor valoradas</option>
          <option value="name">Nombre A-Z</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="text-muted-foreground">No se encontraron herramientas.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((tool) => (
            <a
              key={tool.id}
              href={`/herramienta/${tool.slug}`}
              className="border rounded-lg p-4 hover:shadow-md hover:border-accent/50 transition flex items-center gap-3"
            >
              {tool.logo_url ? (
                <img
                  src={tool.logo_url}
                  alt={tool.name}
                  className="w-10 h-10 object-contain flex-shrink-0"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                <div className="w-10 h-10 bg-muted rounded flex items-center justify-center text-xs">
                  {tool.name.substring(0, 2).toUpperCase()}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm truncate">{tool.name}</span>
                  {tool.is_featured && (
                    <span className="text-xs bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded">
                      ★
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground truncate">
                  {tool.tagline_es || tool.tagline}
                </p>
                <p className="text-xs text-muted-foreground capitalize">{tool.pricing_type}</p>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

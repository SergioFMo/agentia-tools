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
}

interface Props {
  initialTools: Tool[];
}

export function ToolsClient({ initialTools }: Props) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (!query.trim()) return initialTools;
    const q = query.toLowerCase();
    return initialTools.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.tagline_es || t.tagline).toLowerCase().includes(q)
    );
  }, [query, initialTools]);

  return (
    <div>
      {/* Search */}
      <div className="mb-6">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar herramientas..."
          className="w-full max-w-md px-4 py-2 border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        {query && (
          <p className="mt-2 text-sm text-muted-foreground">
            {filtered.length} resultado{filtered.length !== 1 ? 's' : ''}
          </p>
        )}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((tool) => (
          <a
            key={tool.id}
            href={`/herramienta/${tool.slug}`}
            className="border rounded-lg p-4 hover:shadow-md transition flex items-center gap-3"
          >
            {tool.logo_url ? (
              <img
                src={tool.logo_url}
                alt={tool.name}
                className="w-10 h-10 object-contain flex-shrink-0"
                loading="lazy"
              />
            ) : (
              <div className="w-10 h-10 rounded bg-muted flex items-center justify-center text-xs font-bold flex-shrink-0">
                {tool.name?.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <div className="font-semibold">{tool.name}</div>
              <div className="text-sm text-muted-foreground">
                {tool.tagline_es || tool.tagline}
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

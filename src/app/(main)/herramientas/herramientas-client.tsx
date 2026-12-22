'use client';

import { useState, useRef, useEffect, useDeferredValue } from 'react';
import Image from 'next/image';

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
  category?: string;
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

const CATEGORIES = [
  { value: '', label: 'Todas' },
  { value: 'writing', label: '✍️ Escritura' },
  { value: 'image', label: '🎨 Imagen' },
  { value: 'video', label: '🎬 Vídeo' },
  { value: 'audio', label: '🎙️ Audio' },
  { value: 'code', label: '💻 Código' },
  { value: 'chatbots', label: '🤖 Chatbots' },
  { value: 'productivity', label: '⚡ Productividad' },
  { value: 'marketing', label: '📈 Marketing' },
  { value: 'research', label: '🔬 Investigación' },
  { value: 'design', label: '🎨 Diseño' },
  { value: 'analytics', label: '📊 Analítica' },
  { value: 'other', label: '📦 Otros' },
];

// Renderizado progresivo: se pintan bloques de cards bajo demanda al hacer
// scroll. Evita montar ~1.400 nodos y descargar todos los logos de golpe
// (antes: 24MB en 1.281 peticiones).
const PAGE_SIZE = 60;

function sortTools(tools: Tool[], sortBy: string): Tool[] {
  const arr = [...tools];
  if (sortBy === 'rating') {
    return arr.sort((a, b) => (b.avg_rating ?? 0) - (a.avg_rating ?? 0));
  }
  if (sortBy === 'name') {
    return arr.sort((a, b) => a.name.localeCompare(b.name));
  }
  // featured: featured first, then by rating
  return arr.sort((a, b) => {
    if (a.is_featured && !b.is_featured) return -1;
    if (!a.is_featured && b.is_featured) return 1;
    return (b.avg_rating ?? 0) - (a.avg_rating ?? 0);
  });
}

export default function HerramientasClient({ initialTools }: Props) {
  const [query, setQuery] = useState('');
  const [pricing, setPricing] = useState('');
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Filtro diferido: escribir en el buscador no bloquea el hilo principal
  // con el re-filtrado de 1.400 items en cada tecla.
  const deferredQuery = useDeferredValue(query);

  let filtered = initialTools;

  if (deferredQuery.trim()) {
    const q = deferredQuery.toLowerCase();
    filtered = filtered.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.tagline_es || t.tagline).toLowerCase().includes(q)
    );
  }

  if (pricing) {
    filtered = filtered.filter((t) => t.pricing_type === pricing);
  }

  if (category) {
    filtered = filtered.filter((t) => t.category === category);
  }

  filtered = sortTools(filtered, sortBy);
  const visible = filtered.slice(0, visibleCount);

  // Al cambiar filtros/orden, volver al primer bloque. Se ajusta durante el
  // render (patrón documentado de React) en vez de en un efecto: un efecto
  // provocaría un render extra con el conteo viejo visible.
  const filterKey = `${deferredQuery}|${pricing}|${category}|${sortBy}`;
  const [lastFilterKey, setLastFilterKey] = useState(filterKey);
  if (lastFilterKey !== filterKey) {
    setLastFilterKey(filterKey);
    setVisibleCount(PAGE_SIZE);
  }

  // Sentinel infinito: cuando el centinela entra en viewport, +1 bloque.
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((c) => Math.min(c + PAGE_SIZE, filtered.length));
        }
      },
      { rootMargin: '600px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [filtered.length]);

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
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-2 border rounded-lg bg-background text-foreground text-sm"
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>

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
          onChange={(e) => setSortBy(e.target.value)}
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
          {visible.map((tool) => (
            <a
              key={tool.id}
              href={`/herramienta/${tool.slug}`}
              className="border rounded-lg p-4 hover:shadow-md hover:border-accent/50 transition flex items-center gap-3"
            >
              {tool.logo_url ? (
                <Image
                  src={tool.logo_url}
                  alt={tool.name}
                  width={40}
                  height={40}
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

      {visibleCount < filtered.length && (
        <div ref={sentinelRef} className="h-px w-full" aria-hidden="true" />
      )}
    </div>
  );
}

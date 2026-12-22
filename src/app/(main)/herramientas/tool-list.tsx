'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';

interface ToolItem {
  id: string;
  slug: string;
  name: string;
  tagline?: string | null;
  tagline_es?: string | null;
  logo_url?: string | null;
  pricing_type: string;
  is_featured?: boolean | null;
}

interface Props {
  tools: ToolItem[];
  isEs: boolean;
}

// Renderizado progresivo: bloques de cards que se montan al hacer scroll.
// Antes: 1.460 <img> en el HTML inicial -> 12MB+ y 1.278 peticiones.
// Ahora: primer bloque visible al cargar, el resto bajo demanda.
// Nota: NO recibir funciones como props (pricingLabel) — las funciones no
// cruzan el boundary server->client de React y rompen el SSR.
const PAGE_SIZE = 60;

const PRICING_MAP: Record<string, [string, string]> = {
  free: ['Gratis', 'Free'],
  freemium: ['Freemium', 'Freemium'],
  paid: ['De pago', 'Paid'],
  contact: ['Consultar', 'Contact'],
  'open-source': ['Código abierto', 'Open Source'],
};

function pricingLabel(p: string, isEs: boolean): string {
  const pair = PRICING_MAP[p];
  return pair ? (isEs ? pair[0] : pair[1]) : p;
}

export default function ToolList({ tools, isEs }: Props) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  // Track the tools array the counter was computed for, so a new catalogue
  // resets the pagination *during render* (React's documented pattern)
  // instead of inside an effect, which would flash the old page length.
  const [toolsRef, setToolsRef] = useState(tools);
  if (toolsRef !== tools) {
    setToolsRef(tools);
    setVisibleCount(PAGE_SIZE);
  }
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((c) => Math.min(c + PAGE_SIZE, tools.length));
        }
      },
      { rootMargin: '600px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [tools.length]);

  const visible = tools.slice(0, visibleCount);

  return (
    <>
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
                {isEs ? (tool.tagline_es || tool.tagline) : (tool.tagline || tool.tagline_es)}
              </p>
              <p className="text-xs text-muted-foreground">{pricingLabel(tool.pricing_type, isEs)}</p>
            </div>
          </a>
        ))}
      </div>
      {visibleCount < tools.length && (
        <div ref={sentinelRef} className="h-px w-full" aria-hidden="true" />
      )}
    </>
  );
}

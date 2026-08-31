'use client';

import { useRouter } from 'next/navigation';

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

interface FilterBarProps {
  q: string;
  pricing: string;
  category: string;
  sort: string;
}

export default function FilterBar({ q, pricing, category, sort }: FilterBarProps) {
  const router = useRouter();

  function navigate(key: string, value: string) {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (pricing && key !== 'pricing') params.set('pricing', pricing);
    if (category && key !== 'category') params.set('category', category);
    if (sort && key !== 'sort') params.set('sort', sort);
    if (value) params.set(key, value);
    router.push(`/herramientas?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap gap-3 mb-6">
      <select
        value={pricing}
        onChange={(e) => navigate('pricing', e.target.value)}
        className="px-3 py-2 border rounded-lg bg-background text-foreground text-sm cursor-pointer"
      >
        {PRICING.map((p) => (
          <option key={p.value} value={p.value}>
            {p.label}
          </option>
        ))}
      </select>

      <select
        value={category}
        onChange={(e) => navigate('category', e.target.value)}
        className="px-3 py-2 border rounded-lg bg-background text-foreground text-sm cursor-pointer"
      >
        {CATEGORIES.map((c) => (
          <option key={c.value} value={c.value}>
            {c.label}
          </option>
        ))}
      </select>

      <select
        value={sort}
        onChange={(e) => navigate('sort', e.target.value)}
        className="px-3 py-2 border rounded-lg bg-background text-foreground text-sm cursor-pointer"
      >
        <option value="featured">Destacadas</option>
        <option value="rating">Mejor valoradas</option>
        <option value="name">Nombre A-Z</option>
      </select>

      {(q || pricing || category || sort !== 'featured') && (
        <a
          href="/herramientas"
          className="px-3 py-2 text-sm text-red-500 hover:underline flex items-center"
        >
          ✕ Limpiar
        </a>
      )}
    </div>
  );
}

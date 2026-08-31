'use client';

import { useRouter } from 'next/navigation';

export default function SearchForm({ q }: { q: string }) {
  const router = useRouter();

  return (
    <form method="get" action="/herramientas" className="mb-4">
      <input
        type="search"
        name="q"
        defaultValue={q}
        placeholder="Buscar herramientas..."
        className="w-full max-w-xl px-4 py-2.5 border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        onChange={(e) => {
          // Auto-submit on typing delay
          const form = e.target.form;
          if (form) {
            setTimeout(() => form.requestSubmit(), 500);
          }
        }}
      />
    </form>
  );
}

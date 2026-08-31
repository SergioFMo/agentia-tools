export default function FilterBar({
  q,
  pricing,
  category,
  sort,
}: {
  q: string;
  pricing: string;
  category: string;
  sort: string;
}) {
  return (
    <form
      method="get"
      action="/herramientas"
      className="flex flex-wrap gap-3 mb-6"
      id="filter-form"
    >
      {/* Search */}
      <input
        type="search"
        name="q"
        defaultValue={q}
        placeholder="Buscar herramientas..."
        className="flex-1 min-w-[200px] px-3 py-2 border rounded-lg bg-background text-foreground text-sm"
      />

      {/* Pricing filter */}
      <select
        name="pricing"
        defaultValue={pricing}
        className="px-3 py-2 border rounded-lg bg-background text-foreground text-sm"
      >
        <option value="">Precio</option>
        <option value="free">Gratis</option>
        <option value="freemium">Freemium</option>
        <option value="paid">De pago</option>
        <option value="contact">Consultar</option>
      </select>

      {/* Category filter */}
      <select
        name="category"
        defaultValue={category}
        className="px-3 py-2 border rounded-lg bg-background text-foreground text-sm"
      >
        <option value="">Categoría</option>
        <option value="writing">Escritura</option>
        <option value="code">Código</option>
        <option value="video">Vídeo</option>
        <option value="audio">Audio</option>
        <option value="design">Diseño</option>
        <option value="marketing">Marketing</option>
        <option value="productivity">Productividad</option>
        <option value="analytics">Analítica</option>
        <option value="research">Investigación</option>
        <option value="other">Otros</option>
      </select>

      {/* Sort */}
      <select
        name="sort"
        defaultValue={sort}
        className="px-3 py-2 border rounded-lg bg-background text-foreground text-sm"
      >
        <option value="">Orden</option>
        <option value="featured">Destacadas</option>
        <option value="name">Nombre A-Z</option>
        <option value="rating">Mejor valoradas</option>
      </select>

      {/* Submit */}
      <button
        type="submit"
        className="px-4 py-2 border rounded-lg bg-muted text-foreground text-sm hover:bg-accent"
      >
        Filtrar
      </button>
    </form>
  );
}

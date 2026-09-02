export default function FilterBar({
  q,
  pricing,
  category,
  sort,
  locale = 'es',
}: {
  q: string;
  pricing: string;
  category: string;
  sort: string;
  locale?: string;
}) {
  const isEs = locale !== 'en';

  const copy = {
    searchPlaceholder: isEs ? 'Buscar herramientas...' : 'Search tools...',
    pricing: isEs ? 'Precio' : 'Pricing',
    category: isEs ? 'Categoría' : 'Category',
    sort: isEs ? 'Orden' : 'Sort',
    submit: isEs ? 'Filtrar' : 'Filter',
    allPrices: isEs ? 'Todos los precios' : 'All prices',
    allCategories: isEs ? 'Todas' : 'All',
    featured: isEs ? 'Destacadas' : 'Featured',
    nameAZ: isEs ? 'Nombre A-Z' : 'Name A-Z',
    bestRated: isEs ? 'Mejor valoradas' : 'Best rated',
    free: isEs ? 'Gratis' : 'Free',
    paid: isEs ? 'De pago' : 'Paid',
    contact: isEs ? 'Consultar' : 'Contact',
  };

  const categories: [string, string, string][] = [
    ['writing', 'Escritura', 'Writing'],
    ['code', 'Código', 'Code'],
    ['video', 'Vídeo', 'Video'],
    ['audio', 'Audio', 'Audio'],
    ['design', 'Diseño', 'Design'],
    ['marketing', 'Marketing', 'Marketing'],
    ['productivity', 'Productividad', 'Productivity'],
    ['analytics', 'Analítica', 'Analytics'],
    ['research', 'Investigación', 'Research'],
    ['other', 'Otros', 'Other'],
  ];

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
        placeholder={copy.searchPlaceholder}
        className="flex-1 min-w-[200px] px-3 py-2 border rounded-lg bg-background text-foreground text-sm"
      />

      {/* Pricing filter */}
      <select
        name="pricing"
        defaultValue={pricing}
        className="px-3 py-2 border rounded-lg bg-background text-foreground text-sm"
      >
        <option value="">{copy.pricing}</option>
        <option value="free">{copy.free}</option>
        <option value="freemium">Freemium</option>
        <option value="paid">{copy.paid}</option>
        <option value="contact">{copy.contact}</option>
      </select>

      {/* Category filter */}
      <select
        name="category"
        defaultValue={category}
        className="px-3 py-2 border rounded-lg bg-background text-foreground text-sm"
      >
        <option value="">{copy.category}</option>
        {categories.map(([value, es, en]) => (
          <option key={value} value={value}>
            {isEs ? es : en}
          </option>
        ))}
      </select>

      {/* Sort */}
      <select
        name="sort"
        defaultValue={sort}
        className="px-3 py-2 border rounded-lg bg-background text-foreground text-sm"
      >
        <option value="">{copy.sort}</option>
        <option value="featured">{copy.featured}</option>
        <option value="name">{copy.nameAZ}</option>
        <option value="rating">{copy.bestRated}</option>
      </select>

      {/* Submit */}
      <button
        type="submit"
        className="px-4 py-2 border rounded-lg bg-muted text-foreground text-sm hover:bg-accent"
      >
        {copy.submit}
      </button>
    </form>
  );
}

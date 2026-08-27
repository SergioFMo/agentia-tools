-- Agentia Tools - Schema Actualizado
-- Añadidos campos requeridos para el seed de herramientas

-- Añadir columnas faltantes a la tabla tools
ALTER TABLE tools
  ADD COLUMN IF NOT EXISTS screenshot_url TEXT,
  ADD COLUMN IF NOT EXISTS rating INTEGER CHECK (rating >= 1 AND rating <= 10),
  ADD COLUMN IF NOT EXISTS support_spanish BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_popular BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS categories JSONB DEFAULT '[]',
  ADD COLUMN IF NOT EXISTS pricing_tiers JSONB DEFAULT '[]';

-- Índices adicionales para rendimiento
CREATE INDEX IF NOT EXISTS idx_tools_featured ON tools(is_featured);
CREATE INDEX IF NOT EXISTS idx_tools_popular ON tools(is_popular);
CREATE INDEX IF NOT EXISTS idx_tools_rating ON tools(rating DESC);
CREATE INDEX IF NOT EXISTS idx_tools_support_spanish ON tools(support_spanish);
CREATE INDEX IF NOT EXISTS idx_tools_categories ON tools USING GIN (categories);

-- Comentario para documentación
COMMENT ON COLUMN tools.rating IS 'Manual rating 1-10 by curators, different from avg_rating which is user reviews';
COMMENT ON COLUMN tools.support_spanish IS 'Whether the tool has official Spanish support/interface';
COMMENT ON COLUMN tools.is_popular IS 'Flag for trending/popular tools displayed prominently';
COMMENT ON COLUMN tools.categories IS 'Array of categories for multi-categorization (e.g., ["agents", "automation"])';
COMMENT ON COLUMN tools.pricing_tiers IS 'Detailed pricing tiers: [{name: "Free", price: 0, period: "month", features: [...]}]';

-- Vista para herramientas activas y bien documentadas
CREATE OR REPLACE VIEW v_active_tools AS
SELECT
  id, name, slug, tagline, description, category, categories,
  pricing_type, price_monthly, pricing_tiers,
  features, pros, cons, best_for,
  logo_url, website_url, affiliate_url, screenshot_url,
  rating, avg_rating, review_count,
  is_featured, is_popular, support_spanish,
  updated_at
FROM tools
WHERE name IS NOT NULL
  AND slug IS NOT NULL
  AND website_url IS NOT NULL
ORDER BY is_featured DESC, is_popular DESC, rating DESC;

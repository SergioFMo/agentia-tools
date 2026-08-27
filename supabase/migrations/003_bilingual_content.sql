-- Agentia Tools - Bilingual Content Migration
-- Adds Agentia-original content columns (EN + ES) and transformed flag
-- Run this BEFORE running transform-tools.cjs

-- Add Agentia-original content columns (English)
ALTER TABLE tools ADD COLUMN IF NOT EXISTS description_agentia TEXT;
ALTER TABLE tools ADD COLUMN IF NOT EXISTS features_agentia JSONB DEFAULT '[]';
ALTER TABLE tools ADD COLUMN IF NOT EXISTS pros_agentia JSONB DEFAULT '[]';
ALTER TABLE tools ADD COLUMN IF NOT EXISTS cons_agentia JSONB DEFAULT '[]';
ALTER TABLE tools ADD COLUMN IF NOT EXISTS best_for_agentia TEXT;

-- Add Spanish translations of Agentia content
ALTER TABLE tools ADD COLUMN IF NOT EXISTS description_es TEXT;
ALTER TABLE tools ADD COLUMN IF NOT EXISTS features_es JSONB DEFAULT '[]';
ALTER TABLE tools ADD COLUMN IF NOT EXISTS pros_es JSONB DEFAULT '[]';
ALTER TABLE tools ADD COLUMN IF NOT EXISTS cons_es JSONB DEFAULT '[]';
ALTER TABLE tools ADD COLUMN IF NOT EXISTS best_for_es TEXT;

-- Transformation tracking flag
ALTER TABLE tools ADD COLUMN IF NOT EXISTS transformed BOOLEAN DEFAULT false;

-- Index for transformed tools (quick filter for processing)
CREATE INDEX IF NOT EXISTS tools_transformed_idx ON tools(transformed) WHERE transformed = false;

-- Comments for documentation
COMMENT ON COLUMN tools.description_agentia IS 'Agentia-original English description (rewritten from source, not copied)';
COMMENT ON COLUMN tools.features_agentia IS 'Agentia-original English features list';
COMMENT ON COLUMN tools.pros_agentia IS 'Agentia-original English pros list';
COMMENT ON COLUMN tools.cons_agentia IS 'Agentia-original English cons list';
COMMENT ON COLUMN tools.best_for_agentia IS 'Agentia-original English best for text';
COMMENT ON COLUMN tools.description_es IS 'Spanish translation of description_agentia';
COMMENT ON COLUMN tools.features_es IS 'Spanish translation of features_agentia';
COMMENT ON COLUMN tools.pros_es IS 'Spanish translation of pros_agentia';
COMMENT ON COLUMN tools.cons_es IS 'Spanish translation of cons_agentia';
COMMENT ON COLUMN tools.best_for_es IS 'Spanish translation of best_for_agentia';
COMMENT ON COLUMN tools.transformed IS 'Flag: true when content has been transformed to Agentia-original (EN+ES)';

-- Optional: Add original_source field to track provenance
ALTER TABLE tools ADD COLUMN IF NOT EXISTS original_source TEXT;
COMMENT ON COLUMN tools.original_source IS 'Original data source (e.g., futurepedia, manual, api)';

-- Verify columns were added
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tools' AND column_name = 'description_agentia'
  ) THEN
    RAISE NOTICE 'Some columns may not have been added. Check manually.';
  ELSE
    RAISE NOTICE 'All bilingual columns added successfully.';
  END IF;
END $$;
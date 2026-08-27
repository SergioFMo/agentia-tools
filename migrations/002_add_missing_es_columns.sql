-- ============================================================
-- Agentia Tools: Full Migration SQL
-- Adds all missing _es columns to tools table
-- Run via: Supabase SQL Editor dashboard
-- ============================================================

-- Add tagline_es (VARCHAR for short tagline text)
ALTER TABLE tools ADD COLUMN IF NOT EXISTS tagline_es VARCHAR(500);

-- Add long_description_es (TEXT for longer descriptions)
ALTER TABLE tools ADD COLUMN IF NOT EXISTS long_description_es TEXT;

-- Add target_audience_es (VARCHAR)
ALTER TABLE tools ADD COLUMN IF NOT EXISTS target_audience_es VARCHAR(500);

-- Verify all columns now exist
SELECT 
  column_name, 
  data_type, 
  udt_name
FROM information_schema.columns 
WHERE table_name = 'tools' 
  AND column_name LIKE '%_es'
ORDER BY column_name;

-- Count tools to verify table integrity
SELECT COUNT(*) as total_tools FROM tools;
-- Migration: Add use_cases_es column to tools table
-- This column stores the Spanish translation of use_cases

ALTER TABLE tools
ADD COLUMN IF NOT EXISTS use_cases_es TEXT[];

-- Verify the column was added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'tools' 
  AND column_name = 'use_cases_es';
-- ============================================================
-- Agentia Tools: Migration SQL
-- Adds use_cases_es column to tools table
-- Run via: Supabase SQL Editor dashboard
-- ============================================================

-- Step 1: Add use_cases_es column as JSONB (same type as use_cases)
ALTER TABLE tools
ADD COLUMN IF NOT EXISTS use_cases_es JSONB;

-- Step 2: Verify column was added
SELECT 
  column_name, 
  data_type, 
  udt_name
FROM information_schema.columns 
WHERE table_name = 'tools' 
  AND column_name = 'use_cases_es';

-- Step 3: Verify count after adding
SELECT COUNT(*) as total_tools FROM tools;
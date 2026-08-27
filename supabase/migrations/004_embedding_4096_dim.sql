-- Migration: Change embedding column from vector(1536) to vector(4096)
-- This supports Qwen3 Embedding 8B (4096 dimensions) via OpenRouter

-- Step 1: Drop the existing index (if any) that references the old vector size
DROP INDEX IF EXISTS idx_tools_embedding;

-- Step 2: Alter the column to support 4096 dimensions
ALTER TABLE tools ALTER COLUMN embedding TYPE vector(4096);

-- Step 3: Recreate the index for similarity search
CREATE INDEX idx_tools_embedding ON tools USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- Verify the change
-- SELECT column_name, data_type, udt_name FROM information_schema.columns WHERE table_name = 'tools' AND column_name = 'embedding';
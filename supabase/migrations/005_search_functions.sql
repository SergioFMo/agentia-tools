-- Drop existing functions
DROP FUNCTION IF EXISTS search_tools_by_embedding(vector, float, int);
DROP FUNCTION IF EXISTS match_recommend(vector, float, int);

-- Simpler version: return just IDs and similarity, let client fetch full data
CREATE OR REPLACE FUNCTION search_tools_by_embedding(
  query_embedding vector(1024),
  match_threshold float DEFAULT 0.7,
  match_count int DEFAULT 5
)
RETURNS TABLE(id uuid, similarity float)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    t.id,
    1 - (t.embedding::vector(1024) <=> query_embedding) AS similarity
  FROM tools t
  WHERE
    t.embedding IS NOT NULL
    AND (t.embedding::vector(1024) <=> query_embedding) < match_threshold
  ORDER BY t.embedding::vector(1024) <=> query_embedding
  LIMIT match_count;
END;
$$;

-- Backward-compatible alias
CREATE OR REPLACE FUNCTION match_recommend(
  query_embedding vector(1024),
  match_threshold float DEFAULT 0.5,
  match_count int DEFAULT 5
)
RETURNS TABLE(id uuid, similarity float)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    t.id,
    1 - (t.embedding::vector(1024) <=> query_embedding) AS similarity
  FROM tools t
  WHERE
    t.embedding IS NOT NULL
    AND (t.embedding::vector(1024) <=> query_embedding) < match_threshold
  ORDER BY t.embedding::vector(1024) <=> query_embedding
  LIMIT match_count;
END;
$$;
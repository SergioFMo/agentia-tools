-- Atomic upvote increment RPC function
-- Called by POST /api/vote
CREATE OR REPLACE FUNCTION increment_upvotes(tool_slug TEXT)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_count INTEGER;
BEGIN
  UPDATE tools
  SET upvotes = upvotes + 1
  WHERE slug = tool_slug
  RETURNING upvotes INTO new_count;
  RETURN new_count;
END;
$$;

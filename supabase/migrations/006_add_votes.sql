-- Adds upvotes/downvotes columns for the quick voting system
-- No downvotes column needed — we track only upvotes and compute net popularity
-- Cookie prevents duplicate votes from same browser session
ALTER TABLE tools ADD COLUMN IF NOT EXISTS upvotes INTEGER NOT NULL DEFAULT 0;
-- No downvotes needed; popularity = upvotes only (cleaner UX, no negative signal needed)
-- Keep old columns for reference ( harmless to leave them )

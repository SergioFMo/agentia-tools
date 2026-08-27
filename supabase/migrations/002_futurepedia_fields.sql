-- Migration: Add Futurepedia extended fields
-- Run in Supabase SQL Editor

-- Add new columns for Futurepedia data
ALTER TABLE tools ADD COLUMN IF NOT EXISTS source_url TEXT;
ALTER TABLE tools ADD COLUMN IF NOT EXISTS verified BOOLEAN DEFAULT false;
ALTER TABLE tools ADD COLUMN IF NOT EXISTS updated_date TEXT;
ALTER TABLE tools ADD COLUMN IF NOT EXISTS votes_count INTEGER DEFAULT 0;
ALTER TABLE tools ADD COLUMN IF NOT EXISTS review_scores JSONB DEFAULT '[]';
ALTER TABLE tools ADD COLUMN IF NOT EXISTS social_links JSONB DEFAULT '{}';
ALTER TABLE tools ADD COLUMN IF NOT EXISTS video_url TEXT;
ALTER TABLE tools ADD COLUMN IF NOT EXISTS pricing_tiers JSONB DEFAULT '[]';
ALTER TABLE tools ADD COLUMN IF NOT EXISTS unique_value TEXT;
ALTER TABLE tools ADD COLUMN IF NOT EXISTS alternatives JSONB DEFAULT '[]';
ALTER TABLE tools ADD COLUMN IF NOT EXISTS categories JSONB DEFAULT '[]';
ALTER TABLE tools ADD COLUMN IF NOT EXISTS has_embed BOOLEAN DEFAULT false;

-- Update pricing_type enum to include open-source
ALTER TABLE tools ALTER COLUMN pricing_type TYPE TEXT;

-- Create tool_categories table for many-to-many relationship
CREATE TABLE IF NOT EXISTS tool_categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tool_id UUID REFERENCES tools(id) ON DELETE CASCADE,
  category_name VARCHAR(100) NOT NULL,
  category_slug VARCHAR(100) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tool_id, category_slug)
);

-- Create index
CREATE INDEX IF NOT EXISTS idx_tool_categories_tool_id ON tool_categories(tool_id);
CREATE INDEX IF NOT EXISTS idx_tool_categories_slug ON tool_categories(category_slug);

-- Enable RLS
ALTER TABLE tool_categories ENABLE ROW LEVEL SECURITY;

-- Policy: everyone can read categories
CREATE POLICY "Tool categories are viewable by everyone" ON tool_categories
  FOR SELECT USING (true);

-- Policy: admins can manage categories
CREATE POLICY "Admins can manage tool_categories" ON tool_categories
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND plan = 'admin'
    )
  );

-- Optional: Add subcategory field
ALTER TABLE tools ADD COLUMN IF NOT EXISTS subcategories JSONB DEFAULT '[]';

-- Comments for documentation
COMMENT ON COLUMN tools.categories IS 'Array of category objects from Futurepedia';
COMMENT ON COLUMN tools.pricing_tiers IS 'Full pricing tier descriptions from Futurepedia';
COMMENT ON COLUMN tools.review_scores IS 'Detailed review scores by criteria';
COMMENT ON COLUMN tools.source_url IS 'Original Futurepedia URL';
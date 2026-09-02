-- Agentia Tools - Supabase Database Schema
-- Run this in your Supabase SQL Editor

-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Categories enum
CREATE TYPE tool_category AS ENUM (
  'agents', 'marketing', 'support', 'productivity', 'analytics',
  'code', 'content', 'design', 'video', 'audio', 'writing',
  'research', 'sales', 'hr', 'finance', 'other'
);

-- Pricing type enum
CREATE TYPE pricing_type AS ENUM ('free', 'freemium', 'paid', 'contact');

-- Tools table
CREATE TABLE tools (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  tagline VARCHAR(500),
  description TEXT,
  long_description TEXT,
  category tool_category NOT NULL,
  subcategory VARCHAR(100),
  pricing_type pricing_type NOT NULL DEFAULT 'free',
  price_monthly DECIMAL(10,2),
  price_yearly DECIMAL(10,2),
  price_details TEXT,
  logo_url TEXT,
  website_url TEXT NOT NULL,
  affiliate_url TEXT,
  docs_url TEXT,
  api_available BOOLEAN DEFAULT false,
  api_docs_url TEXT,
  embedding_model VARCHAR(100),
  context_window INTEGER,
  features JSONB DEFAULT '[]',
  use_cases JSONB DEFAULT '[]',
  pros JSONB DEFAULT '[]',
  cons JSONB DEFAULT '[]',
  best_for TEXT,
  target_audience TEXT,
  supported_languages JSONB DEFAULT '["en","es"]',
  integration_with JSONB DEFAULT '[]',
  avg_rating DECIMAL(3,2) DEFAULT 0,
  review_count INTEGER DEFAULT 0,
  upvotes INTEGER DEFAULT 0,
  is_featured BOOLEAN DEFAULT false,
  is_premium BOOLEAN DEFAULT false,
  embedding VECTOR(1536),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for vector similarity search
CREATE INDEX tools_embedding_idx ON tools USING ivfflat (embedding vector_cosine_ops);

-- Users table (extends Supabase auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  company TEXT,
  avatar_url TEXT,
  plan VARCHAR(20) DEFAULT 'free',
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Recommendations table
CREATE TABLE recommendations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  recommendation_type VARCHAR(20) NOT NULL, -- 'wizard' or 'conversational'
  user_responses JSONB,
  user_message TEXT,
  recommended_tools JSONB NOT NULL, -- Array of {tool_id, score, reason}
  stack_recommendation TEXT,
  estimated_cost DECIMAL(10,2),
  implementation_time VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tool favorites
CREATE TABLE favorites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  tool_id UUID REFERENCES tools(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, tool_id)
);

-- API Keys for rate limiting
CREATE TABLE api_keys (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  key_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100),
  rate_limit INTEGER DEFAULT 100,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security (RLS)
ALTER TABLE tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

-- Tools: Public read for everyone
CREATE POLICY "Tools are viewable by everyone" ON tools
  FOR SELECT USING (true);

-- Tools: Only admins can insert/update
CREATE POLICY "Admins can manage tools" ON tools
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND plan = 'admin'
    )
  );

-- Profiles: Users can read/update their own
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Recommendations: Users can CRUD their own
CREATE POLICY "Users can manage own recommendations" ON recommendations
  FOR ALL USING (auth.uid() = user_id);

-- Favorites: Users can manage their own
CREATE POLICY "Users can manage own favorites" ON favorites
  FOR ALL USING (auth.uid() = user_id);

-- Functions
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger
CREATE TRIGGER tools_updated_at BEFORE UPDATE ON tools
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Function to search tools by similarity (for RAG)
CREATE OR REPLACE FUNCTION search_tools_by_embedding(
  query_embedding VECTOR(1536),
  match_threshold FLOAT DEFAULT 0.7,
  match_count INT DEFAULT 10
)
RETURNS TABLE (
  id UUID,
  name VARCHAR,
  slug VARCHAR,
  tagline VARCHAR,
  category tool_category,
  pricing_type pricing_type,
  price_monthly DECIMAL,
  similarity FLOAT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    t.id, t.name, t.slug, t.tagline, t.category,
    t.pricing_type, t.price_monthly,
    1 - (t.embedding <=> query_embedding) AS similarity
  FROM tools t
  WHERE 1 - (t.embedding <=> query_embedding) > match_threshold
  ORDER BY t.embedding <=> query_embedding
  LIMIT match_count;
END;
$$ LANGUAGE plpgsql;

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
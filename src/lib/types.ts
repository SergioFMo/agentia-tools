// Types for Agentia Tools

export interface Tool {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  long_description?: string;
  category: ToolCategory;
  subcategory?: string;
  pricing_type: 'free' | 'freemium' | 'paid' | 'contact' | 'open-source';
  price_monthly?: number;
  price_yearly?: number;
  price_details?: string;
  logo_url?: string;
  website_url: string;
  affiliate_url?: string;
  docs_url?: string;
  api_available: boolean;
  api_docs_url?: string;
  embedding_model?: string;
  context_window?: number;
  features: string[];
  use_cases: string[];
  pros: string[];
  cons: string[];
  best_for?: string;
  target_audience?: string;
  supported_languages?: string[];
  integration_with?: string[];
  avg_rating?: number;
  review_count?: number;
  is_featured?: boolean;
  is_premium?: boolean;
  created_at: string;
  updated_at: string;
  // Localized fields
  tagline_es?: string;
  tagline_en?: string;
  description_es?: string;
  description_en?: string;
  long_description_es?: string;
  long_description_en?: string;
  features_es?: string[];
  features_en?: string[];
  use_cases_es?: string[];
  use_cases_en?: string[];
  pros_es?: string[];
  pros_en?: string[];
  cons_es?: string[];
  cons_en?: string[];
  best_for_es?: string;
  best_for_en?: string;
  target_audience_es?: string;
  target_audience_en?: string;
}

export type ToolCategory = 
  | 'agents'
  | 'marketing'
  | 'support'
  | 'productivity'
  | 'analytics'
  | 'code'
  | 'content'
  | 'design'
  | 'video'
  | 'audio'
  | 'writing'
  | 'research'
  | 'sales'
  | 'hr'
  | 'finance'
  | 'other';

export interface ToolFilters {
  category?: ToolCategory;
  pricing_type?: string;
  search?: string;
  api_available?: boolean;
  featured?: boolean;
  language?: string;
}

export interface User {
  id: string;
  email: string;
  full_name?: string;
  company?: string;
  plan: 'free' | 'premium';
  avatar_url?: string;
  created_at: string;
}

export interface Recommendation {
  id: string;
  user_id: string;
  recommendation_type: 'wizard' | 'conversational';
  user_responses?: Record<string, string>;
  user_message?: string;
  recommended_tools: RecommendedTool[];
  stack_recommendation?: string;
  estimated_cost?: number;
  implementation_time?: string;
  created_at: string;
}

export interface RecommendedTool {
  tool_id: string;
  tool?: Tool;
  score: number;
  reason: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  description: string;
  price_monthly: number;
  price_yearly: number;
  features: string[];
  stripe_price_id_monthly?: string;
  stripe_price_id_yearly?: string;
  is_popular?: boolean;
}

// Wizard Question Types
export interface WizardQuestion {
  id: string;
  question_key: string;
  question_es: string;
  question_en: string;
  type: 'single' | 'multiple' | 'text';
  options?: WizardOption[];
  placeholder_es?: string;
  placeholder_en?: string;
  required: boolean;
  order: number;
}

export interface WizardOption {
  value: string;
  label_es: string;
  label_en: string;
  icon?: string;
}
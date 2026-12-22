/**
 * Shared types for the tools catalogue.
 *
 * The recommender previously used `any` for every tool-shaped value, which
 * meant the compiler could not catch a renamed column, a missing translation
 * field or a typo in a match-reason template. These types describe the rows
 * the `tools` table actually returns, so the API contract is checked at build
 * time instead of at runtime.
 */

export interface ToolRecord {
  id: string;
  /**
   * Every field except `id` is optional: Supabase `select()` statements
   * return column subsets, and the same row shape is used by the vector
   * fallback (id + embedding only) and by the full catalogue listing.
   */
  slug?: string | null;
  name?: string;
  tagline?: string | null;
  tagline_es?: string | null;
  description?: string | null;
  description_es?: string | null;
  description_agentia?: string | null;
  features?: string[] | null;
  features_es?: string[] | null;
  features_agentia?: string[] | null;
  best_for?: string | null;
  best_for_es?: string | null;
  best_for_agentia?: string | null;
  pros?: string[] | null;
  pros_es?: string[] | null;
  pros_agentia?: string[] | null;
  cons?: string[] | null;
  cons_es?: string[] | null;
  cons_agentia?: string[] | null;
  category?: string | null;
  categories?: string[] | null;
  pricing_type?: string | null;
  price_monthly?: number | null;
  price_yearly?: number | null;
  api_available?: boolean | null;
  is_featured?: boolean | null;
  website_url?: string | null;
  logo_url?: string | null;
  affiliate_url?: string | null;
  avg_rating?: number | null;
  upvotes?: number | null;
  votes_count?: number | null;
  /** Cosine similarity against the query, attached by the vector search. */
  similarity?: number | null;
  /** Vector column — never serialised to the client. */
  embedding?: number[] | null;
}

/** A tool plus the score/similarity the search layer computed for it. */
export interface ScoredTool extends ToolRecord {
  score?: number;
  match_reasons?: string[];
}

/** Normalises a nullable value into an array of trimmed, non-empty strings. */
export function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((v) => (typeof v === 'string' ? v.trim() : String(v ?? '').trim()))
      .filter((v) => v.length > 0);
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    return [value.trim()];
  }
  return [];
}

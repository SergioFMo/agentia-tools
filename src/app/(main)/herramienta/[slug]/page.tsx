import { createClient } from '@supabase/supabase-js';
import { notFound } from 'next/navigation';
import ToolDetailClient from './tool-detail-client';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function ToolDetailPage({ params }: PageProps) {
  const { slug } = await params;

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // All columns EXCEPT embedding/embedding_4096 vectors (~23KB/row serialized into the page HTML)
  const TOOL_COLUMNS = 'id,name,slug,tagline,description,long_description,category,subcategory,pricing_type,price_monthly,price_yearly,price_details,logo_url,website_url,affiliate_url,docs_url,api_available,api_docs_url,embedding_model,context_window,features,use_cases,pros,cons,best_for,target_audience,supported_languages,integration_with,avg_rating,review_count,is_featured,is_premium,created_at,updated_at,screenshot_url,rating,support_spanish,is_popular,categories,pricing_tiers,source_url,verified,updated_date,votes_count,review_scores,social_links,video_url,unique_value,has_embed,alternatives,description_agentia,features_agentia,pros_agentia,cons_agentia,best_for_agentia,description_es,features_es,pros_es,cons_es,best_for_es,transformed,original_source,use_cases_es,tagline_es,long_description_es,target_audience_es,upvotes';

  const { data: tool } = await supabase
    .from('tools')
    .select(TOOL_COLUMNS)
    .eq('slug', slug)
    .single();

  if (!tool) {
    notFound();
  }

  return <ToolDetailClient tool={tool} />;
}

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

  const { data: tool } = await supabase
    .from('tools')
    .select('*')
    .eq('slug', slug)
    .single();

  if (!tool) {
    notFound();
  }

  return <ToolDetailClient tool={tool} />;
}

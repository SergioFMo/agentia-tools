import { createClient } from '@supabase/supabase-js';
import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import ToolDetailClient from './tool-detail-client';

interface PageProps {
  params: Promise<{ slug: string }>;
}

// Determine locale from Accept-Language header (server-side)
async function getLocaleFromHeaders(): Promise<string> {
  try {
    const headersList = await headers();
    const acceptLanguage = headersList.get('accept-language') || 'es';
    // 'es' | 'en'
    if (acceptLanguage.startsWith('en')) return 'en';
    return 'es';
  } catch {
    return 'es';
  }
}

export default async function ToolDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const locale = await getLocaleFromHeaders();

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

  return <ToolDetailClient tool={tool} initialLocale={locale} />;
}
import { createClient } from '@supabase/supabase-js';
import ToolsClient from './tools-client';

// Server Component - fetches data directly
export default async function ToolsPage() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { data: tools } = await supabase
    .from('tools')
    .select('*')
    .order('is_featured', { ascending: false })
    .order('avg_rating', { ascending: false });

  return <ToolsClient initialTools={tools || []} />;
}

import ComparativasClient from './comparativas-client';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default function ComparativasPage() {
  // Server component solo renderiza el shell. El client hace fetch directo a Supabase.
  return <ComparativasClient />;
}

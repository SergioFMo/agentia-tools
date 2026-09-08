/**
 * Limpia emails de prueba de la tabla subscribers.
 * Uso: cd frontend && SUPABASE_SERVICE_ROLE_KEY=<key> node supabase/cleanup-test-emails.js
 * (El service role key está en Vercel, nunca en local — este script es para cuando
 * tengas la key o la compartas desde el dashboard).
 */
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error('ERROR: define NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(url, key);
const testEmails = ['test-e2e@agentia.click', 'test-verify@agentia.click'];

const { count, error } = await supabase
  .from('subscribers')
  .delete()
  .in('email', testEmails)
  .select('email', { count: 'exact' });

if (error) {
  console.error('Error limpiando:', error.message);
  process.exit(1);
}
console.log(`Eliminados ${count} emails de prueba.`);

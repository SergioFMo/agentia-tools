require('dotenv').config({path:'.env.local'});
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

(async () => {
  // Test if upvotes column exists
  const { error } = await supabase.from('tools').select('upvotes').limit(1);
  console.log('upvotes column readable:', error ? 'NO: ' + error.code : 'YES');

  if (error?.code === '42703') {
    console.log('Column missing — adding via UPDATE workaround...');
    // Try to add column via raw SQL if supabase-js supports it
    // Otherwise Sergio needs to run the migration manually in Supabase dashboard
    console.log('ACTION REQUIRED: Run migration 006_add_votes.sql in Supabase SQL Editor');
  } else {
    // Test increment
    const { data, error: rpcErr } = await supabase.rpc('increment_upvotes', { tool_slug: 'auto-gpt' });
    console.log('RPC works:', rpcErr ? 'NO: ' + rpcErr.message : 'YES, new count: ' + data);
    if (rpcErr) {
      // Fallback: direct update
      const { error: updErr } = await supabase
        .from('tools')
        .update({ upvotes: 1 })
        .eq('slug', 'auto-gpt');
      console.log('Fallback update works:', updErr ? 'NO: ' + updErr.message : 'YES');
    }
    // Revert test
    await supabase.from('tools').update({ upvotes: 0 }).eq('slug', 'auto-gpt');
    console.log('Test complete, reverted');
  }
})();

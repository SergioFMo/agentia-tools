#!/usr/bin/env node
/**
 * Agentia Tools - Run SQL Migration
 * Executes the bilingual content migration on Supabase
 *
 * Usage:
 *   node scripts/run-migration.cjs
 */

const { createClient } = require('@supabase/supabase-js');

// Load env from .env.local
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
envContent.split('\n').forEach(line => {
  const [key, ...vals] = line.split('=');
  if (key && vals.length) {
    let value = vals.join('=').trim();
    // Remove surrounding quotes
    value = value.replace(/^["']|["']$/g, '');
    process.env[key.trim()] = value;
  }
});

// Clean up environment variables that have quotes
['SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY'].forEach(key => {
  if (process.env[key]) {
    process.env[key] = process.env[key].replace(/^["']|["']$/g, '');
  }
});

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

console.log('📋 Running migration on:', supabaseUrl);
console.log('🔑 Using service role key:', supabaseKey ? 'YES (bypasses RLS)' : 'NO (RLS active)');

const supabase = createClient(supabaseUrl, supabaseKey);

const migrationSQL = `
-- Add Agentia-original content columns (English)
ALTER TABLE tools ADD COLUMN IF NOT EXISTS description_agentia TEXT;
ALTER TABLE tools ADD COLUMN IF NOT EXISTS features_agentia JSONB DEFAULT '[]';
ALTER TABLE tools ADD COLUMN IF NOT EXISTS pros_agentia JSONB DEFAULT '[]';
ALTER TABLE tools ADD COLUMN IF NOT EXISTS cons_agentia JSONB DEFAULT '[]';
ALTER TABLE tools ADD COLUMN IF NOT EXISTS best_for_agentia TEXT;

-- Add Spanish translations of Agentia content
ALTER TABLE tools ADD COLUMN IF NOT EXISTS description_es TEXT;
ALTER TABLE tools ADD COLUMN IF NOT EXISTS features_es JSONB DEFAULT '[]';
ALTER TABLE tools ADD COLUMN IF NOT EXISTS pros_es JSONB DEFAULT '[]';
ALTER TABLE tools ADD COLUMN IF NOT EXISTS cons_es JSONB DEFAULT '[]';
ALTER TABLE tools ADD COLUMN IF NOT EXISTS best_for_es TEXT;

-- Transformation tracking flag
ALTER TABLE tools ADD COLUMN IF NOT EXISTS transformed BOOLEAN DEFAULT false;

-- Optional: Add original_source field
ALTER TABLE tools ADD COLUMN IF NOT EXISTS original_source TEXT;

-- Index for transformed tools
CREATE INDEX IF NOT EXISTS tools_transformed_idx ON tools(transformed) WHERE transformed = false;
`;

async function runMigration() {
  console.log('\n🚀 Executing migration...');

  const { data, error } = await supabase.rpc('exec', { sql: migrationSQL });

  if (error) {
    console.log('❌ Migration failed:', error.message);

    // Try alternative: split and execute statements one by one
    console.log('\n🔄 Trying statement-by-statement...');
    const statements = migrationSQL.split(';').filter(s => s.trim());

    for (const stmt of statements) {
      if (!stmt.trim()) continue;
      const { error: stmtError } = await supabase.rpc('exec', { sql: stmt + ';' });
      if (stmtError) {
        console.log('   ⚠️  Statement error (may be expected):', stmtError.message);
      }
    }
  } else {
    console.log('✅ Migration completed!');
  }

  // Verify columns exist
  console.log('\n🔍 Verifying columns...');
  const { data: columns, error: colError } = await supabase
    .from('information_schema.columns')
    .select('column_name')
    .eq('table_name', 'tools')
    .in('column_name', ['description_agentia', 'description_es', 'transformed', 'best_for_es']);

  if (colError) {
    console.log('⚠️  Could not verify via information_schema (may need permissions)');
    // Fallback: try to query the table
    const { error: queryErr } = await supabase.from('tools').select('id').limit(1);
    if (queryErr) {
      console.log('❌ Cannot even query tools table:', queryErr.message);
    } else {
      console.log('✅ Tools table is queryable');
    }
  } else {
    console.log('✅ Columns verified:', columns?.map(c => c.column_name).join(', '));
  }

  // Check current tool count and transformed count
  const { count: total } = await supabase.from('tools').select('*', { count: 'exact', head: true });
  const { count: transformed } = await supabase.from('tools').select('*', { count: 'exact', head: true }).eq('transformed', true);

  console.log('\n📊 Database status:');
  console.log(`   Total tools: ${total}`);
  console.log(`   Transformed: ${transformed}`);
  console.log(`   Pending: ${total - transformed}`);

  console.log('\n✅ Migration script complete.');
  console.log('\n🎯 Next: node scripts/transform-tools.cjs --sample');
}

runMigration().catch(console.error);
#!/usr/bin/env node
const{createClient}=require('@supabase/supabase-js');
require('dotenv').config({path:'.env.local'});
const supabase=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY);

async function main(){
  const {data} = await supabase.from('tools').select('name,original_source,source_url,tagline,long_description,target_audience').limit(5);
  data.forEach(t=>{
    console.log(t.name+':');
    console.log('  original_source:',t.original_source);
    console.log('  source_url:',t.source_url);
    console.log('  tagline:',JSON.stringify(t.tagline));
    console.log('  long_description:',JSON.stringify(t.long_description));
    console.log('  target_audience:',JSON.stringify(t.target_audience));
  });
}
main().catch(console.error);
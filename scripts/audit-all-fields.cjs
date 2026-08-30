#!/usr/bin/env node
/**
 * audit-all-fields.cjs — Diagnóstico completo de calidad de traducciones EN→ES
 */
const fs = require('fs');
const path = require('path');
require('dotenv').config({path:path.join(__dirname,'..','.env.local')});
const {createClient}=require('@supabase/supabase-js');
const s=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY);

const esWords=['el','la','de','en','y','para','con','una','por','es','son','del','al','lo','que','se','su','un','tiene','pero','más','como','sin','sobre','entre'];

function isSpanishText(text) {
  if(typeof text!=='string') return false;
  const words=text.toLowerCase().split(/\s+/);
  return words.filter(w=>esWords.includes(w)).length/Math.max(words.length,1)>0.12||/[áéíóúñü]/i.test(text);
}

function isEnglishItem(item) {
  if(typeof item!=='string') return false;
  return /^[A-Z]/.test(item)&&/[.!?]$/.test(item)&&!/[áéíóúñü]/i.test(item);
}

function hasPrefixedLabel(item) {
  if(typeof item!=='string') return false;
  return /^(Beneficio|Con|Desventaja|Ideal|Perfecto|Aprende|Consejo|Característica|Feature|Característica|Aspecto)\s/.test(item);
}

async function main() {
  const {data:tools}=await s.from('tools').select('id,name,pros,pros_es,cons,cons_es,features,features_es,use_cases,use_cases_es,tagline,tagline_es,description,description_es').limit(2000);
  console.log('Total fetched:', tools?.length);

  const S={};
  for(const f of ['pros_es','cons_es','features_es','use_cases_es']) S[f]={clean:0,hybridEN:0,hybridPrefixed:0,empty:0,total:0};
  S.tagline_es={clean:0,copied:0,hybrid:0,empty:0,total:0};
  S.description_es={clean:0,copied:0,hybrid:0,empty:0,total:0};

  for(const t of tools||[]) {
    if(!t.pros) continue; // only tools with EN content
    S.tagline_es.total++;
    if(!t.tagline_es) S.tagline_es.empty++;
    else if(t.tagline===t.tagline_es) S.tagline_es.copied++;
    else if(!isSpanishText(t.tagline_es)) S.tagline_es.hybrid++;
    else S.tagline_es.clean++;

    if(!t.description_es) S.description_es.empty++;
    else if(t.description===t.description_es) S.description_es.copied++;
    else if(!isSpanishText(t.description_es)) S.description_es.hybrid++;
    else S.description_es.clean++;

    for(const f of ['pros_es','cons_es','features_es','use_cases_es']) {
      const arr=t[f];
      S[f].total++;
      if(!arr||!Array.isArray(arr)||arr.length===0) { S[f].empty++; continue; }
      const hasPrefixed=arr.some(hasPrefixedLabel);
      const hasEN=arr.some(isEnglishItem);
      if(hasPrefixed) S[f].hybridPrefixed++;
      else if(hasEN) S[f].hybridEN++;
      else S[f].clean++;
    }
  }

  console.log('\n{field}              {clean}    {EN_hybrid}  {Prefixed}   {copied}  {empty}');
  console.log('-'.repeat(70));
  for(const [f,st] of Object.entries(S)) {
    const tot=st.total||1;
    console.log(
      f.padEnd(22),
      String(st.clean+'/'+Math.round(st.clean/tot*100)+'%').padStart(10),
      String(st.hybridEN+'/'+Math.round(st.hybridEN/tot*100)+'%').padStart(11),
      String(st.hybridPrefixed+'/'+Math.round(st.hybridPrefixed/tot*100)+'%').padStart(11),
      String(st.copied+'/'+Math.round((st.copied||0)/tot*100)+'%').padStart(10),
      String(st.empty).padStart(6)
    );
  }

  console.log('\n=== REPARACIONES NECESARIAS ===');
  const repairs=[
    ['pros_es','hybridEN',S.pros_es.hybridEN,'items en inglés (array)'],
    ['pros_es','hybridPrefixed',S.pros_es.hybridPrefixed,'con prefijo EN (Beneficio:, etc.)'],
    ['cons_es','hybridEN',S.cons_es.hybridEN,'items en inglés'],
    ['cons_es','hybridPrefixed',S.cons_es.hybridPrefixed,'con prefijo EN'],
    ['features_es','hybridEN',S.features_es.hybridEN,'features en inglés'],
    ['features_es','hybridPrefixed',S.features_es.hybridPrefixed,'con prefijo EN'],
    ['use_cases_es','hybridEN',S.use_cases_es.hybridEN,'use_cases en inglés'],
    ['use_cases_es','hybridPrefixed',S.use_cases_es.hybridPrefixed,'con prefijo EN'],
    ['tagline_es','hybrid',S.tagline_es.hybrid,'tagline en inglés (no traducida)'],
    ['tagline_es','copied',S.tagline_es.copied,'tagline copia de EN'],
    ['description_es','hybrid',S.description_es.hybrid,'description en inglés'],
    ['description_es','copied',S.description_es.copied,'description copia de EN'],
  ];
  for(const [field,issue,count,desc] of repairs) {
    if(count>0) console.log(field.padEnd(20), count+' tools:', desc);
  }
}
main().catch(e=>{console.error(e.message);process.exit(1);});

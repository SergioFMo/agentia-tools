require("dotenv").config({ path: ".env.local" });
const { createClient } = require("@supabase/supabase-js");
const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function main() {
  // The actual page query format is: "Necesito una herramienta de IA para: Codificacion"
  // This is a sentence that won't match any tool description directly
  // textSearch should split by spaces and score each word, but the result is always 0
  
  // Check ChatGPT, Claude, Intercom
  const names = ["ChatGPT", "Claude", "Intercom"];
  for (const name of names) {
    const r = await client.from("tools").select("id,name,is_featured,avg_rating,category").ilike("name", "%" + name + "%").limit(3);
    console.log(name + ":", r.data?.length, JSON.stringify(r.data));
  }
  
  // Test "codificacion" in description_agentia
  const r2 = await client.from("tools").select("id,name").ilike("description_agentia","%codificacion%").limit(5);
  console.log("\nilike desc_agentia %codificacion%:", r2.data?.length);
  
  // "code" works but "codigo" doesn't (Spanish vs English)
  const r3 = await client.from("tools").select("id,name").ilike("description_agentia","%code%").limit(5);
  console.log("ilike desc_agentia %code%:", r3.data?.length, r3.data?.map(t=>t.name));
  
  // Check the ACTUAL query from the page when user selects "Codificacion"
  // parts.join(', ') would give "Codificacion" (Spanish)
  // Full query: "Necesito una herramienta de IA para: Codificacion. "
  
  const query = "Necesito una herramienta de IA para: Codificacion";
  const words = query.toLowerCase().split(/\s+/).filter(w => w.length > 2);
  console.log("\nQuery words (>2 chars):", words);
  
  // The score function should work on word-by-word basis
  // But if none of the words match description_agentia, result is empty
  
  // Test what description_agentia looks like - get a code-related tool
  const r4 = await client.from("tools").select("id,name,description_agentia").ilike("description_agentia","%code%").limit(3);
  console.log("\nCode-related tools description_agentia:");
  r4.data?.forEach(t => console.log("  " + t.name + ": " + t.description_agentia.substring(0, 150)));
}
main().catch(console.error);
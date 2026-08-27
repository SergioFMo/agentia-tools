require("dotenv").config({ path: ".env.local" });
const { createClient } = require("@supabase/supabase-js");
const https = require("https");

const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

// Check what getOpenRouterKey returns
function getOpenRouterKey() {
  try {
    const fs = require("fs");
    const homeDir = process.env.HOME || "/root";
    const keyPath = require("path").join(homeDir, ".hermes/.env");
    const content = fs.readFileSync(keyPath, "utf8");
    const match = content.match(/OPENROUTER_API_KEY=["']?(.+?)["']?$/m);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

console.log("Supabase URL:", process.env.NEXT_PUBLIC_SUPABASE_URL ? "OK" : "MISSING");
console.log("Supabase Key:", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? "OK" : "MISSING");
console.log("OpenRouter Key:", getOpenRouterKey() ? "OK (" + getOpenRouterKey().substring(0,10) + "...)" : "MISSING");

// Now test the /api/recommend endpoint more carefully
const data = JSON.stringify({query:"chat", locale:"en", limit:3});
const reqOptions = {
  hostname: "localhost",
  port: 3000,
  path: "/api/recommend",
  method: "POST",
  headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(data) }
};
const req = https.request(reqOptions, res => {
  let body = "";
  res.on("data", chunk => body += chunk);
  res.on("end", () => {
    console.log("Status:", res.statusCode);
    console.log("Body:", body.substring(0, 500));
  });
});
req.on("error", e => console.error("Request error:", e));
req.write(data);
req.end();
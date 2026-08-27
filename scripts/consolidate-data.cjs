#!/usr/bin/env node
/**
 * Agentia Tools - Complete Data Consolidation
 * Combines all extracted data files into one master file
 */

const fs = require('fs');

const allFiles = [
  '/tmp/ai-tools-extracted.json',      // Agents (10)
  '/tmp/ai-tools-automation.json',    // Automation (15)
  '/tmp/ai-tools-writing.json',       // Writing (15)
  '/tmp/ai-tools-all-categories.json', // 6 categories (60)
  '/tmp/ai-tools-expanded.json',      // 8 categories (45)
  '/tmp/ai-tools-final-batch.json'    // Final batch (6)
];

let allTools = [];
let fileInfo = [];

for (const file of allFiles) {
  if (fs.existsSync(file)) {
    const tools = JSON.parse(fs.readFileSync(file, 'utf8'));
    allTools = [...allTools, ...tools];
    fileInfo.push({ file: file.split('/').pop(), count: tools.length });
  }
}

// Remove duplicates by slug
const slugSet = new Set();
const uniqueTools = [];
for (const tool of allTools) {
  if (!slugSet.has(tool.slug)) {
    slugSet.add(tool.slug);
    uniqueTools.push(tool);
  }
}

// Save master file
const outputPath = '/tmp/ai-tools-master.json';
fs.writeFileSync(outputPath, JSON.stringify(uniqueTools, null, 2));

// Generate summary
console.log('='.repeat(60));
console.log('📊 AGENTIA TOOLS - COMPLETE DATA CONSOLIDATION');
console.log('='.repeat(60));

console.log('\n📂 Source files:');
fileInfo.forEach(f => console.log(`   ${f.file}: ${f.count} tools`));

console.log(`\n📦 Total before dedup: ${allTools.length}`);
console.log(`📦 After dedup: ${uniqueTools.length} unique tools`);

const featured = uniqueTools.filter(t => t.is_featured).length;
const popular = uniqueTools.filter(t => t.is_popular).length;
const spanish = uniqueTools.filter(t => t.support_spanish).length;

console.log(`\n⭐ Featured: ${featured}`);
console.log(`🔥 Popular: ${popular}`);
console.log(`🇪🇸 Spanish support: ${spanish}`);

console.log('\n📂 By category:');
const catCount = {};
uniqueTools.forEach(t => {
  const cat = t.categories?.[0] || 'Other';
  catCount[cat] = (catCount[cat] || 0) + 1;
});
Object.entries(catCount).sort((a, b) => b[1] - a[1]).forEach(([cat, count]) => {
  console.log(`   ${cat}: ${count}`);
});

console.log(`\n💾 Master file: ${outputPath}`);

if (uniqueTools.length >= 150) {
  console.log('\n✅ GOAL ACHIEVED: 150+ tools extracted!');
} else {
  console.log(`\n⚠️  Need ${150 - uniqueTools.length} more tools`);
}

console.log('='.repeat(60));

// Show featured tools
console.log('\n⭐ ALL FEATURED TOOLS:');
uniqueTools.filter(t => t.is_featured).sort((a, b) => b.rating - a.rating).forEach((t, i) => {
  const cat = t.categories?.[0] || 'Other';
  console.log(`   ${i + 1}. ${t.name} (${t.rating}/10) - ${cat}`);
});

// Price analysis
console.log('\n💰 Pricing distribution:');
const priceDist = { free: 0, freemium: 0, paid: 0, unknown: 0 };
uniqueTools.forEach(t => {
  const pt = t.pricing_type || 'unknown';
  if (priceDist[pt] !== undefined) priceDist[pt]++;
  else priceDist.unknown++;
});
Object.entries(priceDist).forEach(([type, count]) => {
  console.log(`   ${type}: ${count}`);
});

console.log('\n🎯 Next step: Run seed-complete.cjs to load to Supabase');
console.log('='.repeat(60));
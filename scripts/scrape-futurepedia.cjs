#!/usr/bin/env node
/**
 * Agentia Tools - Futurepedia Scraper v3 (Robust Edition)
 * 
 * Features:
 * - Rate limiting: 3-5s delays between requests
 * - User-Agent rotation: 5 different realistic UAs
 * - Sequential processing: no parallelism to avoid detection
 * - Logo downloading: local storage to avoid CDN dependency
 * - Anti-ban: random delays, smart retry with backoff
 * - Comprehensive error handling
 * 
 * Usage:
 *   node scrape-futurepedia.cjs --seed https://www.futurepedia.io/tool/claude --limit 30
 *   node scrape-futurepedia.cjs --scrape-logos --logos-dir ./public/logos
 */

const { chromium } = require('playwright');
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// === CONFIGURATION ===
const args = process.argv.slice(2);
let startUrl = 'https://www.futurepedia.io/tool/claude';
let outputFile = '/tmp/futurepedia-scraped.json';
let headless = true;
let limit = 50;
let scrapeLogos = false;
let logosDir = './public/logos';

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--seed' && args[i + 1]) startUrl = args[++i];
  if (args[i] === '--output' && args[i + 1]) outputFile = args[++i];
  if (args[i] === '--no-headless') headless = false;
  if (args[i] === '--limit' && args[i + 1]) limit = parseInt(args[++i]);
  if (args[i] === '--scrape-logos') scrapeLogos = true;
  if (args[i] === '--logos-dir' && args[i + 1]) logosDir = args[++i];
}

// User-Agent rotation (realistic browser UAs)
const USER_AGENTS = [
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0'
];

// Known official website patterns (fallback when scraping fails)
const KNOWN_OFFICIAL_URLS = {
  'claude': 'https://claude.ai',
  'chatgpt': 'https://chatgpt.com',
  'perplexity-ai': 'https://perplexity.ai',
  'gemini': 'https://gemini.google.com',
  'midjourney': 'https://www.midjourney.com',
  'stable-diffusion': 'https://stability.ai',
  'dall-e-3': 'https://openai.com/dall-e-3',
  'llama': 'https://llama.meta.com',
  'mistral': 'https://mistral.ai',
  'grok': 'https://x.ai/grok',
  'copilot': 'https://copilot.microsoft.com',
  'github-copilot': 'https://github.com/features/copilot',
  'claude-code': 'https://claude.ai/claude-code',
  'cursor': 'https://cursor.com',
  'windsurf': 'https://windsurf.ai',
  'replit': 'https://replit.com',
  'v0': 'https://v0.dev',
  'bolt': 'https://bolt.new',
  'loops': 'https://loops.new',
};

// Anti-ban patterns
const SOCIAL_EXCLUDE = ['twitter.com', 'x.com', 'linkedin.com', 'youtube.com', 'github.com', 'facebook.com', 'instagram.com'];
const AFFILIATE_EXCLUDE = ['monica.im', 'affiliate', 'ref=', 'partner', 'invitation'];
const BLOCKED_DOMAINS = ['futurepedia.io']; // Don't scrape external links

// === STATE ===
const scrapedTools = new Map();
const queue = [startUrl];
const errors = [];
const downloadedLogos = new Map(); // slug -> local path

// === HELPERS ===
function randDelay(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomUA() {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
}

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function hashUrl(url) {
  return crypto.createHash('md5').update(url).digest('hex').slice(0, 16);
}

// Download image to local storage
async function downloadLogo(imageUrl, slug, dir) {
  if (!imageUrl || !imageUrl.includes('cdn2.futurepedia.io')) return null;
  
  try {
    const ext = path.extname(new URL(imageUrl).pathname) || '.png';
    const filename = `${slug}${ext}`;
    const filepath = path.join(dir, filename);
    
    // Skip if already downloaded
    if (fs.existsSync(filepath)) {
      console.log(`    Logo already exists: ${filename}`);
      return `/logos/${filename}`;
    }
    
    await downloadFile(imageUrl, filepath);
    console.log(`    ✓ Downloaded logo: ${filename}`);
    return `/logos/${filename}`;
  } catch (err) {
    console.log(`    ✗ Failed to download logo: ${err.message}`);
    return null;
  }
}

// Generic file download (follows redirects, handles both http/https)
function downloadFile(url, filepath) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    const tempPath = filepath + '.tmp';
    
    const file = fs.createWriteStream(tempPath);
    
    const request = protocol.get(url, {
      headers: {
        'User-Agent': getRandomUA(),
        'Accept': 'image/webp,image/apng,image/*,*/*',
        'Accept-Language': 'en-US,en;q=0.9',
        'Referer': 'https://www.futurepedia.io/',
      },
      timeout: 15000
    }, (response) => {
      // Handle redirects
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        file.close();
        downloadFile(response.headers.location, filepath).then(resolve).catch(reject);
        return;
      }
      
      if (response.statusCode !== 200) {
        file.close();
        fs.unlink(tempPath, () => {});
        reject(new Error(`HTTP ${response.statusCode}`));
        return;
      }
      
      response.pipe(file);
      
      file.on('finish', () => {
        file.close();
        fs.rename(tempPath, filepath, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    });
    
    request.on('error', (err) => {
      file.close();
      fs.unlink(tempPath, () => {});
      reject(err);
    });
    
    request.on('timeout', () => {
      request.destroy();
      file.close();
      fs.unlink(tempPath, () => {});
      reject(new Error('Download timeout'));
    });
  });
}

// === BROWSER SETUP ===
async function createBrowser() {
  const browser = await chromium.launch({ 
    headless,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-blink-features=AutomationControlled',
      '--disable-web-security',
    ]
  });
  
  const context = await browser.newContext({
    userAgent: getRandomUA(),
    viewport: { width: 1280, height: 800 },
    locale: 'en-US',
    timezoneId: 'America/New_York',
    extraHTTPHeaders: {
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*',
    }
  });
  
  return { browser, context };
}

// === MAIN EXTRACTION ===
async function extractToolData(page, retryCount = 0) {
  const data = {};
  const maxRetries = 3;
  
  try {
    // === IDENTIFICATION ===
    const name = await page.$eval('h1', el => el.textContent.trim()).catch(() => null);
    if (!name) throw new Error('Could not find tool name (h1)');
    data.name = name;
    
    const url = page.url();
    const slugMatch = url.match(/\/tool\/([^/]+)/);
    data.slug = slugMatch ? slugMatch[1] : slugify(name);
    data.source_url = url;
    
    // === OFFICIAL WEBSITE ===
    const allLinks = await page.$$('a[href*="://"]');
    let websiteUrl = null;
    
    for (const link of allLinks) {
      const text = await link.textContent().catch(() => '');
      const href = await link.getAttribute('href').catch(() => '');
      
      // Skip social, affiliate, and external links
      if (SOCIAL_EXCLUDE.some(d => href.includes(d))) continue;
      if (AFFILIATE_EXCLUDE.some(d => href.includes(d))) continue;
      if (href.includes('futurepedia')) continue;
      if (!href.startsWith('http')) continue;
      
      // Prefer "Visit Website" exact match
      if (text.trim().toLowerCase() === 'visit website') {
        websiteUrl = href;
        break;
      }
    }
    
    // Fallback to known patterns
    if (!websiteUrl && KNOWN_OFFICIAL_URLS[data.slug]) {
      websiteUrl = KNOWN_OFFICIAL_URLS[data.slug];
    }
    
    data.website_url = websiteUrl;
    
    // === LOGO ===
    const logoEl = await page.$('img[alt*="Logo"]');
    if (logoEl) {
      const src = await logoEl.getAttribute('src').catch(() => null);
      if (src && src.includes('cdn2.futurepedia.io')) {
        data.logo_url = src;
        data.logo_source = 'futurepedia';
      }
    }
    
    // Fallback: any img with logo in alt
    if (!data.logo_url) {
      const imgs = await page.$$('img');
      for (const img of imgs) {
        const alt = await img.getAttribute('alt').catch(() => '');
        const src = await img.getAttribute('src').catch(() => '');
        if ((alt.toLowerCase().includes('logo') || alt === data.name + ' Logo') && src.includes('cdn2')) {
          data.logo_url = src;
          data.logo_source = 'futurepedia';
          break;
        }
      }
    }
    
    // === TAGLINE ===
    const h1El = await page.$('h1');
    if (h1El) {
      const tagline = await h1El.evaluate(el => {
        const next = el.nextElementSibling;
        return next ? next.textContent.trim() : '';
      });
      if (tagline && tagline.length > 10 && tagline.length < 200) {
        data.tagline = tagline;
      }
    }
    
    // === DESCRIPTION ===
    const h2s = await page.$$('h2');
    for (const h2 of h2s) {
      const text = await h2.textContent().catch(() => '');
      if (text.includes('What is ')) {
        const next = await h2.evaluateHandle(el => el.nextElementSibling);
        if (next) {
          data.description = await next.evaluate(el => el.textContent.trim());
          break;
        }
      }
    }
    
    // === CATEGORIES ===
    const categories = [];
    const categoryBadges = await page.$$('a[href*="/ai-"]');
    for (const link of categoryBadges) {
      const href = await link.getAttribute('href').catch(() => '');
      const text = await link.textContent().catch(() => '');
      if (href.match(/^\/ai-[\w-]+$/) && text && text.length > 2 && text.length < 50) {
        categories.push({
          name: text.replace(/\(\d+\)/, '').trim(),
          slug: href.replace('/', '')
        });
      }
    }
    const seen = new Set();
    data.categories = categories.filter(c => {
      if (seen.has(c.slug)) return false;
      seen.add(c.slug);
      return true;
    });
    
    // === PRICING ===
    const pricingItems = [];
    const h3s = await page.$$('h3');
    for (const h3 of h3s) {
      const text = await h3.textContent().catch(() => '');
      if (text.includes('Pricing')) {
        const next = await h3.evaluateHandle(el => el.nextElementSibling);
        if (next) {
          const pricingText = await next.evaluate(el => el.innerText);
          const lines = pricingText.split('\n').filter(l => l.trim());
          
          const lower = pricingText.toLowerCase();
          if (lower.includes('free') && !lower.includes('paid')) {
            data.pricing_type = 'free';
          } else if (lower.includes('free') && lower.includes('paid')) {
            data.pricing_type = 'freemium';
          } else if (lower.includes('contact') || lower.includes('custom')) {
            data.pricing_type = 'contact';
          } else {
            data.pricing_type = 'paid';
          }
          
          const priceMatches = pricingText.match(/\$\d+/g) || [];
          if (priceMatches.length > 0) {
            data.price_monthly = parseInt(priceMatches[0].replace('$', ''));
          }
          if (priceMatches.length > 1) {
            data.price_yearly = parseInt(priceMatches[1].replace('$', ''));
          }
          
          pricingItems.push(...lines.filter(l => l.length > 0));
        }
        break;
      }
    }
    data.pricing_tiers = pricingItems;
    
    // === FEATURES ===
    const features = [];
    const featureBlocks = await page.$$('h3, h4');
    for (const block of featureBlocks) {
      const text = await block.textContent().catch(() => '');
      if (text.includes('Key Features') || text.includes('Features')) {
        const items = await block.evaluate(el => {
          const result = [];
          let sibling = el.nextElementSibling;
          let count = 0;
          while (sibling && count < 20) {
            const spans = sibling.querySelectorAll('span, li, p');
            spans.forEach(s => { 
              const t = s.textContent.trim(); 
              if (t && t.length > 5) result.push(t); 
            });
            sibling = sibling.nextElementSibling;
            count++;
          }
          return result.slice(0, 15);
        });
        features.push(...items);
        break;
      }
    }
    data.features = [...new Set(features)].slice(0, 15);
    
    // === PROS / CONS ===
    const pros = [], cons = [];
    for (const h3 of h3s) {
      const text = await h3.textContent().catch(() => '');
      if (text.toLowerCase().includes('pros')) {
        const next = await h3.evaluateHandle(el => el.nextElementSibling);
        if (next) {
          const items = await next.evaluate(el => {
            return Array.from(el.querySelectorAll('li, span')).map(e => e.textContent.trim()).filter(t => t.length > 5);
          });
          pros.push(...items.slice(0, 5));
        }
      }
      if (text.toLowerCase().includes('cons') || text.toLowerCase().includes('drawbacks')) {
        const next = await h3.evaluateHandle(el => el.nextElementSibling);
        if (next) {
          const items = await next.evaluate(el => {
            return Array.from(el.querySelectorAll('li, span')).map(e => e.textContent.trim()).filter(t => t.length > 5);
          });
          cons.push(...items.slice(0, 5));
        }
      }
    }
    data.pros = [...new Set(pros)].slice(0, 5);
    data.cons = [...new Set(cons)].slice(0, 5);
    
    // === USE CASES ===
    const useCases = [];
    for (const h3 of h3s) {
      const text = await h3.textContent().catch(() => '');
      if (text.includes('Who is Using')) {
        const next = await h3.evaluateHandle(el => el.nextElementSibling);
        if (next) {
          const items = await next.evaluate(el => {
            return Array.from(el.querySelectorAll('li, span')).map(e => e.textContent.trim()).filter(t => t.length > 3);
          });
          useCases.push(...items.slice(0, 8));
        }
        break;
      }
    }
    data.use_cases = [...new Set(useCases)].slice(0, 8);
    
    // === UNIQUE VALUE ===
    for (const h3 of h3s) {
      const text = await h3.textContent().catch(() => '');
      if (text.includes('What Makes') || text.includes('Unique')) {
        const next = await h3.evaluateHandle(el => el.nextElementSibling);
        if (next) {
          data.unique_value = await next.evaluate(el => el.textContent.trim());
          break;
        }
      }
    }
    
    // === RATINGS ===
    const ratingEl = await page.$('[class*="rating"], [class*="stars"]');
    if (ratingEl) {
      const rating = await ratingEl.evaluate(el => {
        const text = el.textContent || '';
        const match = text.match(/(\d+\.?\d*)\s*(?:out of)?\/?\s*5/);
        return match ? parseFloat(match[1]) : null;
      });
      if (rating) data.avg_rating = rating;
    }
    
    // Review count
    const reviewEl = await page.$('[class*="review"]');
    if (reviewEl) {
      const reviewText = await reviewEl.textContent().catch(() => '');
      const match = reviewText.match(/(\d+)\s*(?:user\s+)?reviews?/i);
      if (match) data.review_count = parseInt(match[1]);
    }
    
    // Votes
    const votesEl = await page.$('[class*="vote"]');
    if (votesEl) {
      const votesText = await votesEl.textContent().catch(() => '');
      const match = votesText.match(/(\d+)/);
      if (match) data.votes_count = parseInt(match[1]);
    }
    
    // Review scores breakdown
    const reviewScores = {};
    const scoreEls = await page.$$('[class*="score"], [class*="rating-item"]');
    for (const el of scoreEls) {
      const text = await el.textContent().catch(() => '');
      const scoreMatch = text.match(/([\w\s]+):\s*(\d+\.?\d*)/);
      if (scoreMatch) {
        const key = scoreMatch[1].trim().toLowerCase().replace(/\s+/g, '_');
        reviewScores[key] = parseFloat(scoreMatch[2]);
      }
    }
    if (Object.keys(reviewScores).length > 0) data.review_scores = reviewScores;
    
    // === SOCIAL LINKS ===
    const socialLinks = {};
    const socialSelectors = ['a[href*="twitter.com"]', 'a[href*="x.com"]', 'a[href*="linkedin.com"]', 'a[href*="youtube.com"]'];
    for (const sel of socialSelectors) {
      const links = await page.$$(sel);
      for (const link of links) {
        const href = await link.getAttribute('href').catch(() => '');
        if (href && !href.includes('futurepedia')) {
          if (href.includes('twitter.com') || href.includes('x.com')) socialLinks.twitter = href;
          else if (href.includes('linkedin.com')) socialLinks.linkedin = href;
          else if (href.includes('youtube.com')) socialLinks.youtube = href;
        }
      }
    }
    if (Object.keys(socialLinks).length > 0) data.social_links = socialLinks;
    
    // === VERIFIED / UPDATED ===
    const verifiedEl = await page.$('[class*="verified"]');
    data.verified = !!verifiedEl;
    
    const updatedEl = await page.$('[class*="updated"], [class*="date"]');
    if (updatedEl) {
      const updatedText = await updatedEl.textContent().catch(() => '');
      const dateMatch = updatedText.match(/\d{2}\/\d{2}\/\d{4}/);
      if (dateMatch) data.updated_date = dateMatch[0];
    }
    
    // === API / FEATURES FLAGS ===
    const apiEl = await page.$('[class*="api"]');
    data.has_api = !!apiEl;
    
    const embedEl = await page.$('[class*="embed"], iframe[src*="youtube"]');
    data.has_embed = !!embedEl;
    data.video_url = null;
    const iframe = await page.$('iframe[src*="youtube"]');
    if (iframe) {
      const src = await iframe.getAttribute('src').catch(() => '');
      if (src) data.video_url = src;
    }
    
    // === SOURCE URL (already set) ===
    data.source_url = url;
    
    // === TOOL ID (from URL or generated) ===
    data.tool_id = data.slug;
    
  } catch (err) {
    if (retryCount < maxRetries) {
      console.log(`    Retry ${retryCount + 1}/${maxRetries}: ${err.message}`);
      await delay(randDelay(3000, 6000));
      return extractToolData(page, retryCount + 1);
    }
    throw err;
  }
  
  return data;
}

// === SCRAPE LOGOS ===
async function downloadAllLogos(tools, dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  console.log(`\n📥 Downloading ${tools.length} logos to ${dir}...`);
  
  for (const tool of tools) {
    if (!tool.logo_url) continue;
    
    const localPath = await downloadLogo(tool.logo_url, tool.slug, dir);
    if (localPath) {
      downloadedLogos.set(tool.slug, localPath);
      tool.local_logo_url = localPath;
      tool.logo_url = localPath; // Override CDN URL with local
    }
    
    // Random delay between logo downloads
    await delay(randDelay(500, 1500));
  }
  
  console.log(`\n✓ Downloaded ${downloadedLogos.size} logos`);
}

// === MAIN SCRAPER ===
async function scrape() {
  console.log('╔═══════════════════════════════════════════════╗');
  console.log('║  Futurepedia Scraper v3 (Robust Edition)     ║');
  console.log('╠═══════════════════════════════════════════════╣');
  console.log(`║  Start:   ${startUrl.substring(0, 50)}`);
  console.log(`║  Output:  ${outputFile}`);
  console.log(`║  Limit:   ${limit} tools`);
  console.log(`║  Logros:  ${scrapeLogos ? 'Yes (downloading)' : 'No (CDN URLs only)'}`);
  console.log(`║  UA:      ${getRandomUA().substring(0, 50)}...`);
  console.log('╚═══════════════════════════════════════════════╝\n');
  
  // Create logos directory if needed
  if (scrapeLogos && !fs.existsSync(logosDir)) {
    fs.mkdirSync(logosDir, { recursive: true });
  }
  
  const { browser, context } = await createBrowser();
  const page = await context.newPage();
  
  // Block unnecessary resources for speed
  await page.route('**/*.{png,jpg,jpeg,gif,svg,css,font}**', route => {
    if (route.request().url().includes('cdn2.futurepedia.io')) {
      route.continue(); // Allow logo CDN
    } else {
      route.abort(); // Block other images/CSS
    }
  });
  
  let scraped = 0;
  let pageErrors = 0;
  
  while (queue.length > 0 && scraped < limit) {
    const url = queue.shift();
    
    // Skip already scraped
    if (scrapedTools.has(url)) {
      console.log(`⏭ Already scraped: ${url}`);
      continue;
    }
    
    console.log(`\n→ Scraping [${scraped + 1}/${limit}]: ${url}`);
    
    try {
      // Rotate User-Agent for each request
      await context.setExtraHTTPHeaders({
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*',
      });
      
      await page.setExtraHTTPHeaders({});
      
      // Navigate with retry
      let navError = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
          navError = null;
          break;
        } catch (err) {
          navError = err;
          console.log(`  Attempt ${attempt + 1} failed: ${err.message}`);
          await delay(randDelay(3000, 6000));
          
          // Rotate UA on retry
          await context.close();
          const newCtx = await browser.newContext({
            userAgent: getRandomUA(),
            viewport: { width: 1280, height: 800 },
          });
          const newPage = await newCtx.newPage();
          await page.close();
          break;
        }
      }
      
      if (navError) {
        throw navError;
      }
      
      // Wait for dynamic content
      await delay(randDelay(2000, 4000));
      
      // Extract data
      const data = await extractToolData(page);
      
      if (data.name) {
        scrapedTools.set(url, data);
        console.log(`  ✓ ${data.name}`);
        console.log(`    Logo: ${data.logo_url ? '✓' : '✗'}`);
        console.log(`    Website: ${data.website_url || 'unknown'}`);
        console.log(`    Categories: ${data.categories?.length || 0}`);
        scraped++;
        
        // Enqueue related tool links from the page
        if (scraped < limit) {
          const toolLinks = await page.$$('a[href*="/tool/"]');
          for (const link of toolLinks) {
            const href = await link.getAttribute('href').catch(() => '');
            if (href && href.startsWith('/tool/') && !href.includes('#')) {
              const fullUrl = 'https://www.futurepedia.io' + href;
              if (!scrapedTools.has(fullUrl) && !queue.includes(fullUrl)) {
                queue.push(fullUrl);
              }
            }
          }
        }
      }
      
      // === CONSERVATIVE RATE LIMITING ===
      // Random delay 4-8 seconds between requests
      const waitTime = randDelay(4000, 8000);
      console.log(`  ⏳ Waiting ${waitTime}ms before next request...`);
      await delay(waitTime);
      
      // Occasional longer pause every 10 tools
      if (scraped % 10 === 0 && scraped > 0) {
        const pauseTime = randDelay(15000, 25000);
        console.log(`  😴 Taking a break (${pauseTime}ms) to avoid rate limiting...`);
        await delay(pauseTime);
      }
      
      pageErrors = 0;
      
    } catch (err) {
      pageErrors++;
      console.error(`  ✗ Error: ${err.message}`);
      errors.push({ url, error: err.message });
      
      // If multiple errors in a row, take a longer break
      if (pageErrors >= 3) {
        console.log(`  ⚠️  Multiple errors detected. Taking a 30s break...`);
        await delay(30000);
        pageErrors = 0;
      }
      
      // Continue with next URL
      continue;
    }
  }
  
  await browser.close();
  
  // === DOWNLOAD LOGOS ===
  const toolsArray = Array.from(scrapedTools.values());
  if (scrapeLogos && toolsArray.length > 0) {
    await downloadAllLogos(toolsArray, logosDir);
  }
  
  // === SAVE RESULTS ===
  const result = {
    scraped_at: new Date().toISOString(),
    total: toolsArray.length,
    errors: errors.length,
    tools: toolsArray
  };
  
  fs.writeFileSync(outputFile, JSON.stringify(result, null, 2));
  
  // === SUMMARY ===
  console.log('\n╔═══════════════════════════════════════════════╗');
  console.log('║  SCRAPING COMPLETE                          ║');
  console.log('╠═══════════════════════════════════════════════╣');
  console.log(`║  Scraped:   ${result.total} tools`);
  console.log(`║  Errors:    ${errors.length}`);
  console.log(`║  Saved:     ${outputFile}`);
  if (scrapeLogos) console.log(`║  Logos:     ${downloadedLogos.size} downloaded`);
  console.log('╚═══════════════════════════════════════════════╝');
  
  if (errors.length > 0) {
    console.log('\n⚠ Errors:');
    errors.slice(0, 5).forEach(e => console.log(`  - ${e.url}: ${e.error}`));
    if (errors.length > 5) console.log(`  ... and ${errors.length - 5} more`);
  }
  
  // Sample output
  if (result.total > 0) {
    console.log('\n📋 Sample (first tool):');
    console.log(JSON.stringify(result.tools[0], null, 2).slice(0, 1500) + '...');
  }
}

// === ENTRY POINT ===
scrape().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
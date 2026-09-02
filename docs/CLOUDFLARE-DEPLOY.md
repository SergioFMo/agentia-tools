# Agentia Tools — Cloudflare Pages Deployment Guide

## Overview

Cloudflare Pages is **completely free for private GitHub repos** — no Pro plan required.
It uses the GitHub integration, so every push to `main` triggers an automatic deploy.

> **Note:** Do NOT use `wrangler.toml` — that's for Cloudflare Workers.
> Cloudflare Pages uses the **Dashboard** or `wrangler pages deploy` command.

---

## Step 1: Create the project in Cloudflare Dashboard

1. Go to https://pages.cloudflare.com
2. Click **"Create a project"**
3. Click **"Connect to Git"**
4. Authorize GitHub if prompted
5. Search and select **`synaptialab/agentia-tools`**
6. On the configuration screen:

```
Production branch:    main
Build command:        npm run build
Output directory:     (leave EMPTY — do NOT set to .next)

Root directory:       frontend/   ← IMPORTANT
```

7. Click **"Save and Deploy"**

The first deploy will fail (expected) — then you add environment variables and redeploy.

---

## Step 2: Add environment variables

1. Go to your project → **Settings** → **Environment Variables**
2. Add each variable for both **Production** and **Preview** environments:

| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_APP_URL` | `https://agentia.tools` |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://ztyiroctxktfmtpsxwsh.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | *(your Supabase anon public key)* |
| `NEXT_PUBLIC_ENABLE_RECOMMENDER` | `true` |
| `NEXT_PUBLIC_ENABLE_ANALYTICS` | `false` |

> **Important:** For `SUPABASE_SERVICE_ROLE_KEY` → add it only as a **.dev variable** (not Production) if you use it in server-side code. Mark it as sensitive/secret.

3. Go to **Settings → Builds & Deployments → Environment** and set:
   - `NEXT_PUBLIC_APP_URL` = `https://agentia.tools`
   - Node.js version: **20.x**

4. Click **"Redeploy"** to trigger a new build with the variables.

---

## Step 3: Configure custom domain

1. **Settings → Custom Domains → Add custom domain**
2. Enter `agentia.tools`
3. Cloudflare automatically provisions the SSL certificate

---

## Step 4: Verify the deployment

After redeployment, visit `https://agentia.tools` and check:

- [ ] Homepage loads with 4 featured tools
- [ ] Cookie banner appears
- [ ] Navigation works (`/herramientas`, `/recomendador`, etc.)
- [ ] Tools load from Supabase (not empty)

---

## Build Output (what worked in the test)

```
✓ Compiled successfully in 10.2s
✓ TypeScript finished in 8.5s
✓ 13 pages generated

Route (app)
├ ƒ /                      (dynamic)
├ ƒ /api/featured-tools    (API)
├ ƒ /api/recommend         (API)
├ ƒ /api/tools             (API)
├ ƒ /api/translate         (API)
├ ƒ /api/vote              (API)
├ ƒ /herramienta/[slug]   (detail)
├ ƒ /herramientas          (listing)
└ ... (legal pages static)
```

All API routes (`/api/*`) are deployed as **Cloudflare Workers** — fully compatible with the current codebase (no Node.js-only APIs detected).

---

## Troubleshooting

### Build fails with "Module not found"
→ Run `npm install` locally and commit `package-lock.json`

### API routes return 500
→ Verify `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set correctly in environment variables

### Images not loading
→ The `next.config.ts` already has the correct `remotePatterns` for Supabase storage — no extra config needed

### CORS errors in API
→ Already configured in `vercel.json` headers — Cloudflare Pages respects standard Next.js headers

---

## Architecture Notes

- **SSR pages** (`/`, `/herramientas`, etc.) → Cloudflare Workers runtime
- **Static pages** (`/cookies`, `/privacidad`, `/terminos`, `/sobre-nosotros`) → CDN cached
- **API routes** (`/api/*`) → Cloudflare Workers with 10ms-50ms latency
- **Images** → Served from Supabase Storage CDN via `next/image`

This setup is functionally equivalent to Vercel for this application.

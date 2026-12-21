# Agentia Tools

**Bilingual (ES/EN) directory of 2,000+ AI tools with a semantic recommender — in production.**

🔗 Live site: [tools.agentia.click](https://tools.agentia.click)

Built and operated by [Synaptia Lab](mailto:synaptialab@gmail.com) (Spain). The catalog grows every
day through a fully automated ingestion pipeline; every tool page is bilingual and original content.

![Agentia Tools](public/logo-main.png)

---

## What it does

- **Catalog of 2,000+ AI tools** — every entry has an original English description (rewritten
  in-house, never copied verbatim from the source directory) and a full Spanish translation:
  tagline, description, features, pros/cons, use cases and *best for*.
- **Semantic recommender** — natural-language queries ("herramienta para crear imágenes con IA",
  "video editing on a budget") are matched through vector search, not keywords.
- **Category browsing, pricing filters, search, tool detail pages** — all bilingual with a
  server-side locale cookie and a reactive client-side toggle.
- **Daily automated operations** — ingestion, content enrichment, translation, embeddings,
  commit, push and deploy run unattended (see *Pipeline* below), with self-verifying health
  checks and a daily report.

## Architecture

```
Futurepedia sitemap ──▶ daily cron pipeline ──▶ Supabase (PostgreSQL + pgvector)
                        (diff, ingest ≤10/day,        │
                         EN rewrite, ES translate,    ├──▶ Next.js (App Router, RSC)
                         embeddings, commit+push)     │      │
                        │                             │      └─▶ Vercel (via GitHub Actions)
                        └─ BGE-M3 embeddings service (self-hosted, 1024-dim, token auth)
```

- **Frontend**: Next.js (App Router, React Server Components) + Tailwind + shadcn/ui.
  Server components query Supabase directly; the listing loader paginates the full catalog in
  1,000-row batches in a loop (fixed a hard-cap bug that froze the visible counter at 2,000).
- **Database**: Supabase — PostgreSQL with `pgvector`; ~30 columns per tool including the
  bilingual field set and embedding columns.
- **Embeddings**: a self-hosted **BGE-M3** service produces 1024-dim vectors for every tool
  (bilingual), called with token auth; search degrades gracefully in three levels
  (local vector service → remote embedding API → plain text search) so the site never goes down.
- **Search**: PostgREST RPC (`match_tools`) over an IVFFlat index.
- **CI/CD**: GitHub Actions → Vercel on every push to `main`; ~2-4 min green builds are the
  deploy contract.

## The daily pipeline (the interesting part)

A cron-driven agent runs every morning and executes a self-contained pipeline:

1. **Diff** the Futurepedia sitemap against the local catalog state.
2. **Ingest** up to 10 new tools/day (conservative limit) with upsert-on-slug semantics —
   tools are never bulk-deleted; source churn is only *reported*.
3. **Rewrite** each new English description to be original (not a copy of the source).
4. **Translate** all content fields to Spanish (LLM pipeline, idempotent — only pending rows).
5. **Generate embeddings** for the new rows (local BGE-M3 service).
6. **Commit + push** logos and sync state, which triggers the GitHub Actions → Vercel deploy.
7. **Self-verify**: the job re-checks `git log origin/main..HEAD` and *must* open its report
   with an error marker (`🚨 ERROR_PUSH_PENDIENTE`) if any commit failed to reach the remote —
   a guard added after a real incident where a silently-skipped push froze the public site for
   three days while the database kept growing.

The same runtime also wrote most of the historical translations, enrichment passes and logo
tooling in this repo (see `AGENTS.md` for the agent operating notes).

## Data sources & editorial policy

- The catalog is seeded and continuously synced from public directories (Futurepedia's
  sitemap and tool pages). Facts (names, URLs, pricing) are factual data; **all editorial text
  on this site is generated in-house** — English descriptions are rewritten and Spanish is our
  own translation, so no third-party editorial content is republished.
- Product logos are the respective products' marks, used nominatively for identification —
  standard practice for directories.
- Junk rows (source articles/videos that slip in posing as tools) are detected with a
  heuristic filter, fully backed up to `docs/` and removed — see
  `docs/catalog-hygiene-2026-12-21.json` for the audit trail.

## Repository layout

```
src/                 Next.js application (App Router)
scripts/             production pipeline (sync, enrichment, translations, reports)
supabase/            schema and migrations (pgvector, RLS, RPCs)
docs/                runbooks, audits, hygiene reports
archive/             one-off legacy scripts and data snapshots, kept for history
migrations/ prisma/  additional schema artifacts
```

## Local development

```bash
npm install
# .env.local with:
#   NEXT_PUBLIC_SUPABASE_URL=...
#   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
#   SUPABASE_SERVICE_ROLE_KEY=...   (only needed for pipeline scripts)
npm run dev
```

## Engineering notes

- PostgREST pagination over the whole catalog in 1,000-row batches (loop with a safety cap).
- A debugging war story worth reading: the recommender once returned the same five tools for
  every query — numerically valid, silently wrong. Root cause: a chunked HTTPS request from
  the serverless runtime arrived with an empty body, so the embedding service embedded `""`.
  The fix (explicit `Content-Length` + validation) is in the embeddings client.
- SEO: sitemap regenerated from the live catalog, robots and canonical URLs on the custom
  domain, GA4 behind a cookie-consent banner.

---

*Operator: Synaptia Lab · contact: synaptialab@gmail.com*

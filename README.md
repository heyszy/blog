# zheyu.me

Minimal, fast-loading bilingual personal blog & Daily notes built with [Astro](https://astro.build) and deployed to [Cloudflare Workers](https://developers.cloudflare.com/workers/static-assets/).

## Structure

- **Posts**: `src/content/posts/{zh,en}/*.md` → `/posts/<slug>` & `/en/posts/<slug>`
- **Daily**: `src/content/daily/{zh,en}/YYYY-MM-DD.md` → `/daily/YYYY-MM-DD` & `/en/daily/YYYY-MM-DD`
- **Daily Images**: `src/assets/daily/YYYY-MM-DD/*` (shared between zh/en, auto-optimized to WebP at build time)
- **Daily Sources**: `digest/sources.md`

## Commands

```bash
pnpm dev        # Start local dev server
pnpm check      # Run Astro & TypeScript checks
pnpm build      # Build static site to ./dist
pnpm preview    # Preview production build locally
pnpm deploy     # Build and deploy to Cloudflare Workers
```

## Auto-Deploy via GitHub Actions

Repository secrets in **Settings → Secrets and variables → Actions**:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

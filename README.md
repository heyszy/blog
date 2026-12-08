# zheyu.me

Minimal, fast-loading bilingual personal blog built with [Astro](https://astro.build) and deployed to [Cloudflare Workers](https://developers.cloudflare.com/workers/static-assets/).

## Features

- **Bilingual (中文 / English)**: Chinese at `/` and English at `/en`, with a single-click language switcher and `hreflang` alternates.
- **Fast by default**: Pure static HTML, native system fonts, near-zero JS (~450B inline script for theme persistence), and edge caching via Cloudflare Workers Static Assets.
- **Typography & reading**: Dual-theme Shiki syntax highlighting, sticky desktop / collapsible mobile table of contents (TOC), and CJK-aware reading time estimation.
- **Discovery**: Tags archive, RSS feeds (`/rss.xml`, `/en/rss.xml`), Sitemap (`/sitemap-index.xml`), and Open Graph metadata.

## Commands

```bash
pnpm dev        # Start local dev server
pnpm check      # Run Astro & TypeScript checks
pnpm build      # Build static site to ./dist
pnpm preview    # Preview production build locally
pnpm deploy     # Build and deploy to Cloudflare Workers
```

## Writing Posts

Add Markdown files under:

- `src/content/posts/zh/<slug>.md` (Chinese)
- `src/content/posts/en/<slug>.md` (English)

Matching filenames (or frontmatter `translationKey`) link the two versions automatically in the language switcher.

## Auto-Deploy via GitHub Actions

Add these two repository secrets in **Settings → Secrets and variables → Actions**:

- `CLOUDFLARE_API_TOKEN`: Cloudflare API token with **Workers Scripts: Edit** and **Zone / DNS / Workers Routes** permissions (using the *Edit Cloudflare Workers* template).
- `CLOUDFLARE_ACCOUNT_ID`: Your Cloudflare Account ID.

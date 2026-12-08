---
title: Fast by Default
description: A few simple choices that keep a personal website instant — system fonts, static HTML, build-time highlighting, and edge caching.
pubDate: 2026-12-07
tags:
  - web
  - performance
---

Most slow websites are not slow because of a tricky algorithm. They are slow because layers of default overhead quietly accumulate over time.

## Subtraction Beats Micro-Optimization

When you keep the stack restrained from day one, speed comes almost for free:

1. **Native system font stack**: Zero font downloads, zero layout shift, and crisp rendering across macOS, iOS, Windows, and Linux.
2. **Build-time everything**: Markdown rendering, table of contents extraction, reading time estimation, and Shiki syntax highlighting all happen once during `astro build`.
3. **CSS variables for theming**: Code blocks use dual-theme CSS variables so switching between light and dark mode toggles a single `data-theme` attribute.

### Bilingual Reading Time at Build Time

Counting only whitespace-delimited words underestimates CJK prose, so separating CJK characters and Latin words produces much better estimates:

```ts
export function estimateReadingMinutes(text: string): number {
  const cjk = text.match(/[\u4e00-\u9fff]/g)?.length ?? 0;
  const words = text
    .replace(/[\u4e00-\u9fff]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.round(cjk / 350 + words / 220));
}
```

## Edge Static Delivery

With Cloudflare Workers Static Assets, a purely static Astro site needs no custom Worker entrypoint at all:

```jsonc
{
  "name": "zheyu-blog",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "404-page"
  }
}
```

Paired with immutable cache headers on hashed `/_astro/*` files and GitHub Actions for automated deploys, the whole setup stays simple and effortless to maintain.

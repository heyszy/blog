---
title: Hello, zheyu.me
description: Building a minimal, fast-loading bilingual personal blog with Astro and Cloudflare Workers.
pubDate: 2026-12-08
tags:
  - blog
  - astro
---

Welcome to **zheyu.me**. This is the first post on the site.

A personal blog works best when it gets out of the way: clear typography, calm spacing, no distractions, and pages that appear the instant you click a link.

## Why This Setup

Before writing any code, I settled on a few simple constraints:

- **Static by default**: [Astro](https://astro.build) compiles Markdown directly into plain HTML with zero client-side framework runtime.
- **Near-zero JavaScript**: Aside from a tiny inline script for toggling light and dark mode, nothing else runs in the browser — no trackers, no third-party font waterfalls.
- **Edge delivery**: Deployed directly as Cloudflare Workers Static Assets, served close to every reader.
- **First-class bilingual support**: Chinese lives at `/` and English lives at `/en`, with a single-click switcher in the header.

## Writing New Posts

Add a Markdown file under `src/content/posts/en/` or `src/content/posts/zh/`:

```markdown
---
title: Post Title
description: One-line summary
pubDate: 2026-12-08
tags:
  - engineering
---

Start writing here.
```

When a Chinese post and an English post share the same filename (or `translationKey`), the language toggle automatically links directly between the two versions.

---

More notes on software engineering, tools, and ideas coming soon.

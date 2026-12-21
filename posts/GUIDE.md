# Posts Publishing Guide

> Single source of truth for how personal blog **Posts** (`https://zheyu.me/posts/<slug>`) are reviewed, illustrated, published to the bilingual blog, and cross-posted to X Articles & WeChat Official Account drafts.

## 1. Pre-Publish Editorial Review & Cover

1. **Review source draft**: Check grammar, typos, punctuation, transitions, factual safety, and tone while preserving the author's personal voice. Apply confirmed edits back to the original source file first when requested.
2. **Cover / OG image**:
   - Generate one **16:9 minimalist editorial illustration** (using `image-generator`) matching the site palette: warm archival off-white paper (`#f5f3ee`), charcoal ink linework (`#1b1b1b`), muted sage green (`#8ba89c`), soft cobalt blue (`#3b6ea5`), small terracotta accent (`#d46a4c`), and **zero text**.
   - Save to `src/assets/posts/<slug>/cover.jpg`.
   - Embed at the top of both Chinese and English Markdown files (`![...](../../../assets/posts/<slug>/cover.jpg)`). `PostView.astro` automatically generates the 1200px JPEG `og:image` from `cover.jpg`.

## 2. Parallel Multi-Channel Publishing Workflow (Subagent Fan-Out + Coordinator Verification)

When publishing or updating a post, **spawn parallel subagents** to execute the independent channels concurrently, then **verify all outputs as the coordinator** before reporting done:

### Channel A — Bilingual Blog (`zh` + `en`) & Deploy
- Files:
  - `src/content/posts/zh/<slug>.md`
  - `src/content/posts/en/<slug>.md`
  - `src/assets/posts/<slug>/cover.jpg`
- Frontmatter:
  - `title`, `description`, `pubDate`, `tags` (omit `author` so it defaults to `SITE.author`; omit `# Title` in body so `<h1>` is not duplicated).
  - Share the exact same `<slug>` filename across `zh/` and `en/` so language switching pairs automatically.
- Verify with `pnpm check && pnpm build`, confirm `og:image` points to the generated cover JPEG, then commit (`post: publish <slug>` / `post: update <slug>`) and push to `origin main`.

### Channel B — X Article Draft (Chinese, via `ego-browser`)
- Open `https://x.com/compose/articles` in a dedicated `ego-browser` TaskSpace (e.g. `x-article-<slug>`).
- Upload `src/assets/posts/<slug>/cover.jpg` as the Article cover.
- Fill the Chinese title and paste the formatted Chinese HTML body (preserving `<h2>` subheadings and links):
  - **Do not** append a blog backlink unless the user asks.
  - **Convert links to `@handle` X profile links** (`<a href="https://x.com/<handle>">@<handle></a>`) for every linked product/tool that has an official X account (verify each handle first; keep original web/GitHub links for tools without an official product X account).
- Save as **draft** (never click Publish automatically) and keep the tab open (`task.finish({ keep: ["p1"] })`) for the user to review and publish.

### Channel C — WeChat Official Account Draft (Chinese, via `ego-browser`)
- Run `pnpm wechat:post <slug>` (implemented in [scripts/wechat-post.mjs](../scripts/wechat-post.mjs) + [scripts/lib/wechat-markdown.mjs](../scripts/lib/wechat-markdown.mjs)).
- Uses a separate `ego-browser` TaskSpace (`wechat post publisher`) so it can run in parallel with X Article sync without contention.
- Uploads inline images to WeChat CDN (`mmbiz.qpic.cn`), converts inline links to bottom `参考链接` footnotes, sets title, author (`Zheyu`), digest, cover image (from `cover.jpg`), and original link (`https://zheyu.me/posts/<slug>`), and saves to the WeChat draft box (without adding to the `Daily` collection).
- If `mp.weixin.qq.com` requires login (`LOGIN_REQUIRED`), hand off the browser to the user to scan the QR code and re-run.

## 3. Coordinator Acceptance Checklist

Before reporting completion to the user, the coordinator verifies:
1. `pnpm check && pnpm build` exits 0 with 0 errors and valid custom `og:image` on both `/posts/<slug>` and `/en/posts/<slug>`, and changes are committed & pushed to `origin main`.
2. X Article draft shows `已保存`, cover image is loaded, all verified `@handle` links are intact, and no stray text remains.
3. WeChat Official Account draft reports `DRAFT_SAVED` with cover image and inline images uploaded (or clearly reports `LOGIN_REQUIRED` with the QR login window handed off).

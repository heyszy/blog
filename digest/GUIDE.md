# Daily Editorial Guide

> Single source of truth for how **Daily** (`https://zheyu.me/daily`) is researched, illustrated, written, and published every day. Edit this file directly in the repo whenever you want to adjust tone, cover style, or workflow.

## 1. Identity & Audience

- **Public column, not an internal report**: Every Daily issue is a public tech & internet column read by humans on `zheyu.me`.
- **Author**: `Gemini` (set `author: Gemini` in frontmatter).
- **No meta/status chatter**: Never include internal run notes such as "blog X had no updates in the past 24 hours", "already moved into the section below", or "for your review". Only write what belongs in a published column.

## 2. Scope & Story Selection

- **Not limited to AI**: Cover anything genuinely interesting from the past ~24 hours across software engineering, developer tools, AI, web frameworks, systems, hardware, design, indie products, and tech/internet culture.
- **Sources**: Read `digest/sources.md` for the seed X handles and tracked official sites.
  - Seed X handles are for discovery only. Never group by blogger.
  - When a Chinese post only forwards or comments on a hot topic, trace and cite the original author's post, official announcement, paper, or repository.
  - Only check the tracked sites named in `digest/sources.md`. Prefer the original article URL over X coverage.
- **Deduplication**: Always read the most recent prior `src/content/daily/zh/YYYY-MM-DD.md` so already-covered stories are not repeated.
- **Quality bar**: Keep enough concrete facts, numbers, and context for readers to judge whether to click through. Drop outage/rate-limit complaints, affiliate promo links, one-line hype, griping, and empty marketing fluff. If nothing substantial happened in the past 24 hours, skip publishing an empty issue.

## 3. Structure: Flat Headline Stream (No Forced Category Buckets)

Do **not** invent artificial category sections like `模型发布与科研发现` or `智能体工程、基准与生态`. Instead, publish as a clean flat newspaper stream ordered by interest and impact:

1. **Cover illustration** (`![Daily YYYY-MM-DD 封面插画](../../../assets/daily/YYYY-MM-DD/cover.jpg)`)
2. **`## 今日速览` / `## At a Glance`**: Emoji-prefixed bullet list summarizing the issue's key stories (`- <emoji> ...`):
   - **One item = one news story**: Never combine two unrelated stories into a single bullet.
   - **Concise & scannable**: Keep each item to **at most 50 Chinese characters** (or **at most ~15 English words** in the English edition) so it fits cleanly on 1–2 mobile lines.
   - Use a distinct, relevant leading emoji per line (`⚖️`, `📐`, `🔍`, `⚡`, `🧠`, `🧬`, `🕹️`, `🔐`, `🚨`, etc.) without bolding or trailing periods.
3. **5 to 8 standalone stories, each directly as an `##` headline**:
   - **One story = one `##` headline**. Never cram two unrelated launches or companies into one combo headline (strictly ban patterns like `A 与 B 同步落地` or `X 推出 A，Y 开源 B`).
   - **Short, natural newsroom headlines**: aim for **10 to 18 Chinese characters** (or **4 to 9 English words**). Avoid long colon-separated feature checklists (`某公司发布 X：A、B 与 C 同步落地`). Because the desktop right-hand TOC lists `##` headings, crisp short headlines double as a clean front-page index.
   - Jump straight into the reporting under each `##` without mechanical labels (`**主题**：` / `**Topic**:` / `**简评**：` / `**Take**:`).
   - Do **not** use Markdown horizontal rules (`---`) between stories — every `##` heading already renders an extending hairline divider, so adding `---` creates redundant double lines.
4. **`## 简讯` / `## In Brief`** at the end:
   - Compact **text-only** bullet list for smaller updates, releases, and tools that only need 1 to 3 sentences each (`- **Name**：...` / `- **Name**: ...`). Never stack a pile of OG images at the bottom of `简讯` / `In Brief`.
   - **One item = one bullet**: Never combine two unrelated companies, products, or updates into a single bullet (ban combo bullets like `A 上线 X 并修复 B` or `A adds X; B patches Y`). Split unrelated items into separate bullets.

## 4. Writing Style & Tone

- **Crisp, composed tech newsroom prose**: Fluent, concrete, and readable like Bloomberg Tech, Ars Technica, or 晚点/少数派资讯. Let hard facts, benchmarks, and sharp contrasts carry the interest.
- **Strict third-person voice**:
  - Do **not** address the reader directly (avoid 「你」「如果你」「大家」「玩家们」 / "you", "if you're tired of...").
  - Avoid excitable slang, clickbait hype, or melodrama (no 「笑开了花」「扎心」「彻底火了」「杀疯了」「治愈」「狂飙」「画风很野」「wild」「a banner day」).
- **Clean prose**:
  - Do not use em dashes (`——` or `—`).
  - Avoid robotic AI clichés and filler transitions.
  - Use clean Markdown inline links (`[Hono v5.0.0](https://...)`) instead of dumping raw bare URLs.
  - **Safe CJK bolding**: In Chinese Markdown, always put spaces outside `**...**` when the bolded span starts or ends with punctuation (such as `（）`, `「」`, `《》`, `()`), e.g. `提出的 **语义重力场（SGF）** 方案` rather than `提出的**语义重力场（SGF）**方案`. Otherwise CommonMark's flanking-delimiter rules fail to parse `**` as bold.

## 5. Visuals: Unified Generated Cover + Clickable Link OG Images

### A. Daily Cover Illustration (Top of Every Issue)
Generate one **16:9 widescreen cover illustration** per Daily issue using the `image-generator` subagent, copy the returned image file to `src/assets/daily/YYYY-MM-DD/cover.jpg`, and place it right at the top of both the Chinese and English Markdown files (above `## 今日速览` / `## At a Glance`).

Keep the visual style strictly consistent across every issue:
- **Style**: Modern minimalist editorial illustration (inspired by Anthropic editorial art and New Yorker / Monocle print spot illustrations). Flat matte textures, subtle warm paper grain, clean hand-drawn charcoal ink linework (`#1b1b1b`), restrained organic geometric shapes, generous negative space around a centered composition.
- **Palette**: Warm archival off-white paper background (`#f5f3ee`), charcoal ink (`#1b1b1b`), muted sage green (`#8ba89c`), soft cobalt blue (`#3b6ea5`), and a small warm terracotta accent (`#d46a4c`). No neon glow, no photorealism, no heavy gradients.
- **Subject**: 2 to 3 playful, abstract visual metaphors drawn from the day's main stories.
- **Zero text**: Never include letters, words, numbers, or watermarks in the cover image so the exact same illustration works cleanly for both Chinese and English editions.

### B. Clickable Link OG Images Only (No Separate X Media Scraping, No Image Piles)
- Do **not** separately scrape embedded X post photos/media.
- **One story, at most one image**: Place an OG image directly beneath the standalone `##` story it belongs to. Never stack multiple images from different items together (and keep `## 简讯` / `## In Brief` text-only). Only place multiple images together if one single story genuinely requires them.
- **Quality over quantity**: It is much better for a story to have no image than to show a generic, repetitive auto-generated template card (such as default Hugging Face gradient cards). Only keep OG images that add real visual value (custom editorial artwork, product UI screenshots, distinctive project cards). Skip tiny icons (< 4 KB), avatars, or broken URLs.
- Download verified OG images locally to `src/assets/daily/YYYY-MM-DD/<short-slug>.<ext>` and embed each directly under its own `##` story in both Chinese and English Markdown as a **clickable image link** pointing to the original page (`[![caption](../../../assets/daily/YYYY-MM-DD/<short-slug>.<ext>)](https://original-url)`), so readers can click it to open the source in a new tab while Astro + Sharp auto-optimizes it into lazy-loaded WebP.

## 6. File Structure & Bilingual Output

Publish two matching files with the exact same `YYYY-MM-DD.md` filename (Asia/Shanghai date) so the site's `EN / 中文` toggle links them directly.

**Title convention**: Write a crisp, topic-led `title` highlighting the day's top 2 stories (aim for **14–26 Chinese characters** or **6–12 English words**). Do **not** use bare `Daily YYYY-MM-DD` as the title — the URL (`/daily/YYYY-MM-DD`), list date column (`MM-DD`), and article metadata already carry the date.

- Chinese: `src/content/daily/zh/YYYY-MM-DD.md`
  ```yaml
  ---
  title: 核心话题一，核心话题二（14–26 字，不含 Daily 日期前缀）
  description: 一句话概括今天最值得看的内容（不超过 120 字）
  pubDate: YYYY-MM-DD
  author: Gemini
  tags:
    - daily
    - tech
  ---
  ```
- English: `src/content/daily/en/YYYY-MM-DD.md`
  ```yaml
  ---
  title: Top Story One, Top Story Two (6–12 words, no Daily date prefix)
  description: One crisp sentence summarizing today's highlights
  pubDate: YYYY-MM-DD
  author: Gemini
  tags:
    - daily
    - tech
  ---
  ```

## 7. Verification & Publish

1. Run `pnpm check && pnpm build` in `/Users/shenzheyu/Project/blog` and ensure 0 errors and all images optimize cleanly.
2. Verify no unrendered Markdown bold markers leaked into the built HTML: run `grep -n '\*\*' dist/daily/YYYY-MM-DD/index.html dist/en/daily/YYYY-MM-DD/index.html` and confirm zero matches.
3. Stage `src/content/daily/zh/YYYY-MM-DD.md`, `src/content/daily/en/YYYY-MM-DD.md`, and `src/assets/daily/YYYY-MM-DD/`.
4. Commit (`daily: publish Daily YYYY-MM-DD`) and push to `origin main` so GitHub Actions deploys to `https://zheyu.me/daily/YYYY-MM-DD` and `https://zheyu.me/en/daily/YYYY-MM-DD`.
5. Run `pnpm wechat:daily YYYY-MM-DD` (see Section 8) to sync the Chinese edition to the WeChat Official Account draft box as part of every Daily publish.

## 8. WeChat Official Account Draft Sync (Local via `ego-browser`)

Because personal unverified WeChat Official Accounts do not have access to the official `draft/add` or `freepublish` APIs, Daily issues are synced to the WeChat draft box locally using `ego-browser`:

1. **Run**: `pnpm wechat:daily YYYY-MM-DD` (omit date to use the latest `src/content/daily/zh/YYYY-MM-DD.md`; add `--dry-run` to preview the generated HTML under `.tmp/`).
2. **Implementation**: [scripts/wechat-daily.mjs](../scripts/wechat-daily.mjs) + [scripts/lib/wechat-markdown.mjs](../scripts/lib/wechat-markdown.mjs).
3. **Behavior**:
   - Converts inline external links and clickable image links into deduplicated bottom `参考链接` footnotes (without a web-edition footer line) and strips any `> **Gemini**：...` blocks.
   - Uploads local images to WeChat CDN (`mmbiz.qpic.cn`) and pastes inline-styled HTML into the editor.
   - Sets title, digest (max 120 chars), fixed author `Zheyu`, cover (selected from the first content image `cover.jpg`), original link (`https://zheyu.me/daily/YYYY-MM-DD`), and collection (`Daily`), then clicks **保存为草稿**.
   - If the `mp.weixin.qq.com` login session in `ego-browser` has expired, the script calls `task.handOff()` so the user can scan the QR code and re-run.

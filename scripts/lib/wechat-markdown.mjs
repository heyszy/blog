import fs from "node:fs";
import path from "node:path";

/**
 * Parse simple YAML frontmatter from a Daily markdown file.
 */
function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) {
    return { data: {}, body: raw };
  }
  const [, yamlBlock, body] = match;
  const data = {};
  let currentKey = null;

  for (const line of yamlBlock.split(/\r?\n/)) {
    const listMatch = line.match(/^\s*-\s+(.*)$/);
    if (listMatch && currentKey) {
      if (!Array.isArray(data[currentKey])) data[currentKey] = [];
      data[currentKey].push(listMatch[1].trim());
      continue;
    }
    const kvMatch = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (kvMatch) {
      currentKey = kvMatch[1];
      const val = kvMatch[2].trim();
      data[currentKey] = val === "" ? [] : val.replace(/^['"]|['"]$/g, "");
    }
  }
  return { data, body };
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Convert Daily zh markdown into WeChat-compatible inline-styled HTML,
 * extracting cover image, inline images, and deduplicated reference footnotes.
 */
export function convertDailyToWechat(mdPath, { siteBaseUrl = "https://zheyu.me" } = {}) {
  const absMdPath = path.resolve(mdPath);
  const mdDir = path.dirname(absMdPath);
  const raw = fs.readFileSync(absMdPath, "utf8");
  const { data, body } = parseFrontmatter(raw);

  const dateMatch = path.basename(absMdPath).match(/^(\d{4}-\d{2}-\d{2})\.md$/);
  const date = data.pubDate || (dateMatch ? dateMatch[1] : "");
  const sourceUrl = date ? `${siteBaseUrl}/daily/${date}` : siteBaseUrl;

  const references = [];
  const refMap = new Map();
  function addReference(label, url) {
    if (refMap.has(url)) return refMap.get(url);
    const idx = references.length + 1;
    refMap.set(url, idx);
    references.push({ idx, label: label.trim() || url, url });
    return idx;
  }

  const inlineImages = [];
  let coverPath = null;

  function registerImage(relPath, alt) {
    const resolved = path.resolve(mdDir, relPath);
    if (!coverPath && path.basename(resolved).startsWith("cover.")) {
      coverPath = resolved;
    }
    const placeholder = `{{WECHAT_IMG_${inlineImages.length}}}`;
    inlineImages.push({ placeholder, path: resolved, alt });
    return placeholder;
  }

  function renderInline(text) {
    // 1. Protect inline code first
    const codeTokens = [];
    const rawCodeTexts = [];
    let processed = text.replace(/`([^`]+)`/g, (_, code) => {
      const token = `@@CODE_${codeTokens.length}@@`;
      rawCodeTexts.push(code);
      codeTokens.push(
        `<code style="background:#f3f2ee;padding:1px 5px;border-radius:3px;font-family:Menlo,Monaco,Consolas,monospace;font-size:0.88em;color:#2c2c2c;">${escapeHtml(code)}</code>`
      );
      return token;
    });

    // 2. Protect [label](url) links as tokens so **bold** can wrap links cleanly
    const linkTokens = [];
    processed = processed.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, label, url) => {
      const cleanRefLabel = label.replace(/@@CODE_(\d+)@@/g, (__, i) => rawCodeTexts[Number(i)]);
      const idx = addReference(cleanRefLabel, url);
      const token = `@@LINK_${linkTokens.length}@@`;
      linkTokens.push(
        `<span style="color:#3b6ea5;">${escapeHtml(label)}</span><sup style="color:#888888;font-size:11px;margin-left:1px;">[${idx}]</sup>`
      );
      return token;
    });

    // 3. Escape remaining plain text (tokens contain only safe alphanumeric/underscore/@)
    processed = escapeHtml(processed);

    // 4. Apply bold and italic across the whole line (including wrapped tokens)
    processed = processed.replace(/\*\*([^*]+?)\*\*/g, '<strong style="font-weight:700;color:#111111;">$1</strong>');
    processed = processed.replace(/\*([^*]+?)\*/g, '<em style="font-style:italic;">$1</em>');

    // 5. Restore link and code tokens
    processed = processed.replace(/@@LINK_(\d+)@@/g, (_, i) => linkTokens[Number(i)]);
    processed = processed.replace(/@@CODE_(\d+)@@/g, (_, i) => codeTokens[Number(i)]);
    return processed;
  }

  const lines = body.split(/\r?\n/);
  const htmlBlocks = [];
  let listItems = [];
  let currentH2 = "";

  function flushList() {
    if (listItems.length === 0) return;
    const isAtAGlance = /^(今日速览|at a glance)$/i.test(currentH2);
    const ulStyle = isAtAGlance
      ? "margin:10px 0 18px;padding-left:0;list-style-type:none;"
      : "margin:10px 0 18px;padding-left:20px;list-style-type:disc;";
    htmlBlocks.push(
      `<ul style="${ulStyle}">\n${listItems.join("\n")}\n</ul>`
    );
    listItems = [];
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) {
      flushList();
      continue;
    }

    // Clickable image link: [![alt](imgPath)](url)
    const clickableImgMatch = line.match(/^\[!\[([^\]]*)\]\(([^)]+)\)\]\((https?:\/\/[^)\s]+)\)$/);
    if (clickableImgMatch) {
      flushList();
      const [, alt, imgRel, url] = clickableImgMatch;
      const idx = addReference(alt || "图片来源", url);
      const placeholder = registerImage(imgRel, alt);
      const caption = alt ? `${escapeHtml(alt)} [${idx}]` : "";
      htmlBlocks.push(
        `<figure style="margin:16px 0 18px;text-align:center;">` +
          `<img src="${placeholder}" alt="${escapeHtml(alt)}" style="display:block;max-width:100%;height:auto;border-radius:6px;margin:0 auto;" />` +
          (caption
            ? `<figcaption style="margin-top:6px;font-size:12.5px;color:#777777;line-height:1.5;">${caption}</figcaption>`
            : "") +
          `</figure>`
      );
      continue;
    }

    // Standalone image: ![alt](imgPath)
    const imgMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      flushList();
      const [, alt, imgRel] = imgMatch;
      const placeholder = registerImage(imgRel, alt);
      htmlBlocks.push(
        `<figure style="margin:0 0 18px;text-align:center;">` +
          `<img src="${placeholder}" alt="${escapeHtml(alt)}" style="display:block;max-width:100%;height:auto;border-radius:6px;margin:0 auto;" />` +
          `</figure>`
      );
      continue;
    }

    // H2 heading
    const h2Match = line.match(/^##\s+(.+)$/);
    if (h2Match) {
      flushList();
      currentH2 = h2Match[1].trim();
      htmlBlocks.push(
        `<h2 style="margin:28px 0 12px;padding-left:10px;border-left:3px solid #1b1b1b;font-size:17.5px;font-weight:700;color:#1b1b1b;line-height:1.4;">${renderInline(h2Match[1])}</h2>`
      );
      continue;
    }

    // H3 heading
    const h3Match = line.match(/^###\s+(.+)$/);
    if (h3Match) {
      flushList();
      htmlBlocks.push(
        `<h3 style="margin:20px 0 8px;font-size:15.5px;font-weight:700;color:#1b1b1b;line-height:1.4;">${renderInline(h3Match[1])}</h3>`
      );
      continue;
    }

    // Blockquote (skip Gemini commentary blocks)
    if (line.startsWith(">")) {
      flushList();
      const quoteLines = [line.replace(/^>\s?/, "")];
      while (i + 1 < lines.length && lines[i + 1].trim().startsWith(">")) {
        i++;
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
      }
      const quoteText = quoteLines.join(" ").trim();
      if (/^\*\*Gemini\*\*[：:]/.test(quoteText)) {
        continue;
      }
      htmlBlocks.push(
        `<blockquote style="margin:14px 0 18px;padding:12px 14px;background:#f5f3ee;border-left:3px solid #8ba89c;border-radius:4px;font-size:14.5px;line-height:1.7;color:#2c2c2c;">${renderInline(quoteText)}</blockquote>`
      );
      continue;
    }

    // Bullet list
    const liMatch = line.match(/^[-*]\s+(.+)$/);
    if (liMatch) {
      listItems.push(
        `<li style="margin-bottom:8px;font-size:15px;line-height:1.75;color:#2b2b2b;"><p style="margin:0;font-size:15px;line-height:1.75;color:#2b2b2b;">${renderInline(liMatch[1])}</p></li>`
      );
      continue;
    }

    // Normal paragraph
    flushList();
    htmlBlocks.push(
      `<p style="margin:0 0 14px;font-size:15.5px;line-height:1.8;color:#222222;text-align:left;">${renderInline(line)}</p>`
    );
  }
  flushList();

  // Append references section
  if (references.length > 0) {
    htmlBlocks.push(
      `<h2 style="margin:30px 0 10px;padding-left:10px;border-left:3px solid #8ba89c;font-size:16px;font-weight:700;color:#1b1b1b;line-height:1.4;">参考链接</h2>`
    );
    const refItems = references
      .map(
        (r, idx) =>
          `<p style="margin:0${idx === references.length - 1 ? "" : " 0 6px"};font-size:12.5px;line-height:1.6;color:#666666;word-break:break-all;">[${r.idx}] ${escapeHtml(r.label)}：${escapeHtml(r.url)}</p>`
      )
      .join("\n");
    htmlBlocks.push(`<section style="margin:0;">\n${refItems}\n</section>`);
  }

  const html = `<section style="font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif;padding:4px 2px;">\n${htmlBlocks.join("\n")}\n</section>`;

  const rawDigest = (data.description || "").trim();
  const digest = rawDigest.length > 120 ? `${rawDigest.slice(0, 119)}…` : rawDigest;

  return {
    title: data.title || `Daily ${date}`,
    digest,
    author: "Zheyu",
    date,
    sourceUrl,
    coverPath,
    inlineImages,
    references,
    html,
  };
}

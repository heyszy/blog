import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { convertDailyToWechat } from "./lib/wechat-markdown.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const postsZhDir = path.join(repoRoot, "src/content/posts/zh");

function resolveTargetMarkdown(slugArg) {
  if (slugArg) {
    const cleanSlug = slugArg.replace(/\.md$/i, "");
    const candidate = path.join(postsZhDir, `${cleanSlug}.md`);
    if (!fs.existsSync(candidate)) {
      throw new Error(`Post markdown not found: ${candidate}`);
    }
    return { slug: cleanSlug, mdPath: candidate };
  }
  const files = fs
    .readdirSync(postsZhDir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => ({
      name: f,
      mtime: fs.statSync(path.join(postsZhDir, f)).mtimeMs,
    }))
    .sort((a, b) => b.mtime - a.mtime);
  if (files.length === 0) {
    throw new Error(`No post markdown files found in ${postsZhDir}`);
  }
  const latest = files[0].name;
  return {
    slug: latest.replace(/\.md$/i, ""),
    mdPath: path.join(postsZhDir, latest),
  };
}

function parseArgs(argv) {
  const args = { dryRun: false, slug: null };
  for (const arg of argv) {
    if (arg === "--dry-run") args.dryRun = true;
    else if (!arg.startsWith("-")) args.slug = arg;
  }
  return args;
}

function buildEgoScript(payload) {
  const serialized = JSON.stringify(payload);
  return `
const payload = ${serialized};
const spaceName = "wechat post publisher";
const spaces = await listTaskSpaces();
const existing = spaces.find((s) => s.name === spaceName);
const task = !existing
  ? await createTaskSpace(spaceName)
  : existing.ownership === "user"
    ? await claimTaskSpace(spaceName)
    : existing.ownership === "agentDelegatedToUser"
      ? await takeOverTaskSpace(spaceName)
      : await useTaskSpace(spaceName);
const page = task.page("p1");
await page.goto("https://mp.weixin.qq.com/");
await page.waitForFunction(() => document.readyState === "complete", undefined, { timeout: 15000 }).catch(() => {});
await new Promise((r) => setTimeout(r, 1500));

const currentUrl = await page.url();
const tokenMatch = currentUrl.match(/[?&]token=([^&]+)/);
if (!tokenMatch) {
  await task.handOff();
  console.error(JSON.stringify({
    status: "LOGIN_REQUIRED",
    message: "Please scan the QR code in ego-browser to log in to mp.weixin.qq.com, then re-run.",
  }));
  process.exit(2);
}

const token = tokenMatch[1];
const editUrl = \`https://mp.weixin.qq.com/cgi-bin/appmsg?t=media/appmsg_edit_v2&action=edit&isNew=1&type=77&createType=0&token=\${token}&lang=zh_CN\`;
await page.goto(editUrl);
await page.waitForSelector('.ProseMirror', { timeout: 15000 });
await new Promise((r) => setTimeout(r, 1500));

// Dismiss onboarding modal if present
try {
  await page.click('loc=role:button[name="我知道了"]', { label: "dismiss onboarding modal", timeout: 2000 });
} catch {}

// 1. Upload inline images via WeChat editor's file input to obtain mmbiz.qpic.cn URLs
const uploadedUrlMap = {};
const editorSelector = '.ProseMirror >> nth=-1';
await page.click(editorSelector, { label: "focus article body editor" });

for (const img of payload.inlineImages) {
  const beforeCount = await page.evaluate(() => {
    const editors = document.querySelectorAll('.ProseMirror');
    const body = editors[editors.length - 1];
    return body ? body.querySelectorAll('img[src*="mmbiz.qpic.cn"]').length : 0;
  });

  await page.setInputFiles('input[type="file"][name="file"]', [img.path]);

  await page.waitForFunction(
    (expectedMin) => {
      const editors = document.querySelectorAll('.ProseMirror');
      const body = editors[editors.length - 1];
      if (!body) return false;
      const imgs = [...body.querySelectorAll('img[src*="mmbiz.qpic.cn"]')];
      return imgs.length > expectedMin;
    },
    beforeCount,
    { timeout: 30000 }
  );

  const newSrc = await page.evaluate(() => {
    const editors = document.querySelectorAll('.ProseMirror');
    const body = editors[editors.length - 1];
    const imgs = [...body.querySelectorAll('img[src*="mmbiz.qpic.cn"]')];
    return imgs[imgs.length - 1]?.getAttribute("src") || "";
  });

  if (!newSrc) {
    throw new Error(\`Failed to capture uploaded mmbiz URL for \${img.path}\`);
  }
  uploadedUrlMap[img.placeholder] = newSrc;
}

// Clear temporary uploaded images from editor before pasting formatted HTML
await page.click(editorSelector, { label: "focus editor to clear temp images" });
await page.keyboard.press("ControlOrMeta+a");
await page.keyboard.press("Backspace");
await new Promise((r) => setTimeout(r, 300));

// Replace placeholders in HTML with real mmbiz.qpic.cn URLs
let finalHtml = payload.html;
for (const [placeholder, cdnUrl] of Object.entries(uploadedUrlMap)) {
  finalHtml = finalHtml.split(placeholder).join(cdnUrl);
}

// 2. Paste formatted rich HTML into ProseMirror body
await page.click(editorSelector, { label: "focus editor for paste" });
await page.keyboard.paste({ html: finalHtml, text: payload.title });
await new Promise((r) => setTimeout(r, 1500));

// Remove trailing empty block if ProseMirror left one after pasting <section>
await page.evaluate(() => {
  const editors = document.querySelectorAll('.ProseMirror');
  const body = editors[editors.length - 1];
  const last = body?.lastElementChild;
  if (last && last.textContent.trim() === "" && !last.querySelector("img")) {
    last.remove();
  }
});

// 3. Fill Title, Author, Digest (WeChat rejects emoji/special symbols in titles)
const wechatTitle = payload.title.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "").replace(/\s{2,}/g, " ").trim();
await page.click('.title-editor__input .ProseMirror', { label: "focus title editor" });
await page.keyboard.insertText(wechatTitle);
await page.fill('input[name="author"]', payload.author);
await page.fill('textarea[name="digest"]', payload.digest);

// 4. Select Cover from the first inline image (cover.jpg) if available
if (payload.inlineImages.length > 0) {
  await page.evaluate(() => {
    const btn = document.querySelector(".js_selectCoverFromContent");
    if (btn) btn.click();
  });
  await new Promise((r) => setTimeout(r, 1000));
  await page.click(".appmsg_content_img_item >> nth=0", { label: "select first image as cover" });
  await new Promise((r) => setTimeout(r, 400));
  await page.click('loc=role:button[name="下一步"]', { label: "proceed to cover crop" });
  await new Promise((r) => setTimeout(r, 1500));
  await page.click('loc=role:button[name="确认"]', { label: "confirm cover crop" });
  await page.waitForFunction(
    () => {
      const preview = document.querySelector(".js_cover_preview_new");
      return Boolean(preview && getComputedStyle(preview).backgroundImage.includes("mmbiz.qpic.cn"));
    },
    undefined,
    { timeout: 15000 }
  );
  await new Promise((r) => setTimeout(r, 800));
}

// 5. Set Original Link (原文链接)
try {
  await page.evaluate(() => {
    const el = document.querySelector(".js_article_url_allow_click");
    if (el) el.scrollIntoView({ block: "center" });
  });
  await new Promise((r) => setTimeout(r, 300));
  await page.click(".js_article_url_allow_click", { label: "open original link popover" });
  await page.waitForSelector('input[name="source_url"]', { state: "visible", timeout: 3000 });
  await page.fill('input[name="source_url"]', payload.sourceUrl);
  await page.click('loc=role:link[name="确定"]', { label: "confirm original link" });
  await new Promise((r) => setTimeout(r, 500));
} catch (err) {
  console.warn("Original link setup skipped:", err?.message || err);
}

// 6. Save as Draft and VERIFY save succeeded (URL gains appmsgid or "已保存" toast appears)
await page.click('loc=role:button[name="保存为草稿"]', { label: "save article as draft" });
const saveVerified = await page.waitForFunction(
  () =>
    location.href.includes("appmsgid=") ||
    document.body.innerText.includes("已保存") ||
    document.body.innerText.includes("保存成功"),
  undefined,
  { timeout: 10000 }
).then(() => true).catch(() => false);

const saveDiag = await page.evaluate(() => {
  const tips = [...document.querySelectorAll('.weui-desktop-tips, .weui-desktop-dialog, .js_error_msg, [class*="toast"], [class*="err"], [role="alert"]')]
    .map((el) => el.innerText?.trim())
    .filter(Boolean)
    .slice(0, 10);
  const titleVal = document.querySelector('.title-editor__input .ProseMirror')?.innerText?.trim() || "";
  const bodyLen = (() => {
    const editors = document.querySelectorAll('.ProseMirror');
    const body = editors[editors.length - 1];
    return body ? body.innerText.trim().length : 0;
  })();
  const hasCover = (() => {
    const preview = document.querySelector(".js_cover_preview_new");
    return Boolean(preview && getComputedStyle(preview).backgroundImage.includes("mmbiz.qpic.cn"));
  })();
  return { url: location.href, tips, titleVal, bodyLen, hasCover };
});

if (!saveVerified) {
  const shotPath = await page.screenshot();
  console.error(JSON.stringify({ status: "SAVE_FAILED", saveDiag, screenshot: shotPath }, null, 2));
  await task.finish({ keep: ["p1"] });
  process.exit(1);
}

console.log(JSON.stringify({
  status: "DRAFT_SAVED",
  slug: payload.slug,
  title: payload.title,
  sourceUrl: payload.sourceUrl,
  uploadedImages: Object.keys(uploadedUrlMap).length,
  coverPath: payload.coverPath,
  saveDiag,
  url: await page.url(),
}));

await task.finish({ keep: [] });
`;
}

const args = parseArgs(process.argv.slice(2));
const { slug, mdPath } = resolveTargetMarkdown(args.slug);
const result = convertDailyToWechat(mdPath);
const sourceUrl = `https://zheyu.me/posts/${slug}`;

if (args.dryRun) {
  const tmpDir = path.join(repoRoot, ".tmp");
  fs.mkdirSync(tmpDir, { recursive: true });
  const outHtml = path.join(tmpDir, `wechat-post-${slug}.html`);
  fs.writeFileSync(outHtml, result.html, "utf8");
  console.log(
    JSON.stringify(
      {
        mode: "dry-run",
        slug,
        mdPath,
        outHtml,
        title: result.title,
        author: result.author,
        digest: result.digest,
        sourceUrl,
        coverPath: result.coverPath,
        inlineImagesCount: result.inlineImages.length,
        referencesCount: result.references.length,
      },
      null,
      2
    )
  );
  process.exit(0);
}

const egoScript = buildEgoScript({
  slug,
  title: result.title,
  author: result.author,
  digest: result.digest,
  sourceUrl,
  coverPath: result.coverPath,
  inlineImages: result.inlineImages,
  html: result.html,
});

const proc = spawnSync("ego-browser", ["nodejs"], {
  input: egoScript,
  encoding: "utf8",
  stdio: ["pipe", "inherit", "inherit"],
});

process.exit(proc.status ?? 1);

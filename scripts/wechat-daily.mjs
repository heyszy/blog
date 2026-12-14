import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { convertDailyToWechat } from "./lib/wechat-markdown.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const dailyZhDir = path.join(repoRoot, "src/content/daily/zh");

function resolveTargetMarkdown(argDate) {
  if (argDate) {
    const candidate = path.join(dailyZhDir, `${argDate}.md`);
    if (!fs.existsSync(candidate)) {
      throw new Error(`Daily markdown not found: ${candidate}`);
    }
    return candidate;
  }
  const files = fs
    .readdirSync(dailyZhDir)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.md$/.test(f))
    .sort();
  if (files.length === 0) {
    throw new Error(`No daily markdown files found in ${dailyZhDir}`);
  }
  return path.join(dailyZhDir, files[files.length - 1]);
}

function parseArgs(argv) {
  const args = { dryRun: false, publish: false, date: null };
  for (const arg of argv) {
    if (arg === "--dry-run") args.dryRun = true;
    else if (arg === "--publish") args.publish = true;
    else if (/^\d{4}-\d{2}-\d{2}$/.test(arg)) args.date = arg;
  }
  return args;
}

function buildEgoScript(payload) {
  const serialized = JSON.stringify(payload);
  return `
const payload = ${serialized};
const task = await taskSpace("wechat daily publisher");
const page = task.page("p1");
await page.goto("https://mp.weixin.qq.com/");
await page.waitForLoadState("load");
await page.waitForTimeout(1500);

const currentUrl = await page.url();
const tokenMatch = currentUrl.match(/[?&]token=([^&]+)/);
if (!tokenMatch) {
  await task.handOff();
  console.error(JSON.stringify({
    status: "LOGIN_REQUIRED",
    taskSpaceId: task.spaceId,
    message: "Please scan the QR code in ego-browser to log in to mp.weixin.qq.com, then re-run.",
  }));
  process.exit(2);
}

const token = tokenMatch[1];
const editUrl = \`https://mp.weixin.qq.com/cgi-bin/appmsg?t=media/appmsg_edit_v2&action=edit&isNew=1&type=77&createType=0&token=\${token}&lang=zh_CN\`;
await page.goto(editUrl);
await page.waitForLoadState("load");
await page.waitForTimeout(2000);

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
await page.keyboard.press("Meta+a");
await page.keyboard.press("Backspace");
await page.waitForTimeout(300);

// Replace placeholders in HTML with real mmbiz.qpic.cn URLs
let finalHtml = payload.html;
for (const [placeholder, cdnUrl] of Object.entries(uploadedUrlMap)) {
  finalHtml = finalHtml.split(placeholder).join(cdnUrl);
}

// 2. Paste formatted rich HTML into ProseMirror body
await page.click(editorSelector, { label: "focus editor for paste" });
await page.keyboard.paste({ html: finalHtml, text: payload.title });
await page.waitForTimeout(1500);

// Remove trailing empty block if ProseMirror left one after pasting <section>
const hasTrailingEmpty = await page.evaluate(() => {
  const editors = document.querySelectorAll('.ProseMirror');
  const body = editors[editors.length - 1];
  const last = body?.lastElementChild;
  if (!last || last.textContent.trim() !== "" || last.querySelector("img")) return false;
  last.scrollIntoView({ block: "end" });
  return true;
});
if (hasTrailingEmpty) {
  await page.evaluate(() => {
    const editors = document.querySelectorAll('.ProseMirror');
    const body = editors[editors.length - 1];
    const last = body?.lastElementChild;
    if (last && last.textContent.trim() === "" && !last.querySelector("img")) {
      last.remove();
    }
  });
  await page.waitForTimeout(300);
}

// 3. Fill Title, Author, Digest
await page.click('.title-editor__input .ProseMirror', { label: "focus title editor" });
await page.keyboard.insertText(payload.title);
await page.fill('input[name="author"]', payload.author);
await page.fill('textarea[name="digest"]', payload.digest);

// 4. Select Cover from the first inline image (cover.jpg)
await page.evaluate(() => {
  const btn = document.querySelector(".js_selectCoverFromContent");
  if (btn) btn.click();
});
await page.waitForTimeout(1000);
await page.click(".appmsg_content_img_item >> nth=0", { label: "select first image as cover" });
await page.waitForTimeout(400);
await page.click('loc=role:button[name="下一步"]', { label: "proceed to cover crop" });
await page.waitForTimeout(1500);
await page.click('loc=role:button[name="确认"]', { label: "confirm cover crop" });
await page.waitForFunction(
  () => {
    const preview = document.querySelector(".js_cover_preview_new");
    return Boolean(preview && getComputedStyle(preview).backgroundImage.includes("mmbiz.qpic.cn"));
  },
  undefined,
  { timeout: 15000 }
);
// Wait for cover crop modal transition to finish before interacting with lower settings
await page.waitForTimeout(800);

// 5. Set Original Link (原文链接)
try {
  await page.evaluate(() => {
    const el = document.querySelector(".js_article_url_allow_click");
    if (el) el.scrollIntoView({ block: "center" });
  });
  await page.waitForTimeout(300);
  await page.click(".js_article_url_allow_click", { label: "open original link popover" });
  await page.waitForSelector('input[name="source_url"]', { state: "visible", timeout: 3000 });
  await page.fill('input[name="source_url"]', payload.sourceUrl);
  await page.click('loc=role:link[name="确定"]', { label: "confirm original link" });
  await page.waitForTimeout(500);
} catch (err) {
  console.warn("Original link setup skipped:", err?.message || err);
}

// 6. Add to Collection "Daily"
try {
  await page.click(".js_article_tags_label", { label: "open collection modal" });
  await page.waitForSelector('input[placeholder="请选择合集"]', { state: "visible", timeout: 3000 });
  await page.click('input[placeholder="请选择合集"]', { label: "open collection dropdown" });
  await page.waitForTimeout(400);
  await page.click('li.select-opt-li:text-is("Daily")', { label: "select Daily collection" });
  await page.waitForTimeout(300);
  await page.click('loc=role:button[name="确认"]', { label: "confirm Daily collection" });
  await page.waitForTimeout(500);
} catch (err) {
  console.warn("Collection setup skipped:", err?.message || err);
}

// 7. Save as Draft
await page.click('loc=role:button[name="保存为草稿"]', { label: "save article as draft" });
await page.waitForTimeout(2500);

console.log(JSON.stringify({
  status: "DRAFT_SAVED",
  date: payload.date,
  title: payload.title,
  uploadedImages: Object.keys(uploadedUrlMap).length,
  coverPath: payload.coverPath,
  url: await page.url(),
}));

await task.finish({ keep: [] });
`;
}

const args = parseArgs(process.argv.slice(2));
const mdPath = resolveTargetMarkdown(args.date);
const result = convertDailyToWechat(mdPath);

if (args.dryRun) {
  const tmpDir = path.join(repoRoot, ".tmp");
  fs.mkdirSync(tmpDir, { recursive: true });
  const outHtml = path.join(tmpDir, `wechat-daily-${result.date}.html`);
  fs.writeFileSync(outHtml, result.html, "utf8");
  console.log(
    JSON.stringify(
      {
        mode: "dry-run",
        mdPath,
        outHtml,
        date: result.date,
        title: result.title,
        author: result.author,
        digest: result.digest,
        sourceUrl: result.sourceUrl,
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
  date: result.date,
  title: result.title,
  author: result.author,
  digest: result.digest,
  sourceUrl: result.sourceUrl,
  coverPath: result.coverPath,
  inlineImages: result.inlineImages,
  html: result.html,
  publish: args.publish,
});

const proc = spawnSync("ego-browser", ["nodejs"], {
  input: egoScript,
  encoding: "utf8",
  stdio: ["pipe", "inherit", "inherit"],
});

process.exit(proc.status ?? 1);

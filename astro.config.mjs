import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const SITE_URL = 'https://zheyu.me';

function collectContentLastmod() {
  const map = new Map();
  let latestZh = 0;
  let latestEn = 0;
  let latestPostsZh = 0;
  let latestPostsEn = 0;
  let latestDailyZh = 0;
  let latestDailyEn = 0;

  for (const kind of ['posts', 'daily']) {
    for (const locale of ['zh', 'en']) {
      const dir = path.join(process.cwd(), 'src/content', kind, locale);
      if (!fs.existsSync(dir)) continue;

      for (const file of fs.readdirSync(dir)) {
        if (!file.endsWith('.md')) continue;
        const raw = fs.readFileSync(path.join(dir, file), 'utf8');
        const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
        if (!fmMatch) continue;
        const fm = fmMatch[1];
        if (/^draft:\s*true\s*$/m.test(fm)) continue;

        const updatedMatch = fm.match(/^updatedDate:\s*([^\r\n]+)/m);
        const pubMatch = fm.match(/^pubDate:\s*([^\r\n]+)/m);
        const rawDate = (updatedMatch?.[1] ?? pubMatch?.[1])?.trim().replace(/^['"]|['"]$/g, '');
        if (!rawDate) continue;

        const date = new Date(rawDate);
        if (Number.isNaN(date.getTime())) continue;

        const slug = file.replace(/\.md$/, '');
        const route = locale === 'zh' ? `/${kind}/${slug}` : `/en/${kind}/${slug}`;
        const iso = date.toISOString();
        map.set(`${SITE_URL}${route}`, iso);

        const ts = date.getTime();
        if (locale === 'zh') {
          latestZh = Math.max(latestZh, ts);
          if (kind === 'posts') latestPostsZh = Math.max(latestPostsZh, ts);
          if (kind === 'daily') latestDailyZh = Math.max(latestDailyZh, ts);
        } else {
          latestEn = Math.max(latestEn, ts);
          if (kind === 'posts') latestPostsEn = Math.max(latestPostsEn, ts);
          if (kind === 'daily') latestDailyEn = Math.max(latestDailyEn, ts);
        }
      }
    }
  }

  if (latestZh) map.set(`${SITE_URL}/`, new Date(latestZh).toISOString());
  if (latestEn) map.set(`${SITE_URL}/en`, new Date(latestEn).toISOString());
  if (latestPostsZh) map.set(`${SITE_URL}/posts`, new Date(latestPostsZh).toISOString());
  if (latestPostsEn) map.set(`${SITE_URL}/en/posts`, new Date(latestPostsEn).toISOString());
  if (latestDailyZh) map.set(`${SITE_URL}/daily`, new Date(latestDailyZh).toISOString());
  if (latestDailyEn) map.set(`${SITE_URL}/en/daily`, new Date(latestDailyEn).toISOString());
  return map;
}

const lastmodMap = collectContentLastmod();

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'never',
  build: {
    format: 'directory',
  },
  i18n: {
    defaultLocale: 'zh',
    locales: ['zh', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      defaultColor: false,
      wrap: false,
    },
  },
  integrations: [
    sitemap({
      filter: (page) => !/\/tags\/.+/.test(page) && !/\/404\/?$/.test(page),
      i18n: {
        defaultLocale: 'zh',
        locales: {
          zh: 'zh-CN',
          en: 'en-US',
        },
      },
      serialize(item) {
        const normalized = item.url.endsWith('/') && item.url !== `${SITE_URL}/`
          ? item.url.slice(0, -1)
          : item.url;
        const lastmod = lastmodMap.get(normalized);
        if (lastmod) {
          item.lastmod = lastmod;
        }
        return item;
      },
    }),
  ],
});

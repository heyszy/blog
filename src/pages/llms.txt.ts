import type { APIRoute } from 'astro';
import { SITE } from '../i18n/config';
import { getDailyByLocale, getPostsByLocale } from '../lib/posts';

export const GET: APIRoute = async () => {
  const [zhPosts, enPosts, zhDaily, enDaily] = await Promise.all([
    getPostsByLocale('zh'),
    getPostsByLocale('en'),
    getDailyByLocale('zh'),
    getDailyByLocale('en'),
  ]);

  const formatEntry = (item: (typeof zhPosts)[number]) => {
    const date = item.entry.data.pubDate.toISOString().slice(0, 10);
    return `- [${item.entry.data.title}](${SITE.url}${item.url}) (${date}): ${item.entry.data.description}`;
  };

  const lines = [
    '# Zheyu (zheyu.me)',
    '',
    '> Bilingual (Chinese & English) personal blog and Daily tech observations by Zheyu.',
    '',
    '## Core Pages',
    `- [Home (中文)](${SITE.url}/)`,
    `- [Home (English)](${SITE.url}/en)`,
    `- [Posts Index (中文)](${SITE.url}/posts)`,
    `- [Posts Index (English)](${SITE.url}/en/posts)`,
    `- [Daily Index (中文)](${SITE.url}/daily)`,
    `- [Daily Index (English)](${SITE.url}/en/daily)`,
    `- [About (中文)](${SITE.url}/about)`,
    `- [About (English)](${SITE.url}/en/about)`,
    `- [RSS (中文)](${SITE.url}/rss.xml)`,
    `- [RSS (English)](${SITE.url}/en/rss.xml)`,
    `- [Sitemap](${SITE.url}/sitemap-index.xml)`,
    '',
    '## Posts (中文)',
    ...zhPosts.map(formatEntry),
    '',
    '## Posts (English)',
    ...enPosts.map(formatEntry),
    '',
    '## Recent Daily (中文)',
    ...zhDaily.slice(0, 30).map(formatEntry),
    '',
    '## Recent Daily (English)',
    ...enDaily.slice(0, 30).map(formatEntry),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};

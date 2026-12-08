import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE, UI } from '../i18n/config';
import { getAllContentByLocale } from '../lib/posts';

export async function GET(context: APIContext) {
  const items = await getAllContentByLocale('zh');
  const t = UI.zh;

  return rss({
    title: t.siteTitle,
    description: t.siteDescription,
    site: context.site ?? SITE.url,
    trailingSlash: false,
    customData: '<language>zh-CN</language>',
    items: items.map((item) => ({
      title: item.entry.data.title,
      description: item.entry.data.description,
      pubDate: item.entry.data.pubDate,
      link: item.url,
    })),
  });
}

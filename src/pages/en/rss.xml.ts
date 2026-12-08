import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE, UI } from '../../i18n/config';
import { getAllContentByLocale } from '../../lib/posts';

export async function GET(context: APIContext) {
  const items = await getAllContentByLocale('en');
  const t = UI.en;

  return rss({
    title: `${t.siteTitle} (EN)`,
    description: t.siteDescription,
    site: context.site ?? SITE.url,
    trailingSlash: false,
    customData: '<language>en-US</language>',
    items: items.map((item) => ({
      title: item.entry.data.title,
      description: item.entry.data.description,
      pubDate: item.entry.data.pubDate,
      link: item.url,
    })),
  });
}

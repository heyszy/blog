import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE, UI } from '../../i18n/config';
import { getPostsByLocale } from '../../lib/posts';

export async function GET(context: APIContext) {
  const posts = await getPostsByLocale('en');
  const t = UI.en;

  return rss({
    title: `${t.siteTitle} (EN)`,
    description: t.siteDescription,
    site: context.site ?? SITE.url,
    trailingSlash: false,
    customData: '<language>en-US</language>',
    items: posts.map((post) => ({
      title: post.entry.data.title,
      description: post.entry.data.description,
      pubDate: post.entry.data.pubDate,
      link: post.url,
    })),
  });
}

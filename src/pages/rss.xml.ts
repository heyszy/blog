import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE, UI } from '../i18n/config';
import { getPostsByLocale } from '../lib/posts';

export async function GET(context: APIContext) {
  const posts = await getPostsByLocale('zh');
  const t = UI.zh;

  return rss({
    title: t.siteTitle,
    description: t.siteDescription,
    site: context.site ?? SITE.url,
    trailingSlash: false,
    customData: '<language>zh-CN</language>',
    items: posts.map((post) => ({
      title: post.entry.data.title,
      description: post.entry.data.description,
      pubDate: post.entry.data.pubDate,
      link: post.url,
    })),
  });
}

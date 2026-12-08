import { getCollection, type CollectionEntry } from 'astro:content';
import { getOtherLocale, localePath, type Locale } from '../i18n/config';

export interface PostItem {
  entry: CollectionEntry<'posts'>;
  locale: Locale;
  slug: string;
  translationKey: string;
  readingMinutes: number;
  url: string;
}

export function estimateReadingMinutes(markdown: string | undefined): number {
  if (!markdown) return 1;
  const cleaned = markdown
    .replace(/```[\s\S]*?```/g, (block) => block.replace(/```[^\n]*\n?/g, ''))
    .replace(/`[^`]*`/g, ' word ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~|]/g, ' ');

  const cjkMatches = cleaned.match(/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/g) ?? [];
  const withoutCjk = cleaned.replace(/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/g, ' ');
  const latinWords = withoutCjk.trim() ? withoutCjk.trim().split(/\s+/).length : 0;

  const minutes = cjkMatches.length / 350 + latinWords / 220;
  return Math.max(1, Math.round(minutes));
}

function parseEntryId(id: string): { locale: Locale; slug: string } | null {
  const normalized = id.replace(/\\/g, '/').replace(/\.md$/i, '');
  const slashIndex = normalized.indexOf('/');
  if (slashIndex === -1) return null;
  const prefix = normalized.slice(0, slashIndex);
  const slug = normalized.slice(slashIndex + 1);
  if ((prefix !== 'zh' && prefix !== 'en') || !slug) return null;
  return { locale: prefix, slug };
}

export async function getAllPosts(): Promise<PostItem[]> {
  const entries = await getCollection('posts', ({ data }) => {
    return import.meta.env.PROD ? !data.draft : true;
  });

  const items: PostItem[] = [];
  for (const entry of entries) {
    const parsed = parseEntryId(entry.id);
    if (!parsed) continue;
    items.push({
      entry,
      locale: parsed.locale,
      slug: parsed.slug,
      translationKey: entry.data.translationKey ?? parsed.slug,
      readingMinutes: estimateReadingMinutes(entry.body),
      url: localePath(parsed.locale, `/posts/${parsed.slug}`),
    });
  }

  return items.sort(
    (a, b) => b.entry.data.pubDate.getTime() - a.entry.data.pubDate.getTime()
  );
}

export async function getPostsByLocale(locale: Locale): Promise<PostItem[]> {
  const all = await getAllPosts();
  return all.filter((post) => post.locale === locale);
}

export async function findTranslatedPost(post: PostItem): Promise<PostItem | undefined> {
  const targetLocale = getOtherLocale(post.locale);
  const targetPosts = await getPostsByLocale(targetLocale);
  return targetPosts.find((candidate) => candidate.translationKey === post.translationKey);
}

export function slugifyTag(tag: string): string {
  return tag.trim().toLowerCase().replace(/\s+/g, '-');
}

export interface TagSummary {
  name: string;
  slug: string;
  count: number;
}

export async function getTagsByLocale(locale: Locale): Promise<TagSummary[]> {
  const posts = await getPostsByLocale(locale);
  const map = new Map<string, TagSummary>();

  for (const post of posts) {
    for (const rawTag of post.entry.data.tags) {
      const slug = slugifyTag(rawTag);
      const existing = map.get(slug);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(slug, { name: rawTag, slug, count: 1 });
      }
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name)
  );
}

export async function getPostsByTag(locale: Locale, tagSlug: string): Promise<PostItem[]> {
  const posts = await getPostsByLocale(locale);
  return posts.filter((post) =>
    post.entry.data.tags.some((tag) => slugifyTag(tag) === tagSlug)
  );
}

export function groupPostsByYear(posts: PostItem[]): Array<{ year: number; posts: PostItem[] }> {
  const groups = new Map<number, PostItem[]>();
  for (const post of posts) {
    const year = post.entry.data.pubDate.getFullYear();
    const list = groups.get(year);
    if (list) {
      list.push(post);
    } else {
      groups.set(year, [post]);
    }
  }
  return Array.from(groups.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([year, list]) => ({ year, posts: list }));
}

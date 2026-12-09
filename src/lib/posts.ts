import { getCollection, type CollectionEntry } from 'astro:content';
import { getOtherLocale, localePath, type Locale } from '../i18n/config';

export type ContentKind = 'posts' | 'daily';

export interface ContentItem {
  kind: ContentKind;
  entry: CollectionEntry<'posts'> | CollectionEntry<'daily'>;
  locale: Locale;
  slug: string;
  translationKey: string;
  readingMinutes: number;
  url: string;
}

export type PostItem = ContentItem;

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
  const normalized = id
    .replace(/\\/g, '/')
    .replace(/\/index\.md$/i, '')
    .replace(/\.md$/i, '')
    .replace(/\/index$/i, '');
  const slashIndex = normalized.indexOf('/');
  if (slashIndex === -1) return null;
  const prefix = normalized.slice(0, slashIndex);
  const slug = normalized.slice(slashIndex + 1);
  if ((prefix !== 'zh' && prefix !== 'en') || !slug) return null;
  return { locale: prefix, slug };
}

async function loadCollectionItems(kind: ContentKind): Promise<ContentItem[]> {
  const entries = await getCollection(kind, ({ data }) => {
    return import.meta.env.PROD ? !data.draft : true;
  });

  const routePrefix = kind === 'daily' ? '/daily' : '/posts';
  const items: ContentItem[] = [];

  for (const entry of entries) {
    const parsed = parseEntryId(entry.id);
    if (!parsed) continue;
    items.push({
      kind,
      entry,
      locale: parsed.locale,
      slug: parsed.slug,
      translationKey: entry.data.translationKey ?? parsed.slug,
      readingMinutes: estimateReadingMinutes(entry.body),
      url: localePath(parsed.locale, `${routePrefix}/${parsed.slug}`),
    });
  }

  return items.sort(
    (a, b) => b.entry.data.pubDate.getTime() - a.entry.data.pubDate.getTime()
  );
}

export async function getPostsByLocale(locale: Locale): Promise<ContentItem[]> {
  const all = await loadCollectionItems('posts');
  return all.filter((item) => item.locale === locale);
}

export async function getDailyByLocale(locale: Locale): Promise<ContentItem[]> {
  const all = await loadCollectionItems('daily');
  return all.filter((item) => item.locale === locale);
}

export async function getAllContentByLocale(locale: Locale): Promise<ContentItem[]> {
  const [posts, daily] = await Promise.all([
    getPostsByLocale(locale),
    getDailyByLocale(locale),
  ]);
  return [...posts, ...daily].sort(
    (a, b) => b.entry.data.pubDate.getTime() - a.entry.data.pubDate.getTime()
  );
}

export async function findTranslatedItem(item: ContentItem): Promise<ContentItem | undefined> {
  const targetLocale = getOtherLocale(item.locale);
  const candidates =
    item.kind === 'daily'
      ? await getDailyByLocale(targetLocale)
      : await getPostsByLocale(targetLocale);
  return candidates.find((candidate) => candidate.translationKey === item.translationKey);
}

export async function getAdjacentItems(
  item: ContentItem
): Promise<{ newer?: ContentItem; older?: ContentItem }> {
  const list =
    item.kind === 'daily'
      ? await getDailyByLocale(item.locale)
      : await getPostsByLocale(item.locale);
  const index = list.findIndex((candidate) => candidate.slug === item.slug);
  if (index === -1) return {};
  return {
    newer: index > 0 ? list[index - 1] : undefined,
    older: index < list.length - 1 ? list[index + 1] : undefined,
  };
}

export function buildSeoTitle(item: ContentItem): string {
  const { title, seoTitle, description } = item.entry.data;
  if (seoTitle) return seoTitle;
  if (item.kind !== 'daily' || !/^Daily\s+\d{4}-\d{2}-\d{2}$/i.test(title.trim())) {
    return title;
  }

  const firstClause = description
    .split(/[，,。.;；]/)[0]
    ?.trim();
  if (!firstClause) return title;

  const maxLen = item.locale === 'zh' ? 32 : 60;
  const snippet =
    firstClause.length > maxLen
      ? `${firstClause.slice(0, maxLen).trimEnd()}…`
      : firstClause;
  return `${title} · ${snippet}`;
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
  const items = await getAllContentByLocale(locale);
  const map = new Map<string, TagSummary>();

  for (const item of items) {
    for (const rawTag of item.entry.data.tags) {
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

export async function getItemsByTag(locale: Locale, tagSlug: string): Promise<ContentItem[]> {
  const items = await getAllContentByLocale(locale);
  return items.filter((item) =>
    item.entry.data.tags.some((tag) => slugifyTag(tag) === tagSlug)
  );
}

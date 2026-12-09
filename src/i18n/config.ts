export type Locale = 'zh' | 'en';

export const DEFAULT_LOCALE: Locale = 'zh';
export const LOCALES: readonly Locale[] = ['zh', 'en'] as const;

export const SITE = {
  url: 'https://zheyu.me',
  author: 'Zheyu',
  github: 'https://github.com/heyszy',
  githubHandle: 'heyszy',
  defaultOgImage: '/og-default.png',
} as const;

export const UI = {
  zh: {
    langTag: 'zh-CN',
    siteTitle: 'Zheyu',
    homeTitle: 'Zheyu · 个人博客与科技 Daily',
    siteDescription: 'Zheyu 的个人博客与 Daily 每日观察。',
    nav: {
      posts: '文章',
      daily: 'Daily',
      tags: '标签',
      about: '关于',
    },
    home: {
      postsHeading: '文章',
      dailyHeading: 'Daily',
      viewAll: '全部',
      empty: '暂时还没有文章。',
      emptyDaily: '暂时还没有 Daily。',
    },
    posts: {
      title: '文章',
      description: '技术笔记、工程实践与个人随笔。',
      backToList: '返回文章',
    },
    daily: {
      title: 'Daily',
      description: '每日科技、开发工具与有意思的互联网观察。',
      backToList: '返回 Daily',
    },
    post: {
      toc: '目录',
      backToHome: '返回首页',
      readOtherLang: 'Read in English',
      updated: '更新于',
      readingTime: (mins: number) => `${mins} 分钟阅读`,
      newer: '上一篇',
      older: '下一篇',
    },
    tags: {
      title: '标签',
      description: '按标签浏览所有内容。',
      allTags: '所有标签',
      tagHeading: (tag: string) => `#${tag}`,
      count: (n: number) => `${n} 篇`,
      empty: '暂无标签。',
    },
    about: {
      title: '关于',
      description: '关于 Zheyu 与这个博客。',
    },
    notFound: {
      title: '页面未找到',
      message: '你访问的页面不存在或已被移动。',
      backHome: '返回首页',
    },
    themeToggle: '切换浅色/深色主题',
    langSwitchLabel: 'EN',
    langSwitchTitle: 'Switch to English',
    rssLabel: 'RSS',
  },
  en: {
    langTag: 'en-US',
    siteTitle: 'Zheyu',
    homeTitle: 'Zheyu · Personal Blog & Tech Daily',
    siteDescription: "Zheyu's personal blog and Daily notes.",
    nav: {
      posts: 'Posts',
      daily: 'Daily',
      tags: 'Tags',
      about: 'About',
    },
    home: {
      postsHeading: 'Posts',
      dailyHeading: 'Daily',
      viewAll: 'All',
      empty: 'No posts yet.',
      emptyDaily: 'No Daily issues yet.',
    },
    posts: {
      title: 'Posts',
      description: 'Engineering notes, software craft, and essays.',
      backToList: 'Back to Posts',
    },
    daily: {
      title: 'Daily',
      description: 'Daily notes on tech, software, tools, and interesting finds.',
      backToList: 'Back to Daily',
    },
    post: {
      toc: 'Contents',
      backToHome: 'Back to home',
      readOtherLang: '阅读中文版',
      updated: 'Updated',
      readingTime: (mins: number) => `${mins} min read`,
      newer: 'Newer',
      older: 'Older',
    },
    tags: {
      title: 'Tags',
      description: 'Browse all content by tag.',
      allTags: 'All tags',
      tagHeading: (tag: string) => `#${tag}`,
      count: (n: number) => (n === 1 ? '1 entry' : `${n} entries`),
      empty: 'No tags yet.',
    },
    about: {
      title: 'About',
      description: 'About Zheyu and this blog.',
    },
    notFound: {
      title: 'Page not found',
      message: 'The page you are looking for does not exist or has moved.',
      backHome: 'Back to home',
    },
    themeToggle: 'Toggle light/dark theme',
    langSwitchLabel: '中文',
    langSwitchTitle: '切换到中文',
    rssLabel: 'RSS',
  },
} as const;

export function getOtherLocale(locale: Locale): Locale {
  return locale === 'zh' ? 'en' : 'zh';
}

export function localePath(locale: Locale, path = '/'): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) {
    return normalized === '/' ? '/' : normalized.replace(/\/+$/, '');
  }
  if (normalized === '/') return `/${locale}`;
  return `/${locale}${normalized.replace(/\/+$/, '')}`;
}

export function formatDate(date: Date, locale: Locale, short = false): string {
  if (short) {
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${m}-${d}`;
  }
  return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: locale === 'zh' ? 'long' : 'short',
    day: 'numeric',
  }).format(date);
}

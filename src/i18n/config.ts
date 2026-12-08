export type Locale = 'zh' | 'en';

export const DEFAULT_LOCALE: Locale = 'zh';
export const LOCALES: readonly Locale[] = ['zh', 'en'] as const;

export const SITE = {
  url: 'https://zheyu.me',
  author: 'Zheyu',
  github: 'https://github.com/heyszy',
  githubHandle: 'heyszy',
} as const;

export const UI = {
  zh: {
    langTag: 'zh-CN',
    siteTitle: 'Zheyu',
    siteDescription: 'Zheyu 的个人博客，记录技术、工程与思考。',
    homeIntro: '写代码，做产品，偶尔记录一些关于软件工程与生活的技术笔记。',
    nav: {
      posts: '文章',
      tags: '标签',
      about: '关于',
    },
    home: {
      recentPosts: '最新文章',
      empty: '暂时还没有文章。',
    },
    post: {
      toc: '目录',
      backToHome: '返回首页',
      readOtherLang: 'Read in English',
      updated: '更新于',
      readingTime: (mins: number) => `${mins} 分钟阅读`,
    },
    tags: {
      title: '标签',
      description: '按标签浏览所有文章。',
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
    siteDescription: "Zheyu's personal blog on software engineering, tools, and ideas.",
    homeIntro: 'Building software, exploring the web, and writing occasional notes on engineering and craft.',
    nav: {
      posts: 'Posts',
      tags: 'Tags',
      about: 'About',
    },
    home: {
      recentPosts: 'Writing',
      empty: 'No posts yet.',
    },
    post: {
      toc: 'Contents',
      backToHome: 'Back to home',
      readOtherLang: '阅读中文版',
      updated: 'Updated',
      readingTime: (mins: number) => `${mins} min read`,
    },
    tags: {
      title: 'Tags',
      description: 'Browse all posts by tag.',
      allTags: 'All tags',
      tagHeading: (tag: string) => `#${tag}`,
      count: (n: number) => (n === 1 ? '1 post' : `${n} posts`),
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

export function formatFullDateNumeric(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

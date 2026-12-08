---
title: 让个人网站默认很快
description: 几个简单但有效的原则：系统字体、纯静态输出、构建时高亮与边缘缓存。
pubDate: 2026-12-07
tags:
  - web
  - performance
---

大多数网站变慢，并不是因为某一段算法写得不够巧妙，而是因为叠加了太多「默认存在」的负担。

## 做减法比微优化更有效

如果从第一天就保持克制，性能几乎是免费获得的：

1. **使用系统字体栈**：无需额外下载几百 KB 的中文字体分片，首屏零闪烁、零布局偏移。
2. **构建期完成渲染**：Markdown 解析、目录（TOC）提取、阅读时长计算和 Shiki 代码高亮全部在 `astro build` 时完成。
3. **CSS 变量驱动深色模式**：代码块使用双主题变量，切换主题时浏览器只需修改根元素上的一个 `data-theme` 属性。

### 构建期计算阅读时长

中英文混排时，单纯按空格分词会低估中文篇幅，因此可以把 CJK 字符与拉丁单词分开估算：

```ts
export function estimateReadingMinutes(text: string): number {
  const cjk = text.match(/[\u4e00-\u9fff]/g)?.length ?? 0;
  const words = text
    .replace(/[\u4e00-\u9fff]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.round(cjk / 350 + words / 220));
}
```

## 边缘静态部署

对于纯静态 Astro 站点，Cloudflare Workers 的 Static Assets 模式甚至不需要编写任何 Worker 脚本：

```jsonc
{
  "name": "zheyu-blog",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "404-page"
  }
}
```

结合 `public/_headers` 对构建产物设置长缓存，每次推送代码后自动构建发布，整套流程既轻盈又可靠。

---
title: 你好，zheyu.me
description: 用 Astro 和 Cloudflare Workers 搭建一个简洁、光速加载的双语个人博客。
pubDate: 2026-12-08
tags:
  - blog
  - astro
---

欢迎来到 **zheyu.me**。这是这个博客的第一篇文章。

我希望个人博客回归阅读本身：干净的排版、清晰的层次、极少的视觉干扰，以及点开即见的加载速度。

## 为什么选择这套架构

搭建之前，我定下了几个非常简单的原则：

- **默认静态**：用 [Astro](https://astro.build) 在构建时生成纯 HTML，不需要客户端框架的运行时开销。
- **接近零 JS**：除了一个极小的内联深色模式切换脚本，不加载多余的 JavaScript、统计脚本或第三方字体。
- **边缘分发**：直接托管在 Cloudflare Workers Static Assets 上，利用全球边缘节点分发静态文件。
- **原生双语**：中文在 `/`，英文在 `/en`，文章按目录管理，点击右上角即可切换。

## 如何写作

只需要在 `src/content/posts/zh/` 或 `src/content/posts/en/` 下新建一个 Markdown 文件：

```markdown
---
title: 文章标题
description: 一句话摘要
pubDate: 2026-12-08
tags:
  - engineering
---

从这里开始正文。
```

如果中文和英文文章使用相同的文件名（或者相同的 `translationKey`），页面右上角和文章元信息中的语言切换按钮会自动链接到对应的译文。

---

接下来，这里会陆续记录一些工程实践、工具折腾与日常思考。

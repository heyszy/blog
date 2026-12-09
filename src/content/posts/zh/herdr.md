---
title: herdr：掌控羊群
description: 用 herdr 组织和协作多个 Coding Agent。
pubDate: 2026-08-11
tags:
  - herdr
  - agent
  - ai
---

这两天 X 上最火的莫过 herdr。

herdr 是什么？

'herder' 的意思是“牧羊人”。你是牧羊人，Agents 是你的羊，herdr 就是你的牧羊工具。

也许你看到过这样的照片：满屏的终端窗口，每个窗口都有一个 Coding Agent 在工作。你要做成这样，要么开很多个终端窗口，要么用 tmux，用 tmux 的话要学一堆快捷键和配置。

![X 上介绍 herdr 的推文](../../../assets/posts/herdr/x-post.png)

即便这样，你的 Agents 们也是独立的，他们之间不能交流，只能由你来当这个中转站：

你让一个 Agent 作为总负责人，一个 Agent 做前端，一个 Agent 做后端，现在设计方案写好了，得把设计输出成文档，然后告诉后端对着文档做后端需求，再让前端去做前端需求，这想想都很麻烦。

现在，herdr 专门为你解决上面这些问题。

## 安装

使用 Homebrew：

```bash
brew install herdr
```

或是直接在终端运行：

```bash
curl -fsSL https://herdr.dev/install.sh | sh
```

## 使用 herdr

在终端运行 `herdr` 命令启动 herdr。

你会看到终端界面。顶部可以创建新的 tab，在 tab 内部右键可以创建新的分屏（pane），向右或者向下，然后分裂出一个新的终端。

![新启动的 herdr](../../../assets/posts/herdr/herdr-pic.png)

用鼠标来控制它，左键、右键、拖动控制分屏大小，全都可用，你不需要用什么快捷键。

注意，所有窗口里都是最普通的终端，和你运行 herdr 之前的终端没有任何区别。你可以在这些终端里运行任何命令，不仅仅是启动一个 Agent。

现在，启动 Codex、Claude Code、Grok Build 或者随便什么 Coding Agent。

再多启动几个。也可以在一个终端里运行你的项目。

现在你有你的羊群了。

但是羊和羊之间还不会沟通，herdr 已经为你准备好了：

```bash
npx skills add herdrdev/herdr --skill herdr -g
```

安装这个 Skill，你的 Agent 就能互相通话了！

## 我的牧羊方法

接下来我来说说我是怎么控制我的羊群的。

创建几个 Agent，每个 Agent 负责一件事儿。

比如，我会开启一个 GPT-5.6 SOL 来统筹一切，一个 GPT-5.6 Luna 来做后端开发，一个 Grok Build 来做前端开发，一个 GPT-5.6 SOL 来做代码审查，一个 GPT-5.6 Luna 负责 Cloudflare 的部署。

![在一个 tab 里控制四个 Agent](../../../assets/posts/herdr/herdr-agents.png)

现在有这么一大堆 Agent，但是我不会一个个跟他们对话，一般情况下我只跟 max ———— 那个负责统筹的 Agent 聊天。

我会让 max 用 herdr skill 给所有的 Agent 起好名字，max、leo、sam、ben、bob，然后让他帮我分发任务，验证执行结果，给我汇报，我只跟羊群头子交流。

就这样，我控制了我的羊群。

现在，如果你想要进一步学习 herdr 的各种概念、快捷键、插件或是它的“原理”，阅读这个文档：[Herdr documentation](https://herdr.dev/docs/)。

## 小记

在使用 herdr 之前我一直使用 Codex Desktop 和 Grok Build。

我不是很喜欢用 TUI Agent，因为我不习惯和终端交互，所以有了 Codex 的桌面版后，我就转到桌面版去了。

但是这两天我一直在使用 herdr 开发，它省去了在不同 Agent 之间 handoff 的流程。

我仍然开着 Codex Desktop，但仅仅为了 Codex 的定时任务和在手机上查看 Codex。

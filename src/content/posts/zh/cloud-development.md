---
title: 云上开发 ☁️
description: 2026 年转向云上开发的实践记录：从 Grok Bot 踩坑到切换至 InstaBox 作为主力云端电脑，搭配 Claude Code、omp、herdr、Alma 与 Orca 的日常工作流。
pubDate: 2026-12-20
tags:
  - AI
  - Cloud
  - DevTools
---

![云上开发封面插画](../../../assets/posts/cloud-development/cover.jpg)

2026 年，更多地使用 AI 的同时，我开始转向云上开发 ☁️。

云上开发的好处不言而喻：任何时间、任何地点，只要有网络就可以连上服务器开始工作。不需要在家里放一台 24 小时开机的电脑；把云服务器搞砸了也可以随时重开，而不是像用自己本地电脑时那样小心翼翼。

我的云上开发始于 [Grok Bot](https://grok.com/product/bot)。Bot 的定位是个人助理，写代码其实并不算它的本职工作，但它提供了一台位于美国的 Linux 云电脑，配置是 8C16G + 120GB 硬盘，非常适合用作开发。那时候我还苦于 Claude 严苛的封号政策，正好借这台美国机器试试：我先让 Bot 在上面装了 Codex，后来又装了 Claude Code（很好，一切顺利）。

不过用久了之后，我感觉并不算舒服。首先，Bot 的电脑动不动就会自动休眠，也没法用 Tailscale 直连。更麻烦的是出口 IP 会跟着客户端所在地区变，我在中国，一旦直连，IP 很可能飘过来，这时候通过 Bot 用 Claude 就会触发风控。所以挂着 Claude 干活时，必须一直开着美国节点的代理。我还让 Bot 写了个脚本，在启动 Claude 时先检测出口 IP 的位置，并定期监测 IP 变化。

那时候的用法现在看来真是有点蠢。我直接跟 Bot 说要做什么，让它去调 Claude。很多需求一旦经过一道“中转”，到 Coding Agent 那里就完全不一样了。那时候 Bot 也不太聪明，用了一段时间我才发现，它竟然每次都会新开一个会话来调用 Claude，而不是延续上一个对话。

不过，让 Bot 代理 Coding Agent 也有个好处，就是能安排长任务。睡前我会给它安排好，等 5 小时额度一恢复，接着调 Claude 干活。

## 转到 InstaBox

后来我发现了 [InstaBox](https://instabox.sh)，它现在成了我的主力云端电脑。

最早在 X 上刷到它时，中文圈都在说要拿它送的免费机器搭梯子，其实它的潜力远不止于此。（我实在不明白，为啥大家拿到一台云服务器，第一想法都是拿来搭梯子 😂）

InstaBox 作为一家创业公司非常慷慨，他们给每个人都提供了一台免费的美国机器，4C8G，以及一块 20GB 硬盘。我刚开始用的时候只提供 Linux，现在已经支持 macOS、Windows，甚至还可以租用 GPU。令我意外的是，Linux 的 template 里竟然有 [Omarchy](https://omarchy.org)。说真的，在 X 上看着 Omarchy 从 0 到 1，一直没有合适的机会尝试，没想到是在 InstaBox 里用上了。

## 我怎么用 InstaBox

我现在的用法大概是这样：

我把 Claude Code 作为主要的 Coding Agent（目前在 InstaBox 上使用 Claude 一直很稳定，没遇到过封号问题），[omp](https://github.com/can1357/oh-my-pi) 作为备用。

一开始我使用 [herdr](https://herdr.dev) remote 来连接我的 Mac 和 InstaBox，甚至能让 InstaBox 上的 Claude Code 远程操控我的 Mac。顺便说一句，如果你在用 herdr，一定要试试 [Alma](https://alma.now)。用 Alma 管理 herdr 是我觉得最好的体验，它的移动端做得很好，而且在飞速更新，几乎每天都能看到“最新版的 Alma 已安装到你的 iPhone”。那段时间我很少在电脑上用 herdr 开发，大部分时间都是在手机上用 Alma。

现在我切换到了 [Orca](https://orca.dev)。Orca 受到了很多诟病，性能不佳，还容易把系统环境弄得很乱。但它也提供了更多功能：Bot、全自动的多 worktree，同样可以多台主机互联，在手机上处理任务。在我目前的网络环境下，用 Orca 的 relay 连接比 Tailscale 更好用。

在这台机器上我同时开发 iOS 应用（是的，在 Linux 上开发 iOS 应用，后面我会单独写一篇文章）、Garmin 表盘，还有一个自动交易套利应用。我还把它连到了一台位于东京的小型服务器，完全托管给 Claude。

到目前为止，我一直用的是 InstaBox 提供的免费机器。对我来说最大的限制是硬盘大小，20GB 拿来并行开发多个项目还是太小，很容易打满。另一个问题是自动暂停机制：免费版会在空闲 30 分钟后自动暂停，且连续触发暂停时，冷却时间会逐渐变长。

InstaBox 免费套餐对我的业余开发已经非常够用了。如果你也想开始转向云上开发，非常推荐去 InstaBox 开一台机器折腾一下。

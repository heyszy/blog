---
title: Developing in the Cloud ☁️
description: My shift to cloud development in 2026—from running Claude Code on Grok Bot's cloud VM to switching to InstaBox as my daily driver, paired with Claude Code, omp, herdr, Alma, and Orca.
pubDate: 2026-12-20
tags:
  - AI
  - Cloud
  - DevTools
---

![Developing in the Cloud cover illustration](../../../assets/posts/cloud-development/cover.jpg)

In 2026, as I leaned more heavily on AI, I started moving my development workflow to the cloud ☁️.

The benefits of cloud development are obvious: anytime, anywhere, as long as you have an internet connection, you can connect to your server and get to work. There's no need to keep a computer running 24/7 at home, and if you break your cloud machine, you can simply spin up a fresh one instead of tiptoeing around your local setup.

My journey into cloud development started with [Grok Bot](https://grok.com/product/bot). Bot is positioned as a personal assistant, so coding isn't really its main job, but it comes with a US-based Linux cloud machine—8 vCPUs, 16GB RAM, and a 120GB disk—which makes it surprisingly well suited for development. At the time, I was still struggling with Claude's strict account bans, so I figured I'd try it on this US machine: I first had Bot install Codex on it, and later Claude Code (nice—everything worked smoothly).

After using it for a while, though, the experience wasn't great. First, Bot's machine constantly went to sleep on its own, and there was no way to connect directly via Tailscale. Worse, the egress IP followed the client's region. Since I'm in China, connecting directly meant the IP could easily drift over here, triggering Claude's risk controls through Bot. So whenever Claude was working, I had to keep a US proxy running the whole time. I even had Bot write a script to check the egress IP location before launching Claude and monitor IP changes periodically.

Looking back, the way I used it back then was pretty silly. I'd tell Bot what I wanted and have it invoke Claude. Once requirements passed through an extra middleman, what reached the coding agent often came out completely different. Bot wasn't very smart back then either—it took me a while to realize it was starting a brand-new session every time it called Claude instead of continuing the previous conversation.

Still, having Bot proxy a coding agent had one nice perk: scheduling long-running tasks. Before going to bed, I'd queue up work for it so that as soon as my 5-hour quota reset, it would call Claude and keep going.

## Moving to InstaBox

Later, I discovered [InstaBox](https://instabox.sh), which has since become my main cloud computer.

When I first came across it on X, folks in the Chinese tech community were mostly talking about using its free machine to set up a proxy server, when its potential goes way beyond that. (I genuinely don't understand why everyone's first instinct upon getting a cloud server is to turn it into a proxy 😂)

As a startup, InstaBox is remarkably generous—they give everyone a free US machine with 4 vCPUs, 8GB RAM, and a 20GB disk. When I started using it, only Linux was available; now it supports macOS, Windows, and even GPU rentals. To my surprise, the Linux templates even include [Omarchy](https://omarchy.org). Honestly, I'd been watching Omarchy go from zero to one on X without ever finding the right excuse to try it—didn't expect my first time would be inside InstaBox.

## How I Use InstaBox

Here's roughly how my setup looks today:

I use Claude Code as my primary coding agent (using Claude on InstaBox has been rock-solid so far, with no ban issues) and [omp](https://github.com/can1357/oh-my-pi) as a backup.

At first, I used [herdr](https://herdr.dev) remote to link my Mac and InstaBox, which even let Claude Code on InstaBox remotely control my Mac. By the way, if you use herdr, you really have to try [Alma](https://alma.now). Managing herdr through Alma has been my favorite experience—its mobile app is polished and ships updates at breakneck speed; almost every day I'd see "The latest version of Alma has been installed on your iPhone." During that stretch, I barely used herdr on my laptop and did most of my work from my phone in Alma.

Recently, I switched to [Orca](https://orca.dev). Orca has drawn plenty of criticism—its performance isn't great, and it tends to leave the system environment pretty messy. That said, it offers more features: Bot, fully automated multi-worktree workflows, multi-host connectivity, and managing tasks from your phone. Under my current network conditions, Orca's relay connection also works more reliably than Tailscale.

On this single machine, I'm simultaneously building iOS apps (yes, building iOS apps on Linux—I'll write a separate post about that later), Garmin watch faces, and an automated arbitrage trading app. I also connected it to a small server in Tokyo that's completely managed by Claude.

So far, I've been sticking to InstaBox's free machine. The biggest constraint for me is disk space: 20GB is still too tight for developing multiple projects in parallel, and it fills up fast. The other catch is the auto-suspend mechanism: the free tier automatically pauses after 30 minutes of inactivity, and repeated suspensions lead to progressively longer cooldowns.

Even so, InstaBox's free tier is already more than enough for my side projects. If you're thinking about moving to cloud development too, I highly recommend spinning up a machine on InstaBox and tinkering with it.

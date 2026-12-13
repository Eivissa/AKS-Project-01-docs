---
layout: default
title: "Building a game and configuring Azure with AI"
lang: en
---

# Building a game and configuring Azure with AI

[한국어](ai-collaboration.html) · [Component handbook](development.en.html)

A small coin game still had quite a few pieces to connect. Making a character move was different from showing the same match on two screens. Running locally was different again from connecting through Azure.

I used an AI assistant in VS Code throughout that work. Some conversations were about code; others were about unfamiliar terms, configuration choices or narrowing down an error. That is what AI-assisted development means here—not AI characters inside the game.

## A small game, with the existing server

The starting point was one room where 2–8 players collect coins for 60 seconds. Clients send directions; the server calculates positions and scores. Getting two screens to agree came before accounts or large-scale matching.

I chose Godot for the client without replacing the existing Node.js server. Godot connected through the existing WebSocket/JSON protocol, and the browser test client stayed available as a way to separate engine issues from server issues.

Those constraints mattered in the requests, too. Asking for multiplayer is not the same as asking to connect Godot while retaining a particular server. Message changes had to reach both clients, and seeing movement was only part of the check: invalid input had to be rejected as well.

The implementation is covered in the [server](game-server.en.html), [Godot](godot-client.en.html), [browser](browser-client.en.html) and [local testing](local-development.en.html) chapters.

## Why was a connected VPN not enough?

Azure brought questions beyond game code. NRPT was one of them: if the VPN was connected but a private service remained unreachable, where should we look?

The investigation compared ordinary DNS resolution with an explicitly selected private resolver. Different answers led to a discussion about separating VPN connectivity from name resolution. That was the context for asking what NRPT did and why it was needed.

AI helped with profile DNS settings and checks, but I imported the profile and signed in through the GUI. Azure VPN Client read those settings and applied NRPT on Windows. Saying AI did all of this directly would leave out part of the work.

We then checked private resolution, routing, TLS and permissions in turn. The fix was to establish the intended private path, not reopen public access. The [VPN/DNS article](troubleshooting.en.html) follows that investigation.

## On Azure, scope came before the next command

AI helped connect resource dependencies, Bicep configuration, what-if output, image builds and deployment steps. Creating resources still involved cost and permissions. Checking the subscription, region and exact changes—and deciding whether to apply them—remained my responsibility.

Preparation and execution were therefore separate. A configuration file was not a deployed service; a Ready Pod was not a completed two-player match. We looked at each result before moving on. The [Azure article](azure.en.html) follows that sequence.

This account draws on the code and approved work records at the time. A restricted tunneled match is different from Internet WSS. Accounts, automatic matching, durable results and match-aware shutdown also remain unfinished. Editing these articles did not redeploy Azure.

## This website changed through conversation, too

I wanted to publish the development process using something GitHub provided. Reviewing Pages led to a separate public documentation repository while keeping game code private.

Two repositories raised another problem: copying every documentation update would be inconvenient. After I raised that concern, the design changed to one public-only folder in the source repository, with Actions mirroring it automatically. I then asked to track documentation work through Issues and Projects.

Pointing out how the first proposal would feel to maintain changed the result. That is where this site's [publishing pipeline](publishing.en.html) and [public WBS](wbs.en.html) came from. These are summaries of conversations and work, not reproduced transcripts or internal logs.

## What I delegated, and what stayed with me

AI was useful when moving between technologies: it could explain an unfamiliar term in the context of the current problem, then help turn that explanation into a code change or a diagnostic command. I also used it for commands, error interpretation, tests and documentation.

I still had to choose what to build, what to disclose, and what spending and changes to allow. Sign-in, consent and judging the actual interface remained human work. Asset, code and AI-output rights needed review as well.

Requests worked better with the current state, intended result and things that must not change. It also helped to distinguish investigation from permission to execute. When reviewing the result, the useful questions were which commands ran and what changed—not just whether the explanation sounded plausible.

I did not measure time or cost savings. What the conversations offered was a way to work out the next step across game code, DNS and deployment. Checking answers against official documentation and real behavior still mattered.

## References

Code, work records and external references were checked on **2026-12-13**.

- [Godot 4.7 WebSocket](https://docs.godotengine.org/en/4.7/tutorials/networking/websocket.html)
- [Bicep what-if and its limitations](https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/deploy-what-if)
- [About GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages)
- [Reading order](development.en.html) · [Architecture and status](architecture.en.html) · [Public WBS](wbs.en.html)

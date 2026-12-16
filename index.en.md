---
layout: default
title: Building a multiplayer game and Azure environment with AI
lang: en
---

[한국어](index.html)

# Building a multiplayer game and Azure environment with AI

These are notes on building a small multiplayer game and running it on Azure.
The work ranges from Godot and a Node.js server to VPN DNS, AKS deployment and
this website, with an AI assistant helping along the way.

The articles cover choices and sticking points as well as results. Game source
and internal operational material remain private; the explanations here were
written separately for publication.

## A 60-second coin game

Two to eight players collect coins in a room during a 60-second match. Clients
send movement directions; the server decides positions, coin collection, scores,
match completion and winners. The Godot/GDScript game client and browser test
client share a TCP WebSocket/JSON protocol.

## Where to start

- [Working with AI](ai-collaboration.en.html) tells the story behind the project.
- For implementation details, choose a server or client article from the [component index](development.en.html).
- [Game networking](game-networking.en.html) illustrates TCP/WSS layers, current messages and synchronization algorithms.
- [The Azure journey](azure.en.html) follows the work after the local game.
- [The Terraform path](terraform.en.html) covers a separate new environment, local checks and approval gates—not migration or completed application to the existing Bicep environment.
- [VPN, DNS and NRPT](troubleshooting.en.html) follows one connection problem through its separate causes.
- [Documentation publishing](publishing.en.html) explains this site; the [public WBS](wbs.en.html) tracks the work.

## Still a work in progress

The local match prototype and lobby health endpoint exist. User login, automatic
matchmaking, durable results and production match lifecycle handling remain
unfinished. Articles distinguish current code, recorded runs and future work.
AI helped with development; this is not an implemented in-game generative AI system.

This is a documentation site, not a game connection page. Its HTTPS is separate
from game-server WSS. Records and references are dated **2026-12-13**;
time or cost savings from AI were not measured.

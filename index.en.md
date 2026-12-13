---
layout: default
title: Building a multiplayer game and Azure environment with AI
lang: en
---

[한국어](index.html)

# Building a multiplayer game and Azure environment with AI

AKS Multiplayer Lab explores a small game and Azure operations through a cycle
of **user goals, questions, constraints and approvals, followed by AI-assisted
implementation and verification**. It explains decisions and evidence, not just
generated code.

This website publishes **deliberately authored public
documentation only**, not game source, internal operations documents, account
information or credentials.

## What are we building?

Two to eight players collect coins in a room during a 60-second match. Clients
send movement directions; the server decides positions, coin collection, scores,
match completion and winners. The Godot/GDScript game client and browser test
client share a TCP WebSocket/JSON protocol.

## Reading order

1. **[How we collaborated with AI](ai-collaboration.en.html)**: interactions that changed the design and each participant's responsibilities.
2. **[Detailed component handbook](development.en.html)**: individual chapters from design through servers, Godot, browser, identity, data and operations.
3. [Azure configuration gates](azure.en.html): infrastructure, access, secrets, images, Agones and matches.
4. [VPN/DNS/NRPT case study](troubleshooting.en.html): why “connected” is not successful access.
5. [Automated documentation publication](publishing.en.html) and [public WBS](wbs.en.html): authoring through verified web delivery.

## Implementation versus goals

The local match prototype and lobby health endpoint exist. User login, automatic
matchmaking, persistent results and production match lifecycle handling remain
separate development and verification tasks. Provisioned infrastructure is not
proof of a working game service.

Chapters explain responsibilities, flows, decisions, suggested AI requests,
verification and limitations. Suggested prompts are not historical quotations;
past execution records are distinguished from newly run checks. AI means
development assistance, not implemented in-game generative AI.

HTTPS protects **documentation browsing**, not game WSS or proof of an
AKS-hosted match. Reference/implementation baseline: **2026-12-13**.
No measured time/cost-saving percentage or complete commercial-game feature
set is claimed.

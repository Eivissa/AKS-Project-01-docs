---
layout: default
title: Detailed component handbook
lang: en
---

[한국어](development.html) · [Overview](index.en.html)

# Detailed component handbook

Baseline: **2026-12-13**. Individual chapters explain the major elements of this
small game and Azure environment—not a completed commercial-game feature set.
Start with the [AI collaboration story](ai-collaboration.en.html) to see how
user questions and approvals connected the stages.

## 1. Design and run the game on two screens

| Order | Chapter | Reader outcome |
| --- | --- | --- |
| 1 | [Design, rules, UI and assets](game-design.en.html) | Play loop, UI states, rights, accessibility/localization |
| 2 | [Architecture and status](architecture.en.html) | Responsibilities, flow, implementation versus goals |
| 3 | [Server and protocol](game-server.en.html) | Authority, messages, timing, input/resource limits |
| 4 | [Godot client](godot-client.en.html) | Scenes, GDScript, input, rendering, connection |
| 5 | [Browser test UI](browser-client.en.html) | Canvas, header differences, Origin, remote UI |
| 6 | [Windows setup/testing](local-development.en.html) | Installation, two tabs, real engines, evidence layers |

## 2. Grow from a game into a service

| Order | Chapter | Reader outcome |
| --- | --- | --- |
| 7 | [Lobby API](lobby-api.en.html) | Current health versus future HTTP responsibilities |
| 8 | [Identity, sessions and tickets](identity.en.html) | User/operator/CI identity, expiry, single consumption |
| 9 | [Matching, allocation and lifecycle](matchmaking.en.html) | Fleet, Ready/Allocated, capacity, retirement/draining |
| 10 | [Data and durable results](persistence.en.html) | Memory, persistence, idempotency, backup/recovery |
| 11 | [Admission, secrets and TLS](security.en.html) | Origin, tokens, CSI, WSS, Pod/hostPort boundaries |

These chapters include **design for unimplemented features**. Today's lobby is
health-only, the shared token is not an account/single-use ticket, and matches
are in memory.

## 3. Configure and operate Azure

| Order | Chapter | Reader outcome |
| --- | --- | --- |
| 12 | [Containers, images and CI/CD](delivery.en.html) | Source snapshots, digests, permissions, scanning/rollback, client delivery |
| 13 | [Azure/AKS configuration gates](azure.en.html) | Approval, IaC, networking/identity, Agones, actual-match evidence |
| 14 | [VPN/DNS/NRPT troubleshooting](troubleshooting.en.html) | Separate private routing, resolution, TLS and permission |
| 15 | [Observability, incidents, maintenance and cost](operations.en.html) | Log limits, match protection, alerts, teardown/recovery |
| 16 | [Documentation and automatic publication](publishing.en.html) | Curated source, least-privilege mirroring, Pages, WBS |

## Questions for every chapter

- **What exists?** Separate implementation, recorded execution and design.
- **Why this choice?** Explain limited scope, trust boundaries and user constraints.
- **What can AI help with?** Suggested requests are reusable examples, not quotations.
- **What proves it?** Distinguish commands, responses, screens, logs and measurement.
- **What remains?** Publishing docs does not prove game, engine, Docker, AKS or production success.

Each chapter dates its external references. Commands requiring original game-source
access are distinguished from public-doc-only work. The [public WBS](wbs.en.html)
tracks progress, verification and live publication evidence.

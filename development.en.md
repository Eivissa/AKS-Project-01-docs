---
layout: default
title: Detailed component handbook
lang: en
---

[한국어](development.html) · [Overview](index.en.html)

# Detailed component handbook

Game code and Azure operations cover too much ground for one article, so the
notes are grouped by topic. Read them in order or start with the piece you need.
[Working with AI](ai-collaboration.en.html) provides the background between them.

For a visual starting point, open the [architecture diagrams](architecture-diagrams.en.html).
The [game networking guide](game-networking.en.html) adds protocol layers and synchronization techniques such as prediction/interpolation, with diagrams.
For current automated checks and approval-gated delivery plans, start with
[game and infrastructure CI/CD](cicd.en.html).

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
| 17 | [Game and infrastructure CI/CD](cicd.en.html) | Current jobs/evidence boundaries, real-client CI, approved infrastructure changes and acceptance |
| 18 | [Terraform new environment](terraform.en.html) | Separate deployment configuration, mock-plan checks, state protection and migration boundary |

## Reading the record

The articles use code and work records from **2026-12-13**, distinguishing
implemented behavior, recorded runs and future work. References are linked at
the end of each article. This is not a complete commercial-game feature set.
The CI/CD guide and its handbook links were added on **2026-12-14**.
The Terraform path reflects a local configuration addition checked **2026-12-17**, not a completed apply.

Some commands need access to the private game source; this documentation
repository alone cannot run it. Article updates and publication checks are
recorded in the [public WBS](wbs.en.html).

---
layout: default
title: "Lab 04 — trace the architecture"
lang: en
---

[한국어](architecture.html) · [Curriculum](development.en.html)

# Lab 04 — trace the architecture

**Goal:** map a move to its owner and separate current code from proposed services.
**Prerequisites:** [Labs 01–03](development.en.html). Public-doc readers can use
the [interactive diagrams](architecture-diagrams.en.html) without source.

## Steps

1. Trace the implemented path: browser/Godot → TCP WebSocket JSON →
   admission/socket ID → `Game.input` → `Game.tick` → state snapshot → rendering.
2. In an authorized **source-root PowerShell**, locate each boundary:

```powershell
Get-ChildItem .\apps -Directory
Select-String -Path .\apps\game-server\src\index.ts -Pattern 'game.input|game.snapshot|playerId'
Select-String -Path .\apps\game-server\src\game.ts -Pattern 'input\(|tick\(|snapshot\('
```

3. Mark the diagram's login → matchmaking → allocation → join ticket → durable
   result arrows as **DESIGN**, not currently callable services.
4. On the [diagram page](architecture-diagrams.en.html), follow one player path
   and one operator path. Explain why VPN management access does not provide
   remote game WSS.

## Expected result

| Boundary | Current responsibility / limit |
| --- | --- |
| Clients | Render snapshots and send directions; no authoritative scores |
| Game server | One volatile room, 2–8 players, 60 seconds |
| Lobby | HTTP health, not accounts or allocation |
| Agones integration | SDK Ready/Health; optional allocation guard/drain, not a matchmaker |
| Infrastructure | Reviewed templates/relationships, not live-state evidence |

Default replay reuses the process. Optional drain requires explicit enablement,
has bounded waits, and does not guarantee delivery, durable results or survival
of node failure. PodDisruptionBudget alone does not protect every active match.
General HTTP Ingress/Pod policy does not prove a node hostPort is secured.

## Cleanup / next

This read-only exercise creates no resources. Keep a short boundary table, not
private operational logs. [Diagram exercises](architecture-diagrams.en.html) ·
[Next: Lab 05](delivery.en.html).

---
layout: default
title: "Architecture and implementation status"
lang: en
---

# Architecture and implementation status

[한국어](architecture.html) · [Handbook](development.en.html)

The [zoomable architecture diagrams](architecture-diagrams.en.html) bring the overview, game traffic and Azure placement together on one page.

Even one disappearing coin involves several pieces: a client sends a direction, the server calculates movement and collection, and the clients draw the result. The code is divided around that flow.

## Separate responsibilities, not just folders

One server process currently owns one in-memory room. The aim was to connect one match before tackling multiple regions or rooms. Rules, login, presentation and infrastructure have separate jobs so changing one does not unnecessarily entangle the others.

```text
Godot / browser
    | WebSocket + JSON: start, movement direction
    v
Dedicated game server
    | authoritative positions, coins, scores, time, winners
    +--------------------------------------------------> clients

Lobby HTTP API: health endpoint today
    ... future: session -> matchmaking -> allocation -> join ticket

Azure: infrastructure + registry + AKS/Agones + secret delivery
```

The dotted lobby path is still to be connected. Today's lobby has health only, and operator allocation is different from automatic user matching.

## Ownership

| Component | Owns | Does not establish |
| --- | --- | --- |
| Clients | Input, rendering, connection/error UI | Final positions, scores or winners |
| Game rules | Movement, coins, clock, phase transitions | Socket ownership or Azure permissions |
| Transport | Socket-bound player identity and messaging | Trust in client-submitted IDs |
| Admission protection | Origin, credentials, size/rate/buffer limits | Implemented accounts or single-use tickets |
| Lobby | HTTP health today | Login, user DB or matchmaking |
| Platform | Placement, images, readiness/health, secret delivery | Correct game results |

## A match, end to end

1. Admission checks path, Origin, credentials, capacity and match state.
2. The server generates an ID and binds it to the socket.
3. A start request begins a match with at least two players.
4. The server validates directions and computes movement and coin collection.
5. Both clients render authoritative snapshots.
6. At 60 seconds, results freeze. Replay starts fresh state.

This flow does not write a database or call an external login provider. `GET /healthz` indicates readiness; it is not a match/player-count API.

## What is connected so far

Authority, both clients, input/admission limits and in-memory matches exist in code. Records cover Azure infrastructure, VPN/DNS, image builds and Agones installation. Workloads, CSI and restricted match records are discussed in the [Azure article](azure.en.html). This article was not a fresh cluster query.

Accounts, sessions, single-use tickets, automatic matching, durable results and match-aware draining remain unfinished. That is why product capabilities and implemented project features are kept separate.

The recurring design question is who owns a value. Server scoring would be undermined if another route accepted client-submitted scores. A protocol change therefore needs a look at the rules, transport and both clients. Performance and recovery still need measurements beyond this diagram.

External references checked **2026-12-13**: [Agones allocation](https://agones.dev/site/docs/reference/gameserverallocation/), [Godot WebSocket](https://docs.godotengine.org/en/4.7/tutorials/networking/websocket.html).

[Game design](game-design.en.html) → [Server authority](game-server.en.html) → [Allocation/lifecycle](matchmaking.en.html)

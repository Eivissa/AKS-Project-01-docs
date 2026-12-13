---
layout: default
title: "Architecture and implementation status"
lang: en
---

# Architecture and implementation status

[한국어](architecture.html) · [Handbook](development.en.html)

Baseline: **2026-12-13**. Code/record review, not a live cluster query.

## Separate responsibilities, not just folders

Changing rules should not require changing login code; presentation should not own infrastructure. Today, one server process owns one in-memory room. Multiplayer does not imply implemented multi-room orchestration, regions or persistent accounts.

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

The future path is not a working automatic connection flow. Lobby health and operator-controlled allocation are different from user login and automatic matching.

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

## Reading status correctly

- **Code reviewed:** authoritative rules, Godot/browser connections, input/admission limits and in-memory matches.
- **Execution records reviewed:** approved Azure infrastructure, VPN/DNS, image build and Agones installation stages; not rerun for this article.
- **Separate evidence required:** current workloads, actual CSI mounts, matches on allocated servers, remote WSS and distributed clients.
- **Future implementation:** accounts, sessions, single-use tickets, automatic matching, persistent results and match-aware draining.

Requiring separate evidence does not assert that a stage never ran or failed. It distinguishes evidence scope from live state.

## Working with AI

Suggested prompt: “Separate client, rules, transport and admission responsibilities. Find all clients affected by a message change. Distinguish current paths from planned ones.”

Ask who creates authoritative values, where requests are rejected and how failures become visible—not merely whether a diagram looks sophisticated. A product capability list is not our implementation inventory.

## Verification and further reading

Reviewed game, transport, admission, both clients and regression tests. Architecture alone proves neither performance nor recovery.

External references checked **2026-12-13**: [Agones allocation](https://agones.dev/site/docs/reference/gameserverallocation/), [Godot WebSocket](https://docs.godotengine.org/en/4.7/tutorials/networking/websocket.html).

[Game design](game-design.en.html) → [Server authority](game-server.en.html) → [Allocation/lifecycle](matchmaking.en.html)

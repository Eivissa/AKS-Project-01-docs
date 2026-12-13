---
layout: default
title: "Matchmaking, Agones allocation and match lifecycle"
lang: en
---

# Matchmaking, Agones allocation and match lifecycle

[한국어](matchmaking.html) · [Handbook](development.en.html)

Baseline: **2026-12-13**. Separate SDK integration, operator testing and future automated user flows.

## Matching is not allocation

Matching chooses players and rules. Allocation reserves a suitable game server. Agones allocation does not implement our queue, accounts or tickets.

Today's server owns one room. There is no automatic matchmaking API; restricted development verification can use separately approved operator allocation.

## Components

| Component | Purpose | Important distinction |
| --- | --- | --- |
| GameServer | Manage a game process | Existence is not connectivity/gameplay |
| Fleet | Servers from a shared template | Not user matchmaking |
| GameServerAllocation | Atomically reserve a matching server | Backend still handles retries/cancellation |
| SDK Ready/Health | Report readiness/health | Not match completion/retirement |
| FleetAutoscaler | Adjust ready-server capacity | Installation, operation and load need evidence |

The server calls SDK Ready/Health, but automatic match-aware retirement/draining remains future work. `Allocated` is not an authoritative measurement of actual players or active matches.

## Future service flow

1. Validate sessions/admission policy and accept queue requests.
2. Group suitable players and request allocation.
3. Handle exhaustion, API failures and duplicate requests.
4. Return endpoint details and short-lived server-bound tickets.
5. Consume tickets and play.
6. Persist results idempotently, deliver them and retire or reuse the server by policy.

Existing code and manual tests do not establish this complete automated flow.

## Scaling and shutdown

Fleet size, ready buffer and node capacity differ. More servers can remain Pending without node capacity; more nodes do not fix wrong allocation or routing.

Before updates/scale-down, block new allocation/admission and establish zero active matches and connections. Current health provides no such counters and no reliable draining API exists. Without evidence of emptiness, do not delete servers merely to proceed. PDBs cannot prevent every forced interruption.

## AI collaboration and verification

Suggested prompt: “Distinguish Ready, Allocated and actual gameplay. Do not call manual allocation automated matching. Design duplicate, exhaustion and active-match shutdown checks separately.”

Record resource acceptance → real Pod → SDK readiness → allocation response → protected connection → match → results → approved empty-server cleanup. Preserve distinct failure evidence; documentation does not guarantee autoscaling or uninterrupted operation.

References checked **2026-12-13**: [Allocation specification](https://agones.dev/site/docs/reference/gameserverallocation/), [scheduling/autoscaling](https://agones.dev/site/docs/advanced/scheduling-and-autoscaling/).

[Azure gates](azure.en.html) · [Results](persistence.en.html) · [Operations](operations.en.html)

---
layout: default
title: Game development and local verification
lang: en
---

[한국어](development.html) · [Overview](index.en.html)

# Game development and local verification

Implementation cross-check: **2026-12-13**. Publishing this article is not a game
execution test.

## Why the server makes decisions

If clients could decide positions or scores, modified inputs could change match
results. Here clients send movement directions only. The Node.js/TypeScript
server manages speed, boundaries, coin collection, scores and time.

```text
Godot / browser → movement direction → WebSocket game server
Godot / browser ← authoritative state ← WebSocket game server
```

Godot uses `WebSocketPeer` and JSON, not Godot high-level multiplayer RPC or
Socket.IO. The browser client remains available for testing.

## Current match flow

1. A match can start with at least two connected players.
2. The server decides movement and coin scores during a 60-second match.
3. New players cannot join during the match.
4. Final scores and results include tied winners.
5. Players can replay if at least two remain connected.

The lobby API currently provides health checks, not login, matchmaking or
allocation APIs. The private-test shared token is not per-user authentication or
a single-use join ticket.

## Separate verification layers

- TypeScript checks and server regression tests verify code-level behavior.
- Actual Godot processes and Docker containers require separate execution tests.
- Ready AKS Pods alone do not prove a successful two-player match.
- Remote access requires game WSS/TLS plus authentication and authorization checks.

Subsequent articles will pair reproduction steps with actual measurements;
successful documentation deployment is not successful game deployment.

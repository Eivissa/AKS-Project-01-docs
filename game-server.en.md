---
layout: default
title: "Lab 01 — authoritative server"
lang: en
---

[한국어](game-server.html) · [Curriculum](development.en.html)

# Lab 01 — authoritative server

**Goal:** prove that clients request actions, not scores.
**Prerequisites:** [Lab 00](local-development.en.html), authorized `lab-v1` source.
Run commands in the **source root**.

## Steps

1. Read the rules and transport independently:

```powershell
Get-Content .\apps\game-server\src\game.ts
Get-Content .\apps\game-server\src\index.ts
Get-Content .\apps\game-server\src\security.ts
```

`game.ts` owns positions, speed, bounds, coin collection, scores and time.
`index.ts` owns sockets/IDs, messages and lifecycle; `security.ts` owns admission
and send protection.

2. Build and run focused regression cases:

```powershell
npm run build
node --test --test-name-pattern="match lasts exactly|server bounds movement|WebSocket start/input" tests\smoke.test.mjs
```

Expect selected cases to pass: exactly 60 seconds by server clock, normalized
movement, stale-input stop, invalid-command and late-join rejection. These are
Node tests, not a live cluster check.

3. Use [Lab 02](browser-client.en.html) for a two-player match. Observe both
clients receiving the same scores/results. Try starting alone before the second
client connects: two players are required.

## Protocol reference

Text JSON examples, **not PowerShell commands**; send only over an admitted socket:

```json
{"type":"start"}
```

```json
{"type":"input","x":0,"y":1}
```

Server messages are `welcome`, `room`, `state`, `error`. IDs come from the server,
never client input. Input targets 10 Hz; snapshots target 20 Hz. Axes must be
finite and within `[-1,1]`; input expires after 300 ms. Rate/payload/send-buffer
limits still apply.

## Result / cleanup

One process holds one in-memory room, up to 8 players. A disconnect retains that
player's match score; everyone leaving resets the room. Results remain until
replay. Default local replay is not Agones retirement. Tests clean their children;
stop manual servers with Ctrl+C.
[Rules exercise](game-design.en.html) · [Next: Lab 02](browser-client.en.html).

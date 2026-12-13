---
layout: default
title: "Dedicated server and wire protocol"
lang: en
---

# Dedicated server and wire protocol

[한국어](game-server.html) · [Handbook](development.en.html)

For two clients to share a match, something must be the source of truth. Here it is the dedicated Node.js/TypeScript server.

## Why authority stays on the server

A modified client could submit any score it liked if the server accepted it. Instead, clients send directions and the server calculates positions, speed, boundaries, coin collection, scores, time and winners. This is why authority stays there, although that choice alone does not prevent every kind of cheating.

Rules, socket lifecycle and admission/send protection have separate responsibilities, enabling rule tests without real networking. The server owns each socket-to-player-ID binding.

## Client messages

The client currently sends these two message shapes, each as a separate message:

```jsonl
{"type":"start"}
{"type":"input","x":1,"y":0}
```

`start` has no extra fields. Both `input` axes must be finite numbers from -1 to 1. Adding IDs, positions or scores cannot override authority. Malformed JSON, binary messages and unexpected fields are rejected.

The server sends `welcome` for identity, `room` for connected membership/capacity, `state` for match state and `error` for rejected requests. Protocol changes must align Godot and browser clients.

## Time and state

| Item | Current behavior | Interpretation |
| --- | --- | --- |
| Match | 60 seconds; 2–8 players | One room, not a scaled room service |
| State broadcast | Every 50ms; target 20Hz | Not a latency/throughput guarantee |
| Client input | Every 100ms; target 10Hz | Separate from rendering rate |
| Stale directions | Expire after 300ms | Avoid indefinite movement after input loss |
| Results | Freeze at end; reset for replay | Separate previous and new matches |

The server normalizes diagonal movement. Mid-match joins are refused, departed players retain scores for results, and an empty room resets. Timer calculations and event-loop delivery are different; packets are not guaranteed to arrive exactly 50ms apart.

## Protection and errors

Current boundaries include 1KiB incoming messages, 30 messages per second per socket and a 64KiB outgoing-buffer boundary. Invalid commands and sustained overload are handled differently; slow consumers cannot grow server-side buffering indefinitely.

Origin and credentials are checked before upgrade. Diagnose policy rejection, capacity/match state and network failures separately. Shared-token limitations are covered in [security](security.en.html) and [identity](identity.en.html).

## Testing a match without waiting every time

Rule tests use virtual time to check just before and after the 60-second boundary, then replay. Real-socket tests cover messages and rejection. Separating them makes it easier to tell timing errors from transport errors. The [local guide](local-development.en.html) explains execution; load, remote latency, recovery and persistence need further work.

References checked **2026-12-13**: [Godot WebSocket/TCP](https://docs.godotengine.org/en/4.7/tutorials/networking/websocket.html), [Node.js test runner](https://nodejs.org/api/test.html).

[Godot](godot-client.en.html) · [Browser](browser-client.en.html) · [Testing](local-development.en.html)

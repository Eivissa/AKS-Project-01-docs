---
layout: default
title: "Godot client, input and rendering"
lang: en
---

# Godot client, input and rendering

[한국어](godot-client.html) · [Handbook](development.en.html)

Baseline: **2026-12-13**. The project uses **Godot 4.7 / GDScript**; execution instructions use 4.7.2. Running the .NET editor distribution does not make this a C# project.

## The engine owns presentation and input

Godot does not replace the game server. It handles connection/wait/play/results UI, WASD/arrows and authoritative-state rendering. Local movement cannot override server positions or scores.

The Node.js connection uses `WebSocketPeer` + JSON, not automatically compatible high-level Godot multiplayer RPC. The retained browser test UI is also distinct from a Godot web export.

## Scene/script boundaries

| Responsibility | Current structure | Check when changing |
| --- | --- | --- |
| UI composition and states | Main scene/script | Connect, start, results, replay |
| Transport | Connection script | Polling, open state, packets, close/errors |
| Arena | Rendering/direction script | Server coordinates, focus, stopping |
| Integration checks | Engine-run test script | Two independent processes and results |

Never store a convenient token in a scene. Supply endpoint and credentials at runtime, keeping secrets out of resources and exported packages.

## Connection lifecycle

1. Validate endpoint and runtime credential. Reject remote plaintext `ws://`; use WSS with certificate verification remotely.
2. Native handshakes use `Authorization: Bearer ...`.
3. Poll every frame and synchronize connecting/open/closed states with the UI.
4. Parse text packets and validate fields, numbers and player counts before rendering.
5. Send directions at target 10Hz, including zero movement when focus is lost.
6. Surface closure/errors and allow reconnection.

Incoming packets have a 16KiB boundary; binary/invalid state is rejected and outgoing buffering is bounded. Assigning network data to GDScript variables does not establish safety.

## Working with AI

AI helps align engine APIs, existing messages and admission policy. Suggested prompt: “Check the installed engine, language and scenes first. Connect to the existing WebSocket server, separate gameplay keys from text-field focus, and never calculate authoritative scores locally.”

A vague “use Godot multiplayer” instruction could introduce incompatible RPC. The user's engine choice and existing-server constraint matter.

## Verification and distribution

The existing `npm run test:godot` is written to launch two real engine processes and check authentication rejection, gameplay, matching results and replay. Reading it—or running only Node tests—does not establish Godot execution success. See [local setup](local-development.en.html).

Separately assess layout, feel and fonts, then export for the target platform and test runtime credentials, certificates and reconnects on another PC. Web export, store publishing, signing and automatic updates are not claimed complete.

Official references checked **2026-12-13**: [Godot 4.7 WebSocket](https://docs.godotengine.org/en/4.7/tutorials/networking/websocket.html), [export](https://docs.godotengine.org/en/4.7/tutorials/export/exporting_projects.html).

[Protocol](game-server.en.html) · [Browser differences](browser-client.en.html) · [Delivery](delivery.en.html)

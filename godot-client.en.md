---
layout: default
title: "Godot client, input and rendering"
lang: en
---

# Godot client, input and rendering

[한국어](godot-client.html) · [Handbook](development.en.html)

The client uses Godot 4.7 and GDScript; the execution instructions use engine 4.7.2. Opening it in the .NET editor distribution still runs GDScript and does not require the C# SDK.

## The engine owns presentation and input

Godot handles connection, waiting, play and results screens, plus WASD/arrows. It draws final positions and scores from the server; movement on screen does not override them.

The existing Node.js protocol led to `WebSocketPeer` and JSON rather than Godot high-level multiplayer RPC. The retained browser test UI is a separate application, not a Godot web export.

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

## Beyond running in the editor

`npm run test:godot` launches two real engine processes to check credential rejection, gameplay, matching results and replay. Node tests cannot cover that path. The executable configuration is in [local setup](local-development.en.html).

Headless results still leave layout, fonts and feel to assess. Delivery means exporting for a target platform and testing runtime credentials, certificates and reconnects on another PC. Web export, store publishing, signing and automatic updates remain outside the completed scope.

Official references checked **2026-12-13**: [Godot 4.7 WebSocket](https://docs.godotengine.org/en/4.7/tutorials/networking/websocket.html), [export](https://docs.godotengine.org/en/4.7/tutorials/export/exporting_projects.html).

[Protocol](game-server.en.html) · [Browser differences](browser-client.en.html) · [Delivery](delivery.en.html)

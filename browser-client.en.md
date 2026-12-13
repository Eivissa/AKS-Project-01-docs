---
layout: default
title: "Browser test client"
lang: en
---

# Browser test client

[한국어](browser-client.html) · [Handbook](development.en.html)

The browser UI stayed after Godot was added. Two tabs make it easy to compare a shared room and inspect server messages without involving the engine. It is a Vite/TypeScript test client.

## Why retain it alongside Godot?

Canvas draws the arena, while DOM elements show connection state, clock, scores and winners. It handles the same `welcome`, `room`, `state` and `error` flow as Godot, with scoring still on the server. An issue in only one client points toward presentation or engine code; one shared by both is a reason to inspect the protocol too.

## Browser versus native

| Item | Browser | Native Godot |
| --- | --- | --- |
| API | WebSocket | WebSocketPeer |
| Current credentials | `aks-game-v1` plus a `join.`-prefixed credential subprotocol | Authorization header |
| Origin | Browser supplies it; server checks exact allowlist | Origin is not authentication |
| Delivery | HTTPS static UI + game WSS | Exported executable + game WSS |

The difference appears in handshake headers: the browser constructor cannot set arbitrary Authorization headers, which led to subprotocols in the test protocol. Credentials stay out of URL queries, and proxies/diagnostics must not capture sensitive headers. Longer term, this needs [sessions and join tickets](identity.en.html).

## UI state and input

Start availability changes before connection, below two players and during play. Errors are visible; result presentation uses server winners. Key/focus handling avoids unintended movement while using text fields.

TypeScript types do not validate received JSON. Current guards check message shapes, objects, arrays and finite numbers, but are not a comprehensive audit of malicious server data or DOM security.

## Local versus remote

Default loopback development admits configured local Origins. Remote UI requires HTTPS, game WSS and an exact server allowlist entry for the real UI Origin. Publishing these docs on Pages does not deploy the game UI or server.

Vite's development server is a development tool. Remote delivery separately requires built assets, HTTPS, caching, environment-specific endpoints, error handling and policy review such as CSP.

Compare membership, coins, scores and winners in two tabs, then wrong Origin/token rejection, disconnect and reconnect. Godot and remote WSS still need their own checks. This UI is not a Godot web export.

Official reference checked **2026-12-13**: [MDN WebSocket API and buffering limitations](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket).

[Local execution](local-development.en.html) · [Admission protection](security.en.html) · [Godot](godot-client.en.html)

---
layout: default
title: "Browser test client"
lang: en
---

# Browser test client

[한국어](browser-client.html) · [Handbook](development.en.html)

Baseline: **2026-12-13**. This Vite/TypeScript test UI is not a Godot web export.

## Why retain it alongside Godot?

Two tabs provide quick membership, input, state and error checks. They also help distinguish engine/scene problems from server-protocol problems. Adding Godot does not justify deleting an existing test tool.

Canvas renders the arena; DOM elements present connection, clock, scores and winners. The client handles `welcome`, `room`, `state` and `error`; scoring authority stays on the server.

## Browser versus native

| Item | Browser | Native Godot |
| --- | --- | --- |
| API | WebSocket | WebSocketPeer |
| Current credentials | `aks-game-v1` plus a `join.`-prefixed credential subprotocol | Authorization header |
| Origin | Browser supplies it; server checks exact allowlist | Origin is not authentication |
| Delivery | HTTPS static UI + game WSS | Exported executable + game WSS |

The browser WebSocket constructor does not offer arbitrary Authorization headers. The current test protocol therefore uses subprotocols. Do not move credentials into URL queries; also prevent sensitive-header capture by proxies or diagnostics. This is not a completed long-term user-session design.

## UI state and input

Start availability changes before connection, below two players and during play. Errors are visible; result presentation uses server winners. Key/focus handling avoids unintended movement while using text fields.

TypeScript types do not validate received JSON. Current guards check message shapes, objects, arrays and finite numbers, but are not a comprehensive audit of malicious server data or DOM security.

## Local versus remote

Default loopback development admits configured local Origins. Remote UI requires HTTPS, game WSS and an exact server allowlist entry for the real UI Origin. Publishing these docs on Pages does not deploy the game UI or server.

Vite's development server is a development tool. Remote delivery separately requires built assets, HTTPS, caching, environment-specific endpoints, error handling and policy review such as CSP.

## AI collaboration and acceptance

Suggested prompt: “Check browser/native WebSocket header differences and keep both UIs compatible. Do not put credentials in URLs or screen logs. Separate local development from remote deployment.”

Verify matching membership, coins, scores and winners in two tabs, rejection of wrong Origin/token, disconnect and reconnect. Browser success is not proof of Godot, remote WSS or deployed UI success.

Official reference checked **2026-12-13**: [MDN WebSocket API and buffering limitations](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket).

[Local execution](local-development.en.html) · [Admission protection](security.en.html) · [Godot](godot-client.en.html)

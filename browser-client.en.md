---
layout: default
title: "Lab 02 — two browser players"
lang: en
---

[한국어](browser-client.html) · [Curriculum](development.en.html)

# Lab 02 — two browser players

**Goal:** play the same authoritative match in two tabs.
**Prerequisites:** authorized `lab-v1` source, [Lab 00](local-development.en.html)
game server on loopback `7654`, browser/Vite on the allowed origin.
Keep this test client when using Godot; it is a separate diagnostic tool.

## Steps

1. In a second **source-root terminal**, start Vite if not already running:

```powershell
npm run dev:client -- --host 127.0.0.1
```

2. Open `http://127.0.0.1:5173` twice. Use `ws://127.0.0.1:7654/`,
   leave the token blank **only for Lab 00's token-free loopback browser mode**,
   and press **Connect** in both tabs.
3. Confirm two participants; choose **Start 60-second match**. Focus the arena;
   move with WASD/arrows. Switching focus should stop old input.
4. Open DevTools → Network → game WebSocket → Messages. Inspect only message
   frames; do not capture/export credential-bearing handshake headers.
5. Compare `state` positions, coins, scores and final winners in both tabs.
   Choose **Play again**; check reset scores/time.

## Expected result

The client sends `start` and directional `input`, never authoritative positions
or scores. Snapshot rendering is not implemented prediction/reconciliation.
An exact Origin mismatch is rejected; do not replace the allowlist with `*`.
An HTTPS-hosted client needs verified `wss://`; Pages HTTPS does not supply game TLS.

Read implementation without changing it:

```powershell
Get-Content .\apps\client\src\main.ts
```

## Cleanup / next

Close your tabs, Ctrl+C Vite and the game server. Token-enabled browser tests need
runtime credentials supplied securely through the password UI; never put tokens
in a URL, source, logs or exported traces.
[Protocol exercise](game-networking.en.html) · [Next: Lab 03](godot-client.en.html).

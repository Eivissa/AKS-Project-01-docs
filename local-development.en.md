---
layout: default
title: "Lab 00 — local development"
lang: en
---

[한국어](local-development.html) · [Curriculum](development.en.html)

# Lab 00 — local development

**Goal:** build and test an authorized source checkout.
**Prerequisites:** Git, Windows/PowerShell, Node **>=22.15.0** and npm.
The public documentation repository cannot run this game. Obtain source through
your authorized access process; no anonymous private-repository clone is assumed.

## Steps

1. Open your authorized source directory. Verify `lab-v1`; do not switch or modify
   a `main` checkout with unrelated work.
2. Stop this project's Vite/esbuild sessions with Ctrl+C before `npm ci`.
3. Install and validate from the **source root**:

```powershell
git branch --show-current
Test-Path .\apps\game-server\src\game.ts
node --version
npm ci
npm run typecheck
npm test
```

Expected: `lab-v1`, `True`, supported Node, successful workspace builds and Node
regressions. Tests use short-lived local servers; this does not run Godot/Docker/AKS.

4. In one source-root terminal, start the local game:

```powershell
$env:GAME_HOST = '127.0.0.1'
$env:GAME_PORT = '7654'
$env:AGONES_ENABLED = 'false'
Remove-Item Env:GAME_JOIN_TOKEN -ErrorAction SilentlyContinue
npm run start:game
```

Use a fresh development shell without inherited production/TLS/drain settings.
Token-free mode is **loopback browser development only**, not native/container
or remote access. Do not weaken admission to make a connection work.

5. In another source-root terminal:

```powershell
Invoke-RestMethod 'http://127.0.0.1:7654/healthz'
npm run dev:client -- --host 127.0.0.1
```

Open the printed Vite address (normally `http://127.0.0.1:5173`). A different port
requires an exact matching `ALLOWED_ORIGINS` entry and game-server restart.

## Result / cleanup

Health reports `ok`; the browser displays connection controls. Stop both foreground
processes with Ctrl+C when finished. Do not kill all Node processes on the PC.
An `EPERM` install failure is a reason to identify this checkout's file-locking
process, not to disable protections.
[Next: Lab 01 server](game-server.en.html).

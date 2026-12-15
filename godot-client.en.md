---
layout: default
title: "Lab 03 — Godot native clients"
lang: en
---

[한국어](godot-client.html) · [Curriculum](development.en.html)

# Lab 03 — Godot native clients

**Goal:** run two GDScript clients against the existing Node server.
**Prerequisites:** Lab 00, authorized source, official Godot **4.7** engine
(source baseline: 4.7.2), free local port 7654. Project:
`apps\godot-client\project.godot`; scene: `main.tscn`. No C#/.NET SDK is required.
Close Lab 00's game server first; keep the browser client source.

## Steps

1. In a fresh **source-root PowerShell**, select your installed console executable
   and generate a temporary credential without printing it:

```powershell
$Godot = (Read-Host 'Full path to official Godot 4.7 console executable')
& $Godot --version
$project = Join-Path (Get-Location).Path 'apps\godot-client'
$env:GAME_HOST = '127.0.0.1'
$env:GAME_PORT = '7654'
$env:AGONES_ENABLED = 'false'
$env:GAME_SERVER_URL = 'ws://127.0.0.1:7654/'
$env:GAME_JOIN_TOKEN = node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('hex'))"
npm run build --workspace @aks-game/game-server
$game = Start-Process node -ArgumentList 'apps\game-server\dist\index.js' -PassThru
```

2. Wait for `listening`, then check health and launch both clients from that
   **same shell** so they inherit the runtime token:

```powershell
Invoke-RestMethod 'http://127.0.0.1:7654/healthz'
$first = Start-Process $Godot -ArgumentList @('--path', "`"$project`"") -PassThru
$second = Start-Process $Godot -ArgumentList @('--path', "`"$project`"") -PassThru
```

3. Connect both windows, start a match, focus an arena and move with WASD/arrows.
   Compare final scores/winners after 60 seconds; try replay.

## Expected result / cleanup

`WebSocketPeer` sends JSON with runtime Authorization, not Godot multiplayer RPC.
Native admission requires a token even on loopback; a shared test token is not
login. Remote endpoints require certificate-validated WSS.
Close both windows, then in the same shell:

```powershell
Stop-Process -Id $game.Id
Remove-Item Env:GAME_JOIN_TOKEN,Env:GAME_SERVER_URL
```

Optional engine integration: set `$env:GODOT_EXECUTABLE = $Godot`, then
`npm run test:godot` (OpenSSL 3.x, roughly four minutes, separate from `npm test`).
Do not claim engine/export/remote tests passed without running them.
[Godot 4.7 reference](https://docs.godotengine.org/en/4.7/classes/class_websocketpeer.html),
checked **2026-12-15**. [Next: lobby](lobby-api.en.html).

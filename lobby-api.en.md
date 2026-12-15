---
layout: default
title: "Lab 03 exercise — lobby HTTP API"
lang: en
---

[한국어](lobby-api.html) · [Curriculum](development.en.html)

# Lab 03 exercise — lobby HTTP API

**Goal:** distinguish process/readiness probes from game services.
**Prerequisites:** Lab 00 build, authorized source, free port 3000.
The current lobby has **no login, player directory or matchmaking route**.

## Steps

1. Start the lobby in a **source-root terminal**:

```powershell
$env:LOBBY_PORT = '3000'
npm run start:lobby
```

2. In another source-root terminal:

```powershell
Invoke-RestMethod 'http://127.0.0.1:3000/livez'
Invoke-RestMethod 'http://127.0.0.1:3000/healthz'
curl.exe --silent --output NUL --write-out "%{http_code}" 'http://127.0.0.1:3000/matchmaking'
```

Expect `ok` / `lobby-api` from both probes under default local settings, then
`404`. A health response does not authenticate anyone or allocate a game.
The lobby binds all interfaces; keep the development machine's inbound access
restricted. This is not permission to expose the endpoint publicly.

3. Trace endpoint ownership:

```powershell
Get-Content .\apps\lobby-api\src\index.ts
Get-ChildItem .\packages\server-runtime\src
```

`/livez` is shared-runtime process liveness. `/healthz` is readiness, including
TLS validity when opt-in reload is configured. Both use the same listener.
The default listener is HTTP; optional paired PEM configuration selects HTTPS.

## Result / cleanup

Record paths/statuses without secrets or environment dumps. Stop the foreground
lobby with Ctrl+C. Do not invent executable `/login` or `/allocate` examples.
[Identity design](identity.en.html) · [Matchmaking design](matchmaking.en.html) ·
[Next: Lab 04](architecture.en.html).

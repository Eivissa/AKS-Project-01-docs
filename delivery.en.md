---
layout: default
title: "Lab 05 — Docker on your PC"
lang: en
---

[한국어](delivery.html) · [Curriculum](development.en.html)

# Lab 05 — Docker on your PC

**Goal:** validate local container configuration, optionally build/run it.
**Prerequisites:** authorized source, Lab 00, Docker CLI/Compose; a Linux engine
for execution. Stop manual servers using ports 3000/7654.
No registry push or cloud build is part of this lab.

## 1. Render without starting containers

Run in a fresh **source-root PowerShell**:

```powershell
docker compose version
docker compose config --no-interpolate
$env:GAME_JOIN_TOKEN = node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('hex'))"
docker compose config --quiet
```

The first render retains expressions. `--quiet` validates resolved configuration
without printing the generated token. **Do not run plain resolved `config`,
`config --environment` or container inspection dumps with credentials present.**
Expect two services with loopback-only published ports. Container wildcard bind
and production mode still require the runtime token.

## 2. Optional local build/run

Builds fetch base images, npm packages and OS updates: not air-gapped/offline.
If the Linux engine is unavailable, stop and record that limitation; do not
silently substitute a billable ACR build.

```powershell
docker version
docker compose build
docker compose up -d
docker compose ps
Invoke-RestMethod 'http://127.0.0.1:3000/healthz'
Invoke-RestMethod 'http://127.0.0.1:7654/healthz'
```

Expected: running lobby/game and `ok` probes. Inspect
`deploy\docker\server.Dockerfile`: build/runtime stages include `packages`,
production dependencies and non-root `USER node`. This is not a vulnerability
scan or proof of cluster pulls.

## 3. Cleanup / next

In the same source-root shell:

```powershell
docker compose down
Remove-Item Env:GAME_JOIN_TOKEN
```

Do not delete shared images/volumes indiscriminately. Godot export, browser
HTTPS/WSS, image digest/scan and AKS rollout are separate deliverables.
[Next: Lab 06 IaC](azure.en.html).

Official [Compose config](https://docs.docker.com/reference/cli/docker/compose/config/),
checked **2026-12-15**.

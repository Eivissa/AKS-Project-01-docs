---
layout: default
title: "Windows local setup and verification layers"
lang: en
---

# Windows local setup and verification layers

[한국어](local-development.html) · [Handbook](development.en.html)

Baseline: **2026-12-13**. Commands require **access to the original game repository**. Cloning this public documentation repository alone cannot run the game.

## Prerequisites and installation

Use Windows/PowerShell, Node.js **22.15 or later**, npm and the game source. Godot checks require a separate engine installation. Run commands at the project root.

```powershell
node --version
npm --version
npm ci
npm run typecheck
npm test
```

Before `npm ci`, check whether this project's Vite/esbuild development server is running. For file-lock errors, stop only the related terminal/process and retry; never kill all Node processes. Dependency installation does not prove gameplay.

## Smallest browser check

After `npm test` builds the project, use two PowerShell terminals at the project root:

```powershell
# Terminal 1
npm run start:game
```

```powershell
# Terminal 2
npm run dev:client
```

The default game URL is `ws://127.0.0.1:7654/`. Use Vite's reported UI address; default admitted Origins are `http://localhost:5173` and `http://127.0.0.1:5173`. If Vite selects another port, diagnose Origin mismatch instead of removing restrictions.

In a fresh default loopback shell, an allowed browser Origin works without a token. Existing environment variables can change this behavior; inspect them. A token-configured server requires matching credentials. Origin-less native access is not tokenless browser development.

Connect two tabs and check the same room, start, movement, scores, 60-second results and replay. Stop your own server terminal afterward.

## Godot has separate requirements

Replace this example with the actual installed executable; the path does not imply installation.

```powershell
$env:GODOT_EXECUTABLE = 'C:\Tools\Godot\Godot.exe'
npm run test:godot
Remove-Item Env:GODOT_EXECUTABLE
```

The test is written to launch a server and **two independent engine processes** on temporary loopback ports with temporary credentials, checking a real 60-second match, matching results and replay. Expect over a minute. Default headless execution is separate from visual/manual assessment.

## What each layer establishes

| Check | Establishes | Does not replace |
| --- | --- | --- |
| typecheck | TypeScript static checks | Runtime JSON validation |
| npm test | Workspace build and server/rule/admission regression | Godot, Docker or AKS execution |
| test:godot | Real engine integration | Exported application, remote certificates, usability |
| Container execution | Image/environment/non-root behavior | Real AKS placement or CSI |
| Allocated AKS match | That path and approved scenario | Public service, load or recovery |

Results of this publication task are recorded in the [documentation issue](https://github.com/Eivissa/AKS-Project-01-docs/issues/10). This chapter does not claim all reproduction commands were freshly executed.

## Asking AI for verification

Suggested prompt: “Run the smallest checks covering the changed behavior. Separate commands, outcomes and unavailable checks. Use temporary ports and clean up only processes you created.”

Locate failures in build, execution, Origin, credentials or rules. One screenshot—or a timeout mistaken for successful rejection—is not end-to-end evidence.

References checked **2026-12-13**: [Node.js test runner](https://nodejs.org/api/test.html), [Godot WebSocket](https://docs.godotengine.org/en/4.7/tutorials/networking/websocket.html).

[Godot](godot-client.en.html) · [Browser](browser-client.en.html) · [Remote troubleshooting](troubleshooting.en.html)

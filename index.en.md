---
layout: default
title: "lab-v1: build a multiplayer lab"
lang: en
---

[한국어](index.html)

# lab-v1: build a multiplayer lab

Follow the numbered labs; keep `main` as the original edition.
This site is documentation, **not a game endpoint or source distribution**.
Reading and diagram exercises need no source access. Execution requires an
authorized game-source checkout on branch `lab-v1`; the public docs repository
does not contain `apps`, `deploy`, `infra` or source tests.

**The Terraform addendum (2026-12-17)** requires separately reviewed source not
yet in source `lab-v1`. Check [Lab 06-T prerequisites](terraform.en.html) first.

## Learning path

| Lab | Do this | Observable outcome |
| --- | --- | --- |
| 00 | [Local setup](local-development.en.html) | Build and test the source |
| 01 | [Server](game-server.en.html) · [rules](game-design.en.html) | A server-authoritative 60-second match |
| 02 | [Browser](browser-client.en.html) · [protocol](game-networking.en.html) | Two tabs share state |
| 03 | [Godot](godot-client.en.html) · [lobby](lobby-api.en.html) | Native clients; separate health API |
| 04 | [Architecture](architecture.en.html) · [interactive diagrams](architecture-diagrams.en.html) | Trace traffic and trust boundaries |
| 05 | [Docker](delivery.en.html) | Render locally; optionally run containers |
| 06 | [Azure IaC](azure.en.html) | Compile/render offline; stop at approval gate |
| 06-T | [Terraform new environment](terraform.en.html) | Backend-disabled checks and ten mock plans; stop before live deployment |
| 07 | [Operations](operations.en.html) · [security](security.en.html) | Check health and rejection behavior |
| 08 | [CI/CD](cicd.en.html) · [publication](publishing.en.html) | Separate checks from deployment |

Use the [full curriculum](development.en.html) for design exercises and diagnostics.

## What exists / what does not

Node.js/TypeScript owns one in-memory room: 2–8 players, coins, scores and
60-second matches. Godot 4.7/GDScript and the retained browser test client use
TCP WebSocket/JSON, not UDP or Godot RPC. Lobby exposes health, not login.
Account identity, automatic matchmaking and durable results are **design exercises**.
Optional local TLS/draining code is not proof of remote WSS or production safety.

Source/reference review: **2026-12-15**. No Azure changes are authorized by these
labs. Commands below are reader exercises, not a claim they ran on your machine.
[Progress and acceptance](wbs.en.html).

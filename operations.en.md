---
layout: default
title: "Lab 07 — health and match lifecycle"
lang: en
---

[한국어](operations.html) · [Curriculum](development.en.html)

# Lab 07 — health and match lifecycle

**Goal:** distinguish responsive process, ready service and working game.
**Prerequisites:** [Lab 00](local-development.en.html) game and
[Lab 03 lobby](lobby-api.en.html), local source-root PowerShell.

## Steps

1. Probe both local processes:

```powershell
foreach ($port in @(3000,7654)) {
    foreach ($path in @('livez','healthz')) {
        Invoke-RestMethod "http://127.0.0.1:$port/$path"
    }
}
```

Default local expectation: all return `ok`. `/livez` means the process responds;
`/healthz` reflects readiness. Neither proves clients can authenticate/play.
With TLS reload, expired active certificates can block readiness/new joins while
existing WSS survives; new clients still enforce TLS trust.

2. Play the [two-tab match](browser-client.en.html). During play, try a third
   join: expect rejection. After results, verify replay; disconnect everyone and
   reconnect to confirm room reset.
3. Run focused local lifecycle regressions after the Lab 00 build:

```powershell
node --test --test-name-pattern="opt-in drain|idle drain|drain deadline" tests\smoke.test.mjs
```

Expect selected cases to pass; they use mock SDK/timing controls, not real
Agones/Linux signals or cluster deletion.

## Operator checklist — design, not an apply instruction

- Default `GAME_DRAIN_ENABLED` is off. Opt-in draining blocks joins/starts/replays,
  keeps active play/Health, waits at most 70 seconds, then bounded SDK shutdown.
- With Agones and draining enabled, starting requires observed **Allocated**;
  the server does not allocate itself. A TLS eligibility label is asynchronous,
  not atomic allocation exclusion or withdrawal.
- Before rollout/scale-down, inspect active matches, previous image digest,
  configuration/Secret versions and approved grace/rollback path.
- PDB cannot guarantee survival of node failure/forced deletion. In-memory state
  and best-effort result delivery are not durable recovery.

## Cleanup / next

Close your clients and Ctrl+C your local servers. No cluster termination or
allocation is authorized. [Security exercise](security.en.html) ·
[Next: Lab 08](cicd.en.html).

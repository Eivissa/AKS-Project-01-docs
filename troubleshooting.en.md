---
layout: default
title: "Reference lab — isolate a connection failure"
lang: en
---

[한국어](troubleshooting.html) · [Curriculum](development.en.html)

# Reference lab — isolate a connection failure

**Goal:** test one layer at a time without bypassing security.
**Prerequisites:** a local Lab 00 server. Remote diagnostics require separately
approved operator access and target metadata; no public resource names are supplied.

## 1. Local process → port → HTTP

In **local PowerShell**:

```powershell
Get-NetTCPConnection -LocalPort 7654 -State Listen
Test-NetConnection 127.0.0.1 -Port 7654
Invoke-RestMethod 'http://127.0.0.1:7654/healthz'
```

Expect a listener, TCP success and `ok`. No listener: check your foreground
server. Port occupied: identify its PID/path before stopping anything.
HTTP 503: inspect readiness/capacity/match state, not just routing.

## 2. DNS → route → TLS → authorization

Only for an **approved remote diagnostic target**:

```powershell
$hostName = Read-Host 'Approved endpoint DNS name only'
$port = [int](Read-Host 'Approved TCP port')
Get-DnsClientNrptPolicy -Effective
Resolve-DnsName $hostName
Test-NetConnection $hostName -Port $port
```

Inspect locally; do not publish raw NRPT, DNS or account output.
VPN connected does not prove DNS selection. Correct DNS does not prove a route;
TCP success does not prove certificate trust or API authorization.
NRPT may affect OS DNS clients differently from explicit DNS-server tools.
Do not delete global NRPT rules or reopen private services to solve a lab failure.

## 3. Classify the symptom

| Symptom | Next check |
| --- | --- |
| Browser WebSocket fails | Exact Origin, actual Vite port, WS/WSS, token mode |
| Native 401 | Runtime token inherited by both processes |
| 403 | Origin value, not account login |
| 503 | Readiness, room full/running, draining |
| Certificate failure | Hostname, CA trust, validity; never disable validation |
| `npm ci` EPERM | This checkout's Vite/esbuild lock; stop only its process |

## Result / cleanup

Record layer, expected/actual and next hypothesis; redact secrets/identifiers.
Stop your local server, retain organization-managed VPN/DNS configuration.
[Operations](operations.en.html) · [Security](security.en.html).

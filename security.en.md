---
layout: default
title: "Lab 07 exercise — admission boundaries"
lang: en
---

[한국어](security.html) · [Lab 07](operations.en.html)

# Lab 07 exercise — admission boundaries

**Goal:** verify expected rejection without weakening protections.
**Prerequisites:** authorized source, Lab 00 build. Read source `SECURITY.md`
before connection/deployment changes. This is a private-test prototype, not a
production security certification.

## Steps

1. In **source-root PowerShell**, review and run the existing local safeguards:

```powershell
Get-Content .\apps\game-server\src\security.ts
node --test --test-name-pattern="origins are rejected|configured token|message floods|unsafe admission" tests\smoke.test.mjs
```

2. Compare observed outcomes against the contract:

| Case | Expected |
| --- | --- |
| Foreign/null browser Origin | 403 |
| Missing/wrong configured token; native without configured token | 401 |
| Full room / running match | 503 |
| Invalid movement or score submission | Error; no authoritative overwrite |
| Flood/oversized frames | Abusive connection removed, other players preserved |

The browser may report only a generic WebSocket failure; server/test statuses
are more precise. Never log credentials to diagnose it.

3. Explain these three modes: token-free **loopback browser** development,
   token-required native/container/private test, and remote certificate-validated
   **WSS** plus exact browser Origin.

## Keep these boundaries

Origin is not account authentication. The current random shared token has no
per-user identity, expiry or single-use replay prevention. Native uses runtime
Authorization; browser uses a token subprotocol, never a URL query. Do not copy
handshake credentials to traces/issues.

TLS does not authorize users. Optional PEM reload/eligibility/drain do not
implement CA issuance, automatic allocation, durable recovery or all failure
protection. Node hostPorts need separate routing/firewall review; HTTP Ingress
and Pod NetworkPolicy alone are insufficient evidence.

## Result / cleanup

Selected local tests should pass and clean their child processes. Record case
names/statuses, not tokens. Clear any credentials from your lab shell and stop
manual servers. No live scan or cloud change occurred.
[Identity design](identity.en.html) · [Next: Lab 08](cicd.en.html).

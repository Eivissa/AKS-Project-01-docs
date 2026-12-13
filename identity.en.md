---
layout: default
title: "User identity, sessions and join tickets"
lang: en
---

# User identity, sessions and join tickets

[한국어](identity.html) · [Handbook](development.en.html)

Baseline: **2026-12-13**. **User login, sessions and single-use tickets are unimplemented design work.** Restricted AKS verification was prioritized first.

## Four different questions

| Concept | Question | Verification |
| --- | --- | --- |
| Authentication | Which account? | Provider response or password validation |
| Authorization | What may this user do? | Blocks, roles, admission policy |
| Service session | How is login maintained? | Expiry, revocation, secure storage |
| Join ticket | May this user enter this match/server now? | Target, expiry, single consumption |

Google user login, Entra operator login and GitHub Actions Azure OIDC are separate trust relationships. Configuring one does not implement the others.

## What the shared token actually provides

Today's private-test shared credential has format/value validation, but no per-user account, automatic expiry, server audience or replay prevention. A holder can occupy multiple slots. It is not production user authentication.

Origin restricts browser request origins, not user identity. VPN routing/operator access does not issue game sessions either.

## If external login is added

1. Choose platforms/provider and verify real application, redirect and consent requirements.
2. Use a supported browser/native flow; do not transplant a web example unchanged into native Godot.
3. Validate signature, issuer, audience and expiry on the backend, rather than trusting a submitted email.
4. Map the provider's stable identifier to internal accounts and define linking, deletion and recovery.
5. Issue service sessions and test storage, expiry, revocation and request limits.

Google is an evaluated option, not a completed integration. Account authentication is not real-name/age verification or comprehensive anti-cheat.

## Tickets are another implementation

A future ticket needs user identity, match/server audience, expiry, unique identifier and verifiable issuance. Consumption must be atomic so concurrent replay admits only once. Choosing JWT syntax does not supply these guarantees.

Define cancellation, server reassignment, reconnects, clock skew, consumed tickets and key rotation. Do not treat a provider ID token as an unlimited game admission credential.

## AI collaboration and acceptance

Suggested prompt: “Separate operator, user and CI identity. State what the shared token does not provide. Split provider verification, sessions and single-use tickets into independently testable work.”

Acceptance requires actual checks for wrong issuer/audience, expiry, revocation, replay, concurrent consumption and blocked accounts—not only successful login. This article did not implement them or configure a provider console.

Official reference checked **2026-12-13**: [Server verification of Google ID tokens](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token). Its web flow is not automatically a native flow.

[Lobby](lobby-api.en.html) · [Allocation](matchmaking.en.html) · [Secrets/TLS](security.en.html)

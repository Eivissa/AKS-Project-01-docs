---
layout: default
title: "DESIGN exercise — identity and join tickets"
lang: en
---

[한국어](identity.html) · [Curriculum](development.en.html)

# DESIGN exercise — identity and join tickets

**Goal:** specify the missing authentication boundary.
**Prerequisites:** [security](security.en.html), [lobby](lobby-api.en.html).
**Not implemented:** account login, sessions and expiring/single-use join tickets.
No provider console or cloud resources are needed for this exercise.

## Steps

1. List what exists: random private-test shared admission token, exact browser
   Origin and server-generated socket ID. None establishes a user account.
2. Draft a ticket contract in your own design notes. This JSON is **illustrative
   schema data, not a valid token or implemented API request**:

```json
{
  "subject": "<authenticated-player-id>",
  "matchId": "<server-issued-match-id>",
  "audience": "<allocated-server-id>",
  "expiresAt": "<short-lived-expiry>",
  "nonce": "<single-use-id>"
}
```

3. Assign owners: identity provider proves login; lobby validates session and
   allocation; server verifies ticket signature, audience, expiry and nonce.
   Never give clients Kubernetes allocation credentials.
4. Define negative acceptance cases:

| Case | Required future behavior |
| --- | --- |
| Expired/wrong-audience ticket | Reject before joining |
| Same ticket used twice | Reject replay atomically |
| Session expires | Explicit renewal/re-authentication policy |
| Signing key rotates | Bounded overlap; no hardcoded client secret |
| Browser Origin allowed but no identity | Still not authenticated |

## Expected result / cleanup

A reviewed contract and failure matrix, **not working login**. Decide signing-key
storage, trusted time, nonce persistence and outage policy before implementation.
Do not paste real tokens into examples or public issues. This exercise creates no
accounts/resources to clean up.
[Next: matchmaking design](matchmaking.en.html).

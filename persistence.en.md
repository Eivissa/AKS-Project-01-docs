---
layout: default
title: "DESIGN exercise — durable results"
lang: en
---

[한국어](persistence.html) · [Curriculum](development.en.html)

# DESIGN exercise — durable results

**Goal:** define a result write that survives retries and process loss.
**Prerequisites:** [game rules](game-design.en.html), [matchmaking design](matchmaking.en.html).
**Not implemented:** database, result API, migrations, backup or reconnect recovery.
Current room/results exist only in process memory.

## Steps

1. Play locally, note results, then stop your server. Restart: there is no durable
   result lookup. Do not perform this destructive demonstration on shared/live
   matches.
2. Draft a record shape, not an implemented request:

```json
{
  "matchId": "<server-issued-id>",
  "schemaVersion": 1,
  "completedAt": "<server-time>",
  "results": [
    {"playerId": "<authenticated-player-id>", "score": 0}
  ]
}
```

3. Assign the **server**, not client-submitted scores, as result authority.
   Choose an idempotency key (for example match ID), uniqueness constraint,
   transactional write and conflict policy.
4. Define the tests before selecting storage:

| Exercise | Required future observation |
| --- | --- |
| Same write twice | One logical result |
| Same ID, different scores | Explicit conflict, not silent overwrite |
| Storage unavailable | Bounded retry and visible failure |
| Crash after commit before acknowledgement | Safe retry |
| Restore backup | Measured recovery/data-loss objectives |

## Expected result / cleanup

A schema plus failure/recovery acceptance matrix. Specify privacy/retention,
access controls, migrations and deletion rules. Best-effort WebSocket delivery
and graceful drain do not prove durable persistence.
Stop your local demonstration server; no database was created to delete.
[Operations](operations.en.html) · [Return to curriculum](development.en.html).

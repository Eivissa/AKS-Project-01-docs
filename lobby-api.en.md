---
layout: default
title: "Lobby API and service boundaries"
lang: en
---

# Lobby API and service boundaries

[한국어](lobby-api.html) · [Handbook](development.en.html)

Baseline: **2026-12-13**. The lobby currently provides **health checks**; extensions below are design work.

## Why separate lobby and game servers?

A game server repeatedly calculates one match. A future lobby can connect sessions, queues, room requests, allocation and admission. Accounts and permanent results should not depend on a process recreated for individual matches.

Today the implementation provides `GET /healthz` and errors for unknown routes. A running lobby container does not establish implemented login or matchmaking.

## Current versus future

| Area | Today | Required extension |
| --- | --- | --- |
| Health | Health endpoint | Define readiness and dependency semantics |
| Users | None | Provider verification, accounts, sessions |
| Matching | None | Queue, cancellation, duplicates, exhaustion |
| Allocation | No automatic API | Restricted backend permissions and result handling |
| Admission credentials | No per-user issuance | Match-bound, expiring, single-use tickets |

A future path is **validate session → queue/room request → allocate → issue ticket → connect**. This is not a list of callable current endpoints.

## Questions before adding APIs

Where are unauthenticated requests rejected? Can retries create duplicate rooms? Who releases capacity when cancellation races allocation? Provide stable failure categories without disclosing internal credentials, Kubernetes access or sensitive errors.

A requested room and a reserved GameServer are distinct. No ready capacity requires an explicit waiting/retry/failure policy, not HTTP 200 disguising failure.

## Security and operations

Separate lobby, game Pod, operator and CI identities. Never give clients Kubernetes access. A health-only container does not need speculative future allocation privileges.

More replicas do not automatically share an in-memory queue. Login and matchmaking require explicit state, concurrency, restart and consistency design.

## AI collaboration and acceptance

Suggested prompt: “Inspect the actual lobby routes first. Split login and matching into separate work. Design duplicate, cancellation and capacity-exhaustion responses and tests without claiming implementation.”

Current regression tests cover health and unknown routes. Future features require contract, authorization-rejection, concurrency, recovery and real-allocation tests.

External reference checked **2026-12-13**: [Agones GameServerAllocation](https://agones.dev/site/docs/reference/gameserverallocation/). Product capabilities are not this lobby's implementation.

[Identity/tickets](identity.en.html) · [Matching/allocation](matchmaking.en.html) · [Persistence](persistence.en.html)

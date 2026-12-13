---
layout: default
title: "Lobby API and service boundaries"
lang: en
---

# Lobby API and service boundaries

[한국어](lobby-api.html) · [Handbook](development.en.html)

A game lobby usually means choosing a room and waiting for other players. Here the API currently has only `GET /healthz`. Login and matching have not been attached yet.

## Why separate lobby and game servers?

A game server repeatedly calculates one match. The lobby is where sessions, queues, room requests, allocation and admission will meet, without tying accounts and permanent results to a disposable match process.

For now, health and unknown-route responses provide a small HTTP service whose delivery path can be checked before adding the rest.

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

Current tests cover health and unknown routes. New features will need contract, authorization-rejection, duplicate/cancellation, exhaustion, concurrency, recovery and real-allocation checks.

Reference: [Agones GameServerAllocation](https://agones.dev/site/docs/reference/gameserverallocation/), checked **2026-12-13**.

[Identity/tickets](identity.en.html) · [Matching/allocation](matchmaking.en.html) · [Persistence](persistence.en.html)

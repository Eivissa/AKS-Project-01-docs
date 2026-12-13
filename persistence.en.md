---
layout: default
title: "Game data, durable results and recovery"
lang: en
---

# Game data, durable results and recovery

[한국어](persistence.html) · [Handbook](development.en.html)

The server currently holds a match in memory. Results appear on screen, but there is no match history to query after a restart. A database and durable results are still future work.

## Different lifetimes need different treatment

Positions and remaining time change frequently. Accounts, final results and audit records must outlive a match process. Showing results, logging them and reading them back from a database have different acceptance criteria.

Restarting today's process loses match state. Additional replicas or containers do not automatically replicate or recover it.

## Data categories

| Data | Lifetime | Boundary to design |
| --- | --- | --- |
| Input/current positions | During a short match | Authority, expiry, reconnect policy |
| Accounts/provider links | Across matches | Internal IDs, permissions, deletion/retention |
| Final results | After a match | Match ID, players, scores/winners, rules version |
| Operational events | Defined retention | Correlation, redaction, query permissions |

This is requirements classification, not an existing schema. PostgreSQL or another product has not been selected, provisioned or migrated by this article.

## Applying a result exactly once

A result might be stored just before its response is lost, prompting a retry. Match IDs need to identify that duplicate so a win is not counted twice. The same result should apply once; a different result with the same ID should surface a conflict.

Use the chosen store's atomic mechanisms, such as transactions and uniqueness constraints, and authorize authoritative game servers—not submitted client scores. Define whether failed persistence must block retirement or match completion.

## Recovery and privacy

Test restored result queries, deduplication and permissions, not just backup configuration. Define RPO/RTO, retention/deletion and cost; avoid credentials or unnecessary personal data in logs.

Leaderboards, history, rewards and payments depend on authoritative results and abuse policy. The prototype score UI does not implement them.

Once implemented, this needs real writes/reads, single application of retries, conflict and concurrent-submission checks, failed writes, interrupted recovery and backup restoration. Persistence and recovery tests have not been run yet.

Concept reference checked **2026-12-13**: [PostgreSQL transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html), not an adoption decision.

[Server authority](game-server.en.html) · [Lobby](lobby-api.en.html) · [Operations/recovery](operations.en.html)

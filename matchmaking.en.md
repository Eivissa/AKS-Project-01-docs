---
layout: default
title: "DESIGN exercise — matchmaking"
lang: en
---

[한국어](matchmaking.html) · [Curriculum](development.en.html)

# DESIGN exercise — matchmaking

**Goal:** design a bounded, authenticated allocation flow.
**Prerequisites:** [identity exercise](identity.en.html), [architecture](architecture.en.html).
**Not implemented:** a queue, automatic matchmaking or lobby allocation route.
Manual connection and SDK Ready/Health do not implement these features.

## Steps

1. Draw responsibilities: authenticated request → lobby/matchmaker → Agones
   allocation → endpoint + scoped ticket → game admission.
2. Inspect the example **without sending it** in authorized source-root PowerShell:

```powershell
Get-Content .\deploy\agones\allocation.example.yaml
Get-Content .\deploy\agones-aks-tls\allocation.example.yaml
```

No source access? Use the contract below instead. Do not `kubectl create` these
examples; allocation changes live state and consumes ready capacity.
3. Specify states and limits:

```text
requested -> authenticated -> allocating -> allocated -> joined
                    |              |
                 rejected       timed-out -> bounded retry / cancel
```

4. Define idempotency for retried requests, cancellation ownership, timeout,
   ready-capacity exhaustion and retirement of allocated-but-empty servers.

## Expected result

| Failure | Required design decision |
| --- | --- |
| Duplicate request | Return same match or safely reject; no orphan allocations |
| No Ready capacity | Bounded wait/error; never promise instant nodes |
| Response lost after allocation | Reconcile by request/match identity |
| Expired ticket / wrong endpoint | Reject and resolve safely |
| TLS-ready label stale | Admission stays fail-closed; label is not atomic exclusion |

FleetAutoscaler maintains ready servers; Cluster Autoscaler adds node capacity.
Neither is an implemented player queue. Keep least-privilege allocation rights
server-side, never in Godot/browser builds.

## Cleanup / next

Produce a state/failure matrix, not a running matchmaker. No allocation was
performed and no GameServer should be deleted as exercise cleanup.
[Next: persistence design](persistence.en.html) · [Return to labs](development.en.html).

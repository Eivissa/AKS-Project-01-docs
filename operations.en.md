---
layout: default
title: "Observability, incidents, maintenance and cost"
lang: en
---

# Observability, incidents, maintenance and cost

[한국어](operations.html) · [Handbook](development.en.html)

Baseline: **2026-12-13**. Operating guidance, not newly executed monitoring, load, recovery or billing verification.

## What to observe

| Layer | Signals | Interpretation limit |
| --- | --- | --- |
| Game | Start/end/results, players, active matches | Current health has no match/connection counts |
| Connections | Rejection codes/reasons, closure, latency | Timeout is not authentication rejection |
| Agones | Ready/Allocated, failures, buffer | State is not actual match count |
| Kubernetes | Pending, restarts, events, placement | Replicas do not guarantee node separation |
| Azure | Identity, network, pulls, CSI, ingestion | Configuration is not successful operation |

Current startup logs are not sufficient structured evidence for independently verifying every final score, winner and match end. User observation across two windows differs from independent server result measurement.

## Incident sequence

Record symptoms and impact, then last changes, image/configuration versions and relevant events. Separate DNS/TCP/TLS/permissions, pulls, Pod admission, CSI and application behavior. Do not collect secrets, raw sensitive headers or unnecessary personal data.

Healthy control planes/Pods can coexist with failed gameplay. Conversely, expected policy rejection should not trigger removal of protections. Recheck success and intended rejection after recovery.

## Maintenance and match protection

The operating procedure calls for periodic AKS patch/node-image/Agones compatibility review and approved maintenance windows—not an installed scheduler. Assess urgent security notices immediately.

Block new allocation/admission and establish zero active matches and connections on affected servers. Automatic draining is incomplete: Ready/Allocated, elapsed match duration and health do not prove emptiness. PDBs cannot prevent all scaling, forced shutdown or failures.

## Cost categories

Review node compute/disks, registry/builds, egress/public IPs, VPN/Private Resolver/Private Endpoint, log ingestion/retention and Key Vault operations. Future databases add costs. Always-on connectivity can matter even for a small game.

Region, SKU, lifetime, taxes and volume vary; this is neither a quote nor an account billing audit. **Budgets alert rather than automatically cap spend; stopping AKS is not deletion or zero cost.** Distinguish public Pages from Actions usage in the private source repository.

## Teardown and restoration

Use an actual, separately approved inventory to remove consumers, workloads, cluster extensions and infrastructure in order. Decide image/log/backup retention and recovery policy. Do not default to deleting an entire resource group.

Recheck retained disks, IPs, registry/log resources and delayed charges. Backup/soft-delete configuration does not establish immediate erasure or successful recovery; test restored access, data and connectivity.

## AI collaboration and operational acceptance

Suggested prompt: “Separate known evidence from unknowns. Prepare active-match, rollback, residual-cost and restore checks. Do not change or delete resources before separate approval.”

Production gates include measured concurrent rooms/latency/load, alert delivery, node failure, result recovery, credential rotation and empty-server updates. Website publication does not satisfy those gates.

References checked **2026-12-13**: [Azure Monitor for Kubernetes](https://learn.microsoft.com/en-us/azure/azure-monitor/containers/kubernetes-monitoring-overview), [AKS cost optimization](https://learn.microsoft.com/en-us/azure/aks/best-practices-cost), [budget/alert behavior](https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets).

[Lifecycle](matchmaking.en.html) · [Data recovery](persistence.en.html) · [Security](security.en.html)

---
layout: default
title: The Azure journey
lang: en
---

[한국어](azure.html) · [Overview](index.en.html)

# The Azure journey

Written and official references checked: **2026-12-13**.
This article explains the project's sequence and verification gates, not a
claim that every feature is complete or a live cluster query. Actual subscriptions,
resource names, addresses, permissions and operational logs are not published.

## Configuration proceeds through user approval

AI helps identify resources, dependencies, supported combinations and commands,
and interpret outcomes. The user approves subscription, region, cost, boundaries
and each write scope. “Continue” is not unlimited resource-change authorization.

Local game → image → infrastructure → access → secrets → Agones → workloads →
restricted match → remote TLS → full service are different deliverables.
Some preparation can overlap, but execution has dependencies: actual pulls need
both a provisioned ACR and a published image.

## 1. Fix target, cost and support boundaries

Check subscription, region, permissions, quotas, SKUs, node OS/architecture and
the AKS/Agones support intersection. Separate operator/game access; design
system/game pools, address ranges, registry, identities, secrets, logs and budgets.
Dated estimates are not spending caps.

Inspect organizational policies and existing resources read-only. Successful
metadata lookup does not prove capacity, effective authorization, policy or login.

## 2. Validate IaC and what-if before applying

Check Bicep syntax/lint, parameters and offline tests, then review what-if against
the actual scope. Stop for unexpected deletion, privilege expansion or network
changes. Apply only after separate scope/cost approval.

Static checks and what-if do not guarantee provisioning, policy, capacity or
data access. Do not blindly rerun first-provisioning procedures against an
existing environment; change only the reviewed incremental scope.

## 3. Separate foundation from private operator access

AKS, ACR, identities and networking do not guarantee the operator can reach a
restricted Key Vault. The project used separately approved private connectivity,
P2S VPN and a DNS resolver path, with the user importing a profile and signing
in through the official client.

Check domain NRPT, private answers, routing, TLS and API permissions in sequence.
Do not reopen public access or bypass organizational policy. See the
[diagnostic case](troubleshooting.en.html).

## 4. Supply secrets and images

Generate/store secrets without console, argument or file disclosure; constrain
reads to the necessary individual secret. Prepare Pod identity/CSI, but verify
real mounts when workloads run.

Build reviewed source snapshots and track immutable digests. Records include an
approved ACR remote build when the local Linux engine was unavailable—not proof
of local Docker execution. See [images](delivery.en.html) and [secrets](security.en.html).

## 5. Apply Pod policy before installing Agones

Check pinned charts/values/images against cluster compatibility. Verify system
controller/game placement and CSI components on intended nodes.

Do not solve Dynamic hostPort versus baseline policy by broadly permitting
everything. Apply constrained port/non-root/no-escalation compensating policy
before the exception namespace is used. Fail-open policy or broad hostNetwork/root
exceptions are not the goal.

## 6. Apply workloads and inspect actual Pods

Rendering/server dry-run does not establish pulls, generated Pod admission or
CSI. After approval, apply pinned image/Secret versions and verify separately:

- Actual pools, runtime user, root filesystem and privileges.
- Pulls, CSI mount/synchronization and intended Secret version.
- Lobby health, GameServer Ready/SDK Health and events.
- Allowed Pods and rejected unsafe variants. Earlier structural failure does
  not exercise the intended policy.

Multiple replicas on one node do not establish node-failure tolerance.

## 7. Test allocation, admission and a bounded match

A separately approved allocation with a loopback-only tunnel tests a path
without exposing Internet ingress. Verify missing/wrong tokens with real
responses such as HTTP 401, not timeouts. Connect two Godot windows with valid
credentials and check shared room/play.

Reviewed operational records include real workloads/CSI, tunneled health/401
checks, two Godot windows, a server match-start record and user-observed result
screens. This is **record review**, not independent re-execution for this
documentation task. Independent server measurement of final scores, winners,
completion and exact elapsed time remains a limitation.

If approval excludes replay, do not run a general automated test that includes it.
Clean up your clients/tunnel and handle an allocated server through separately
approved empty-server retirement: match completion does not imply automatic
cleanup.

## 8. Remote TLS and full service remain separate gates

Remote access needs WSS, certificate/name validation, renewal and blocked plaintext
bypasses. Browser delivery also needs HTTPS and exact Origin tests. Tunnel
gameplay does not demonstrate this path.

Then verify user login/sessions, single-use tickets, automatic allocation,
durable results, match-aware shutdown, load, node failure, recovery and cost.
See [operations](operations.en.html).

## AI request pattern and limits

Suggested prompt: “List prerequisites, expected changes, success/failure evidence
and approval scope for this stage. Do not substitute dry-run, Ready, allocation,
gameplay or remote WSS for each other.”

This documentation pipeline does not sign into Azure or create resources.
Recheck actual subscription, commands, prices and state before execution.
Website HTTPS is not game-server WSS.

## Official references

- [AKS introduction](https://learn.microsoft.com/en-us/azure/aks/what-is-aks)
- [Agones documentation](https://agones.dev/site/docs/overview/)
- [Azure VPN Client DNS and NRPT settings](https://learn.microsoft.com/en-us/azure/vpn-gateway/azure-vpn-client-optional-configurations)
- [Bicep what-if](https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/deploy-what-if)
- [AKS Key Vault CSI](https://learn.microsoft.com/en-us/azure/aks/csi-secrets-store-driver)
- [GameServerAllocation](https://agones.dev/site/docs/reference/gameserverallocation/)

[Handbook](development.en.html) · [AI collaboration](ai-collaboration.en.html) · [Public WBS](wbs.en.html)

---
layout: default
title: The Azure journey
lang: en
---

[한국어](azure.html) · [Overview](index.en.html)

# The Azure journey

After the local game came the move to Azure. Uploading an image was only part
of it: nodes, a registry, networking, identities and secret access had to line up.

## Decide what changes before running the command

AI helped connect resources, dependencies, supported combinations, commands and
their results. Actual changes followed checks and approval of the subscription,
region, cost and scope. Asking about the next step was different from authorizing it.

The work spans game code, images, infrastructure, access, secrets, Agones,
workloads, restricted gameplay and remote TLS. This is not a list of completed
features. Some preparation overlaps, but real pulls, for example, require both
ACR and a published image.

## 1. Fix target, cost and support boundaries

Check subscription, region, permissions, quotas, SKUs, node OS/architecture and
the AKS/Agones support intersection. Separate operator/game access; design
system/game pools, address ranges, registry, identities, secrets, logs and budgets.
Dated estimates are not spending caps.

Inspect organizational policies and existing resources read-only. Successful
metadata lookup does not prove capacity, effective authorization, policy or login.

## 2. Validate IaC and what-if before applying

**Added 2026-12-17:** a separate [Terraform new-environment path](terraform.en.html)
covers AzAPI-based AKS/ACR, private Vault/P2S/DNS, monitoring and ten mock-plan cases.
At this check it is a local working change, not migration or replacement of Bicep infrastructure.
Backend-disabled init, validate and mock tests precede separately approved live
planning, full-plan review and approval of the exact saved plan for apply.
No live Azure plan/apply was performed. The steps below describe the existing Bicep path.

Check Bicep syntax/lint, parameters and offline tests, then review what-if against
the actual scope. Stop for unexpected deletion, privilege expansion or network
changes. Apply only after separate scope/cost approval.

Static checks and what-if do not guarantee provisioning, policy, capacity or
data access. Do not blindly rerun first-provisioning procedures against an
existing environment; change only the reviewed incremental scope.

Automation still separates checks from application. The
[infrastructure CI/CD sequence](cicd.en.html), documented on **2026-12-14**,
starts with credential-free PR checks, then planned changes, human approval,
incremental apply, acceptance and drift inspection. Existing Bicep and manual
deployment records do not establish an automated infrastructure pipeline.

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

The match test was limited to one approved allocation and a loopback-only tunnel,
without Internet ingress. Missing/wrong tokens returned HTTP 401; valid
credentials allowed two Godot windows to share the room and match.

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

This account uses code, work records and references from **2026-12-13**, with
actual subscriptions, resource names, addresses, permissions and raw logs left
out. It is not a current cluster query; recheck targets, commands, prices and
state before another run. Publishing these docs does not change Azure, and the
website's HTTPS is separate from game WSS.

## Official references

- [AKS introduction](https://learn.microsoft.com/en-us/azure/aks/what-is-aks)
- [Agones documentation](https://agones.dev/site/docs/overview/)
- [Azure VPN Client DNS and NRPT settings](https://learn.microsoft.com/en-us/azure/vpn-gateway/azure-vpn-client-optional-configurations)
- [Bicep what-if](https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/deploy-what-if)
- [AKS Key Vault CSI](https://learn.microsoft.com/en-us/azure/aks/csi-secrets-store-driver)
- [GameServerAllocation](https://agones.dev/site/docs/reference/gameserverallocation/)

[Handbook](development.en.html) · [AI collaboration](ai-collaboration.en.html) · [Public WBS](wbs.en.html)

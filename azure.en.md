---
layout: default
title: "Lab 06 — offline Azure and AKS preparation"
lang: en
---

[한국어](azure.html) · [Curriculum](development.en.html)

# Lab 06 — offline Azure and AKS preparation

**Goal:** compile IaC and render manifests **without cloud writes**.
**Prerequisites:** authorized source; installed Bicep CLI and kubectl.
Compilation/rendering needs no Azure account or cluster. Tools must already be
installed; dependency downloads may require Internet.

**Added 2026-12-17:** the steps below use the existing Bicep path.
[Lab 06-T](terraform.en.html) covers Terraform for a separate new environment:
prepare source → backend-disabled checks → mock plans → deployment approval gate.
It does not migrate Bicep resources. Manifest rendering and app-delivery gates
below remain separate even when choosing Terraform.

## 1. Compile templates locally

In **source-root PowerShell**, stdout avoids generated JSON files:

```powershell
bicep --version
bicep build .\infra\azure\main.bicep --stdout | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'Bicep compilation failed' }
bicep build .\infra\azure\vpn-private-access.bicep --stdout | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'VPN template compilation failed' }
```

Expect exit 0; review all warnings. Do not copy environment-specific defaults
from source helpers into public examples or reuse first-provisioning scripts
against an existing environment.

## 2. Render without applying

```powershell
kubectl kustomize .\deploy\kubernetes\aks-lobby
kubectl kustomize .\deploy\kubernetes\aks-policies
kubectl kustomize .\deploy\agones-aks
```

Expect YAML; `REPLACE_WITH_...` placeholders are intentional here, **not deployable
values**. Inspect separate lobby/game namespaces, image/Secret metadata and
the game TCP hostPort range `7000-7099` (container `7654`). Render is not API
schema validation, generated-Pod admission, scheduling, CSI or network acceptance.

For optional installed Go tooling:

```powershell
Push-Location .\tests\aks
try { go test -count=1 ./... } finally { Pop-Location }
```

Tests may download Go modules; they use offline fixtures/rendering, not a live
deployment. `Render-AksManifests.ps1` later requires approved immutable digests,
identity and Secret-version metadata; do not fabricate production inputs.

## 3. STOP — live access and changes need separate approval

Before any live query, approve subscription/tenant, region, cluster, access,
cost and scope. Only then may an authorized operator use read-only inspection:

```powershell
# Only in an already approved operator session/context.
kubectl config current-context
kubectl get nodes
kubectl get gameservers -n multiplayer
```

Do not share raw output. No `apply`, deployment creation, ACR build/push,
allocation, secret reads/writes or resource deletion is authorized here.
Future change gates: reviewed incremental plan/what-if → explicit cost/change
approval → policy before game namespace → Agones/workloads → actual acceptance →
approved teardown. What-if is a separate live planning step, not offline proof.

## Result / cleanup

Record local exit codes and remaining placeholders. No cloud resources were
created, so there is no cloud cleanup command. Never delete existing resources
as “lab cleanup”. [Next: Lab 07](operations.en.html).

Official references, **2026-12-15**:
[Bicep build](https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/bicep-cli#build),
[AKS quickstart](https://learn.microsoft.com/en-us/azure/aks/learn/quick-kubernetes-deploy-cli)
(reference only, do not run its deployment),
[Agones example](https://agones.dev/site/docs/getting-started/create-gameserver/)
(its UDP demo is not this TCP WebSocket game).

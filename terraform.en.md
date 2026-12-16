---
layout: default
title: "Lab 06-T — prepare a new Terraform environment"
lang: en
---

[한국어](terraform.html) · [Curriculum](development.en.html) · [Lab 06](azure.en.html)

# Lab 06-T — prepare a new Terraform environment

**Goal:** read a separate new-environment configuration and check it **without
Azure access or resource creation**. This is not migration of existing Bicep infrastructure.
**Prerequisites:** Windows/PowerShell, official Terraform **1.17.3** installed on PATH,
and an authorized source checkout containing the Terraform addition.

**Checked 2026-12-17:** the addition is a separate source change, not yet in source
`main` or `lab-v1`. Switching the documentation branch does not supply executable
files. Obtain that reviewed revision first; otherwise follow the reading exercise only.
The public documentation repository does not distribute executable source.

## 1. Identify what it creates

| Area | Configuration / separate work |
| --- | --- |
| Tools | Terraform `>=1.17.3, <1.18.0`, Microsoft `Azure/azapi` `2.14.0` |
| Foundation | Australia East AKS 1.36.6, two system nodes and one game node, Cilium overlay |
| Access | Entra AKS administration, operator `/32`, no node public IPs, ACR/user-assigned identities/scoped roles |
| Secrets/operations | Public-disabled Vault, Private Endpoint/DNS, Entra/OpenVPN P2S/DNS Resolver, node inbound restrictions |
| Monitoring | Container Insights DCR/association, four Log Analytics tables retained for 30 days |
| Separate | State storage, VPN app/permissions/client configuration, images/Agones/workloads/Secret values |

ACR and monitoring are not all private-only. VPN provides Vault operator access,
not game hostPort access. VMs, VPN Gateway and DNS Resolver incur idle costs too.
Recheck version/SKU/zone support, capacity and total costs before live planning.

**Expected outcome:** list “infrastructure configuration”, “game deployment” and
“live access acceptance” separately. Configuration files or passing tests alone
do not establish a running game.

## 2. Check a safe source checkout

In **game-source-root PowerShell** with the prerequisites above:

```powershell
if (-not (Test-Path .\infra\terraform\versions.tf) -or
    -not (Test-Path .\scripts\Test-Terraform.ps1)) {
    throw 'Obtain the reviewed Terraform source revision before continuing.'
}
terraform version
if ($LASTEXITCODE -ne 0) { throw 'Terraform CLI is unavailable.' }
```

Confirm CLI 1.17.3 and locked AzAPI 2.14.0. Do not arbitrarily update
`.terraform.lock.hcl`. Use a separate checkout without real tfvars, state or
an initialized backend; do not share `TF_DATA_DIR`.

## 3. Run backend-disabled checks

```powershell
.\scripts\Test-Terraform.ps1
```

The helper checks exit codes and runs this sequence:

```text
version → fmt -check -recursive
→ init -backend=false -input=false -lockfile=readonly
→ validate -no-color → test -no-color -test-directory=tests
```

**Expected:** successful format/validate, **10 passed, 0 failed**.
Tests use only `mock_provider "azapi"` and `command = plan`, requiring no Azure
credentials. Init may download the provider; this does not mean “no Internet”.

Beyond baseline topology, cases check rejection of unacknowledged scope,
overlapping CIDRs, the existing-environment prefix, malformed/public networks,
API wildcards, an excluded zone and a placeholder audience.
The helper **stops** on real variables, state, backend or shared data directory.
Use a separate clean checkout instead of deleting these inputs or bypassing the helper.

## 4. STOP — live deployment needs separate approval

This is a planning exercise. Do not execute it in this lab.

1. Review and approve the new environment's subscription/tenant, region,
   version/SKU/zone, CIDR overlaps, name collisions, permissions, VPN audience and costs.
2. Prepare a separately approved existing Azure Storage container for state.
   Require Entra authentication, least-scoped Blob permissions, restricted networking,
   locking and recovery. The `azurerm` backend describes **state storage**,
   not an AzureRM resource provider.
3. Prepare private inputs from the example variable/backend files.
   `deployment_scope_confirmed=false` is an acknowledgement guard, not authorization
   or an authentication barrier.
4. Obtain approval even for live planning. Review the entire create/update/delete/
   replace plan, roles and costs, then obtain separate apply approval for that exact
   saved plan. **Ordinary plan can contact Azure; saved-plan apply skips the prompt.**
5. After apply, separately verify nodes, CSI, roles, private Vault DNS/TLS, denied
   public access, P2S-to-node denial and logs.
   [Agones/game deployment](azure.en.html) remains a separate gate.

Do not directly apply this root to an existing environment. Migration requires a
separate inventory, matching configuration/import map, state backup/recovery,
stopped Bicep writes and a reviewed no-op plan. Keep one owner per ARM resource;
do not individually adopt AKS-managed internals. `prevent_destroy` on selected
major resources is not an Azure lock or protection for every change or active match.

## Result / cleanup

Record actual exit codes, ten test results and unverified items.
Keep state, plan/JSON, backend cache, real variables and tokens/PEM out of Git,
public issues and CI artifacts. Do not put tokens/PEM in Terraform inputs either.
No Azure resources were created, so no cloud deletion command is provided.
[Lab 06 manifest rendering](azure.en.html) · [Next: Lab 07](operations.en.html).

**Checked 2026-12-17:** the maintainer's local Windows helper passed fmt,
backend-disabled init, validate and 10/10 mocks. This does not establish execution
on the reader's PC, a real backend, Azure plan/import/apply/destroy or AKS/VPN acceptance.

Official references:
[Terraform install](https://developer.hashicorp.com/terraform/install) ·
[mock tests](https://developer.hashicorp.com/terraform/language/tests/mocking) ·
[Azure Blob backend](https://developer.hashicorp.com/terraform/language/backend/azurerm) ·
[plan behavior](https://developer.hashicorp.com/terraform/cli/commands/plan) ·
[Microsoft AzAPI](https://learn.microsoft.com/en-us/azure/developer/terraform/overview-azapi-provider).

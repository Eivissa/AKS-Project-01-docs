---
layout: default
title: "Prepare a new Azure environment with Terraform"
lang: en
---

[한국어](terraform.html) · [Azure journey](azure.en.html)

# Prepare a new Azure environment with Terraform

**The added Terraform path creates a separate new environment; existing Bicep infrastructure stays.**
It is not an existing-environment migration or a completed Terraform deployment.
**At the 2026-12-17 check, the configuration is a local working change, not a release merged into main.**
Before running commands, confirm the files below exist in your authorized source checkout.
The public documentation repository does not contain game or infrastructure source.

## 1. Configuration scope

| Area | Reviewed configuration |
| --- | --- |
| Tools | Terraform `>=1.17.3, <1.18.0`, Microsoft `Azure/azapi` pinned to `2.14.0` |
| Target | Australia East, AKS 1.36.6, zone 1 or 3 — recheck actual support/capacity |
| Nodes | Two `Standard_D4as_v6` system nodes, one `Standard_D2as_v6` game node, Cilium overlay |
| Access | Entra AKS administration, local accounts disabled, operator `/32`, no node public IPs |
| Registry/identity | Basic ACR, three user-assigned identities, four scoped roles, OIDC/Workload Identity |
| Secret route | Key Vault with public access disabled from creation, Private Endpoint/private DNS |
| Operator route | Entra/OpenVPN P2S `VpnGw1AZ`, DNS Private Resolver, deny P2S-to-nodes and Internet inbound |
| Monitoring | Container Insights DCR/association, four Log Analytics tables retained for 30 days |

This does not make ACR and Log Analytics private-only.
VPN provides private Vault operator access, not game hostPort access.
Three VMs, VPN Gateway and DNS Resolver incur costs even without players.
Budget alerts, automatic upgrades and autoscaling are not included.

**Separate work:** VPN app/assignment/consent, client/DNS configuration, state storage,
images, Agones, Kubernetes workloads, Secret values and per-secret reader/TLS roles.
This root alone does not provide gameplay or remote WSS.

## 2. Start with local checks

Install the official [Terraform distribution](https://developer.hashicorp.com/terraform/install)
after verifying its checksums. The tested version is **1.17.3**.
In a new **PowerShell at the authorized game-source root**:

```powershell
Test-Path .\infra\terraform\versions.tf
Test-Path .\scripts\Test-Terraform.ps1
terraform version
.\scripts\Test-Terraform.ps1
```

If either file is missing, obtain a source revision containing this configuration first.
If the current shell has not picked up the installation path, specify the real executable:

```powershell
$env:TERRAFORM_CLI_PATH = Read-Host 'Full path to official terraform.exe'
.\scripts\Test-Terraform.ps1
```

The helper runs these checks in order and stops on failure:

```text
version → fmt -check -recursive
→ init -backend=false -input=false -lockfile=readonly
→ validate → test -test-directory=tests
```

Init may download the Registry provider but does not initialize Azure Blob state.
Tests use **only a mock provider and command=plan**.
The helper rejects real auto-loaded tfvars, state, an initialized backend or
`TF_DATA_DIR`. Use a separate clean checkout rather than deleting these guards'
inputs to force the check.

**Checked here:** on Windows, the helper passed fmt, backend-disabled init, validate
and **10/10 mock-plan cases**. They cover topology, scope acknowledgement, CIDR
overlap, the existing-environment prefix, network form, API wildcard, zone and
placeholder audience rejection. This does not verify live Azure planning, policy,
capacity, permissions or network acceptance.

## 3. Live deployment requires separate approval

1. Review and approve the **new environment's** subscription/tenant, region,
   version/SKU/zone, CIDRs/routes, all name collisions, operator/VPN audience
   authority, roles and costs.
2. Prepare a separately approved existing Azure Storage container for state.
   Use Entra authentication, least-scoped Blob permissions, restricted networking,
   locking and recovery. The backend name `azurerm` identifies the backend;
   it does **not** mean this root uses the AzureRM resource provider.
3. Copy `terraform.tfvars.example` and `backend.tfbackend.example` into private
   working files and replace placeholders. Default `deployment_scope_confirmed=false`
   is an acknowledgement guard, not authorization or an authentication barrier.
4. After approval for live planning, verify target authentication/backend and
   privately review the **entire plan**, hash, create/update/delete/replace actions,
   roles and costs. Ordinary `terraform plan` can contact Azure; it differs from
   the mock tests above.
5. Obtain separate apply approval for that exact saved plan. Applying a saved
   plan skips the interactive prompt; command execution is not approval.
   Re-plan/re-review after input, code, provider or real-state changes.
6. After approved apply, verify actual nodes, CSI, role propagation, private Vault
   DNS/TLS, denied public access, P2S-to-node denial, logs and remaining costs.
   [Agones/application deployment](azure.en.html) remains separate.

No automatic apply/destroy procedure is provided. Cleanup/deletion also requires approval.

## 4. Protect existing infrastructure and state

- Do not run this new-environment root against an existing RG or merely remove
  the prefix guard.
- Migration needs a separate inventory, matching configuration/import map,
  state backup and recovery plan. Bicep naming differs from Terraform SHA256/UUIDv5.
- Assign one owner per ARM resource. Stop Bicep writes when adopting it; after
  approved import, first obtain a fully reviewed **no-op plan**.
  Do not individually adopt AKS-managed VMSS/LB/NIC internals.
- `prevent_destroy` protects Terraform deletion of selected major resources;
  it is not an Azure lock or protection against updates, every child or match loss.
- Keep state, plan/JSON, backend cache and real variable files out of Git, public
  issues and CI artifacts. Arbitrarily named exports are not automatically ignored.
  Do not put join tokens, PEM files or secret values in HCL/tfvars/state.

## Evidence and official references

Checked **2026-12-17 KST** against configuration, helper and mock tests; only local
checks ran. No real backend creation/migration, Azure plan/import/apply/destroy,
Entra change or AKS/VPN acceptance was performed. Publishing docs does not deploy Azure.

- [Microsoft AzAPI](https://learn.microsoft.com/en-us/azure/developer/terraform/overview-azapi-provider)
- [Mock-provider testing](https://developer.hashicorp.com/terraform/language/tests/mocking)
- [Azure Blob backend and credential precautions](https://developer.hashicorp.com/terraform/language/backend/azurerm)
- [Actual plan behavior](https://developer.hashicorp.com/terraform/cli/commands/plan)
- [Import existing resources](https://developer.hashicorp.com/terraform/language/import)

[CI/CD](cicd.en.html) · [Deliverables](delivery.en.html) · [Public WBS](wbs.en.html)

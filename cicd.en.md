---
layout: default
title: "Game and infrastructure CI/CD"
lang: en
---

[한국어](cicd.html) · [Handbook](development.en.html)

# Game and infrastructure CI/CD

“We have CI” does not tell a reader whether it tests gameplay, publishes images
or changes Azure. This project separates code checks, image supply, game
deployment, infrastructure changes and documentation publication.
This guide brings **what runs today and what remains to be connected** together.

The short answer: **server-focused CI and automatic documentation publication
work, but the complete path from real clients to approved Azure changes still
has planned stages.** Existing manual deployments and gameplay records are not
evidence that an automated deployment pipeline ran.

> **Checked: 2026-12-14.** Workflow/test definitions in the reviewed publication
> revision were compared with Actions execution history. No new gameplay test,
> image scan, Azure state query or deployment was performed to write this article.
> Successful documentation publication is not a game or infrastructure deployment.

Jump to: [current automation](#current) · [game CI/CD roadmap](#game) ·
[infrastructure stages](#infrastructure)

## 1. CI, CD and IaC mean different things

- **CI** checks changes with types, builds and tests before integration.
- **CD** connects verified artifacts or changes to delivery. For infrastructure,
  this project recommends **approval-gated delivery and application**, not
  unconditional automatic deployment.
- **IaC** expresses Azure configuration in code such as Bicep. Having templates
  and a manual deployment record does not establish an infrastructure pipeline.

Game application CD delivers server images/configuration to existing AKS.
Infrastructure CD changes Azure resources such as node pools, networking,
Vault and identities/roles. Different impact and permissions mean they should
not share one broadly privileged deployment account.

<a id="current"></a>

## 2. What is automated today?

| Area | Reviewed state | What success does not establish |
| --- | --- | --- |
| Code/server CI | Push/PR types, all-workspace builds and Node regressions; reviewed latest run succeeded | Actual Godot/browser gameplay, container or AKS execution |
| AKS preparation CI | Go Kustomize/CEL and PowerShell parameter checks run | Live Azure authorization, quota, private access or cluster acceptance |
| Image publication | Manual OIDC workflow definition, no recorded run; activation/permission gates remain | Operational automatic publishing or an actual image scan PASS |
| Game application CD | Approved deployment, post-deploy matches and safe rollback detailed as follow-up work | An already implemented AKS deployment pipeline |
| Infrastructure CI/CD | Bicep and some offline checks exist; full checks, planning, approval and apply remain follow-up work | Automatic Azure changes on main merges |
| Public documentation | Source synchronization, public-repository build and Pages publication work | Game hosting, game WSS or Azure deployment |

### What the current CI actually runs

`Validate scaffold` has two jobs. Push and PR events have no branch/path filter;
neither job depends on the other. Workflow permissions are `contents: read`.

**Ubuntu / Node.js 22, `check`:**

1. Test the public-documentation publishing boundary.
2. Test image-scan decision logic.
3. Validate the current public source against the publication allowlist.
4. Install locked dependencies with `npm ci`.
5. Run `npm run typecheck` for game server, lobby and browser.
6. Run `npm test`: build all workspaces, then run Node server regressions.

Coverage includes lobby health, membership/capacity/disconnects, match timing
decisions/frozen results/replay, server-owned movement/coins/scores, invalid
input/late joins, Origins/shared tokens, oversized frames/floods/send buffers.
Distinguish state/timer decision tests from real socket integration tests.
**This is not CI running two real engine clients through a 60-second match.**
The shared token is for private experiments, not account authentication or a
single-use admission ticket.

**Windows / Go and PowerShell, `aks-preparation`:**

1. Set up Go and kubectl.
2. Run `go test -count=1 ./...` for rendering/policy checks.
3. Test parameter/preflight rejection paths and digest manifests in PowerShell.

Kustomize namespace/placement/image/Secret-version checks and CEL allow/deny
evaluation do not apply anything to a live cluster. PowerShell mocks Azure
responses.

### Three easy misunderstandings

- Passing image-scan **logic tests** is not a **real vulnerability scan PASS**
  for a particular image.
- `npm test` does not invoke the separate `npm run test:godot`. The Godot test
  exists but is not connected to current PR CI.
- Passing check jobs is not the same as **enforced blocking of failing PRs**.
  Required checks and rulesets/branch protection need separate inspection and
  approval before configuration.

<a id="game"></a>

## 3. Connecting game CI/CD

The following describes registered follow-up work for public readers.
**It is not a completed implementation list.** Independent CI preparation and
approval design can run in parallel; client artifact automation is not a
universal prerequisite for every server deployment.

### Test the real execution targets first

| Target | Planned check | Remaining boundary |
| --- | --- | --- |
| Godot | Official pinned engine, resource import and existing two-process headless test; real 60 seconds, matching results and replay | Visual usability, exported executable, another PC, remote WSS |
| Browser | Two independent HTTPS/WSS contexts, input/results/replay and admission/Origin/TLS rejection | Actual remote hosting and external access route |
| Containers | Unpublished Linux game/lobby builds, then real health/admission/gameplay/failure checks | ACR publication, Defender decision, AKS pulls |
| PR gate | Block failed/missing/cancelled required checks; keep deployment credentials away from untrusted PRs | Actual plan/protection/permission availability |

Use temporary ports and runtime-generated credentials; clean up only owned
processes. Do not bypass certificate checks or shorten match duration to pass.
Browser test-CA trust belongs only in a dedicated profile, not the system trust
store.

### Produce verified artifacts

Image publishing needs dedicated CI OIDC and least privilege for ACR Tasks,
digest lookup and scan queries. Separate publisher, application deployer,
infrastructure deployer and kubelet pull identities. Do not assume one generic
push role covers the actual build/query operations.

Carry the source SHA, original CI run, per-image digest, test/scan decisions,
policy/check time and previous known-good version—not just tags.
**Unscanned, UNKNOWN and query failures are not PASS.** Manual publishing must
not become a route around source verification.

Clients need matching official Godot export templates and a Vite production
build, separate artifacts/checksums and compatibility information. Test the
actual exported package too; never embed tokens, keys or operational credentials
in executables, PCKs or static bundles. See
[containers and deliverables](delivery.en.html) for the background.

### Approve deployment, then play against the deployed version

Application CD verifies the digest, target and change scope before approval.
Review the runner route to restricted AKS first. Do not expose the API or widen
NSG/Vault boundaries to make runners convenient.

Inspect generated Pod admission, pulls/CSI, placement, lobby rollout and
GameServer Ready/SDK Health—not just Fleet acceptance. Then test a real match,
matching results and rejection paths against a server allocated from exactly
that version. A harness that starts its own local server cannot establish AKS
deployment correctness unchanged.

A protected loopback tunnel and real remote WSS are separate stages. Tunnel
gameplay does not demonstrate DNS/CA, external hostPort/firewall or HTTPS UI
behavior across the remote route.

Initial automation is limited to an **approved maintenance window with zero
matches demonstrated by authorized server-side observation**. Connect
active-match protection only after lifecycle/draining, durable results and
failure exercises. PDB alone is not protection; unconditional restart or
old-image rollback on failure is not safe. See
[operations and recovery](operations.en.html).

<a id="infrastructure"></a>

## 4. Infrastructure: automate checks, gate application

**Terraform update, 2026-12-17:** the [separate new-environment configuration](terraform.en.html)
adds a local `Test-Terraform.ps1` helper and ten mock-plan cases.
The helper's fmt, backend-disabled init, validate and tests passed in this task.
At the check the Terraform configuration is a local working change, not an
automatically connected PR job or executed live plan/apply. The approval flow
below and protected state remain necessary.

The recommended sequence is:

**Credential-free PR CI → trusted change plan → human approval → scoped
incremental apply → post-change acceptance → baseline drift inspection**

### Stage A. Infrastructure PR CI without Azure credentials

Connect lint/build of all four existing Bicep templates and the VPN offline
tests. Keep the existing Go/PowerShell checks. Cover CIDR overlap/reserved IPs,
VPN-to-node denial, Vault TLS scope, avoiding redeclaration of existing
parents/nodes/roles, and gateway dependency order.

Pin official CLI versions and checked targets; define which lint warnings block
progress. Warnings are not automatically failures. Ensure new templates are
included and deliberately broken syntax/boundaries fail the job.
This stage has no Azure login, OIDC, live validate/what-if or resource changes.

### Stage B. Prepare identity, permission and approval boundaries

Separate the trust boundaries of planning and application; specify necessary
Azure permissions/scopes. Actual Entra/RBAC/runner configuration needs separate
approval. Review what-if permissions against the chosen ARM validation level and
supported tooling, record read-validation limitations, and avoid permanent broad
roles for convenience.

Environment reviewers/protection availability can differ by private-repository
plan. Declaring an environment does not establish an effective approval gate.
Where unsupported, keep an auditable operator-triggered/manual approval process.
Do not grant untrusted PRs credentials or internal-network runners.

### Stage C. Validate, run what-if and review impact

Generate a plan for the approved target and fixed SHA/template/inputs. Review
deletion/replacement risk, pools/scale-down, role expansion, DNS/routing/NSG and
Vault access. Do not blindly rerun the original full-provisioning template
against the existing environment.

**What-if is a prediction, not a saved execution plan that binds apply.**
An empty diff or Succeeded does not prove safety; disclose incomplete analysis,
dynamic values and provider limitations. Estimate cost separately: what-if is
neither a pricing engine nor spending approval. Do not reintroduce budget alerts
excluded by the existing scope decision.

### Stage D. Apply only explicitly approved changes

Approve the reviewed target/inputs/cost/impact before applying. Refresh and
review the plan when inputs/SHA change, it becomes stale or live state differs.
Serialize changes to the same target; do not cancel an in-progress apply on a
new push.

Purpose-specific Incremental deployment can still change declared-resource
properties. It is not automatically safe. Deletion, roles, AKS upgrades/scaling
and access-boundary changes need separate impact review. Stop match-affecting
changes without verified protection or an approved observed-empty window.

### Stage E. Check real routes and hand off failures

After ARM completion, verify actual resource state, DNS-to-expected-private-IP,
TLS hostname/CA, allowed identities/sources and rejected paths. TCP success or
Ready nodes do not establish application/Secret access or gameplay.
Design checks without retrieving or logging actual Secret values.

Expose unavailable observation, partial application and failed acceptance; stop
further promotion. Reapplying old Bicep is not automatically a safe rollback.
Review impact/reversibility and hand off to manual recovery, a forward fix or
separately approved action.

### Stage F. Detect drift without automatic repair

Start with operator-triggered checks of approved baseline versus live state.
Enable scheduling only after agreement on frequency, permissions, runner cost and
ownership. Query failure is not “no changes”; show the last successful check and
unobserved interval.

What-if alone cannot discover every out-of-template resource or manual change.
Separate provider noise, AKS-managed resources and out-of-scope resources.
Necessary corrections go through PR CI, a new plan and approval—never automatic
deletion or forced reset.

## 5. Reading a green check

Ask these questions in order:

1. Which source SHA, tool versions and environment were checked?
2. Was this decision logic or an actual engine/browser/container run?
3. Was the exact published digest scanned and actually pulled?
4. Is that version running in the approved target?
5. Were real access/rejection paths and match results verified?
6. What remains unverified in failures, cleanup and recovery?

Record checks, approval, application and acceptance separately without publishing
credentials, account/resource identifiers or raw operational logs. Writing and
publication evidence belong in the [public documentation WBS](wbs.en.html).
This roadmap is not a public copy of internal development issues.

## Official references

Checked **2026-12-14**. Separate official feature descriptions from repository
implementation and execution evidence.

- [GitHub Actions workflows](https://docs.github.com/en/actions/concepts/workflows-and-actions/workflows)
- [GitHub environments and protection limitations](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)
- [Azure OIDC from GitHub Actions](https://learn.microsoft.com/en-us/azure/developer/github/connect-from-azure-openid-connect)
- [Bicep validation and deployment gates](https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/validation-deployment-gates)
- [Bicep what-if permissions and limitations](https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/deploy-what-if)
- [Official Godot command-line usage](https://docs.godotengine.org/en/4.7/tutorials/editor/command_line_tutorial.html)

[Deliverables](delivery.en.html) · [Azure journey](azure.en.html) · [Docs publishing](publishing.en.html)

---
layout: default
title: "lab-v1 curriculum"
lang: en
---

[한국어](development.html) · [Start](index.en.html)

# lab-v1 curriculum

**Goal:** work from a local game to deployment preparation without confusing
source checks, local execution and live infrastructure acceptance.
Prerequisites: Windows/PowerShell, Node **>=22.15.0**, and authorized source
access for executable labs. Public-doc-only readers can follow diagrams/design.

## Ordered labs

1. **00** [Local development](local-development.en.html): install, typecheck, test.
2. **01** [Game server](game-server.en.html) and [game design](game-design.en.html):
   inspect authoritative rules before changing clients.
3. **02** [Browser client](browser-client.en.html) and
   [game networking](game-networking.en.html): play and inspect messages.
4. **03** [Godot client](godot-client.en.html) and [lobby API](lobby-api.en.html):
   native token admission and HTTP health are separate paths.
5. **04** [Architecture](architecture.en.html) and
   [diagram exercises](architecture-diagrams.en.html): trace actual vs planned.
6. **05** [Delivery](delivery.en.html): local Docker configuration/build/run.
7. **06** [Azure](azure.en.html): offline IaC/rendering, then approval gates.
   - **06-T** [Terraform](terraform.en.html): new-environment alternative with
     separate source preparation and mock checks. Do not jointly apply both tools to existing Bicep resources.
8. **07** [Operations](operations.en.html) and [security](security.en.html):
   liveness, readiness, admission and match protection.
9. **08** [CI/CD](cicd.en.html) and [publishing](publishing.en.html):
   inspect automation; verify both editions without merging their content.

## Design and reference exercises

- [Identity](identity.en.html): account/session/ticket contract — **not implemented**.
- [Matchmaking](matchmaking.en.html): allocation/retry contract — **not implemented**.
- [Persistence](persistence.en.html): idempotent result contract — **not implemented**.
- [Troubleshooting](troubleshooting.en.html): isolate process, TCP, DNS, TLS and authorization.
- [AI collaboration](ai-collaboration.en.html): evidence-led change review.
- [WBS](wbs.en.html): public task history and publication acceptance.

## Evidence checkpoint

In the authorized **source root**, not the public docs checkout:

```powershell
git branch --show-current
node --version
npm run typecheck
npm test
```

Expect `lab-v1`, supported Node and passing checks. Record actual failures instead
of borrowing past results. Godot, Docker, remote WSS and AKS each need separate
validation. Cleanup: stop only your lab processes; follow each lab's cleanup.
The Terraform addition is not yet in source `lab-v1`; follow Lab 06-T's separate source prerequisite.
[Begin Lab 00](local-development.en.html).

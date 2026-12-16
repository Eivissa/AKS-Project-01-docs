---
layout: default
title: "Lab 08 — inspect CI/CD gates"
lang: en
---

[한국어](cicd.html) · [Curriculum](development.en.html)

# Lab 08 — inspect CI/CD gates

**Goal:** identify what a green workflow proves and where approval is required.
**Prerequisites:** authorized source, Lab 00; this exercise dispatches no workflow
and grants no Azure permissions.

## Steps

1. In **source-root PowerShell**, inspect the definitions:

```powershell
Get-Content .\.github\workflows\ci.yml
Get-Content .\.github\workflows\publish-images.yml
Get-Content .\.github\workflows\publish-docs.yml
```

2. Classify them:

| Workflow | Evidence / boundary |
| --- | --- |
| `ci.yml` | Types/build/Node regressions, publication/scan-policy tests, offline AKS tests |
| `publish-images.yml` | Manual, guarded main-only OIDC/environment gate; ACR builds, digest lookup, Defender scan gate |
| `publish-docs.yml` | Curated docs synchronization, not game deployment |
| Public Pages workflow | Diagram/Jekyll build and one combined website artifact |

Image publication remains conditional on actual federation, roles, enabled
repository variable and environment approval. The image workflow does **not**
apply AKS manifests. A scan-policy unit test is not a fresh image scan.
Godot and local Docker execution are not implied by Node CI.

3. Run credential-free source checks locally:

```powershell
node --test tests\image-scan.test.mjs tests\publish-docs.test.mjs
node scripts\publish-docs.mjs --check
```

Expect passing policy/boundary checks. These do not contact Azure to certify an
image or publish anything.

**Terraform checks added 2026-12-17:** [Lab 06-T](terraform.en.html)'s local helper
runs fmt, backend-disabled init, validate and ten mock plans. This is a separate
source addition, not an automatically connected `ci.yml` job or executed Azure plan/apply.

## Deployment planning exercise

Write a release gate list: reviewed source → immutable image digest + actual scan
→ offline render → approved live plan → explicit cost/change approval → policy
and workload rollout → real pulls/CSI/Ready → approved match → empty-server
retirement/rollback. Keep credentials and allocation privileges with operators,
never client builds. Never replace blocked scan evidence with “tests passed”.

For docs, `main` stays at the site root; `lab-v1` is mounted at `/lab-v1`.
The combined publication design is verified in [the next exercise](publishing.en.html),
not by changing a game release pipeline.

## Cleanup / next

Local checks create no cloud resources. Do not enable OIDC, dispatch image builds
or apply manifests as cleanup. [Publication lab](publishing.en.html) ·
[Acceptance checklist](wbs.en.html).

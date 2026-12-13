---
layout: default
title: "Containers, images, CI/CD and client delivery"
lang: en
---

# Containers, images, CI/CD and client delivery

[한국어](delivery.html) · [Handbook](development.en.html)

Baseline: **2026-12-13**. Build definitions and recorded image work are not a completed product release.

## Separate deliverables

Game/lobby servers target Node.js containers. Godot produces a separate executable; the browser produces static assets; documentation produces a Jekyll site. Success for one does not establish another.

The current Docker definition separates build/runtime stages, removes development dependencies and runs non-root. Multi-stage alone does not guarantee a minimal or vulnerability-free image.

## Source-to-runtime gates

| Stage | Output | Real check |
| --- | --- | --- |
| Check/build | Types, tests, compiled output | Failures block progress |
| Image build | Registry image | Intended source/platform/arguments |
| Identification/review | Immutable digest, findings | Trace the artifact despite mutable tags |
| Render deployment | Environment manifests | Secrets, policy, placement, image |
| Startup | Pull, Pod, Ready/Health | Permissions, CSI, user, connectivity |
| Function | Approved match/rejection tests | Results, limits, cleanup |

An operational record used **ACR remote build from a reviewed Git snapshot** when the local Docker Linux engine was unavailable. That did not verify local Docker execution; it also avoided mixing uncommitted changes into the build. Cloud builds need separate cost/permission approval.

## Separate CI identities

Test CI, Azure image publication, cluster deployment and public-doc mirroring have different permissions. Designing OIDC is not proof of configured federation, audiences, roles or environment approvals. A documentation deploy key does not administer Azure.

A check workflow does not imply automated image publication, scanning, deployment or rollback. Review Action/image versions, dependency locks, secret redaction and untrusted-PR boundaries.

## Rollback is more than selecting an old image

Track previous digests, configuration, Secret versions and schema compatibility. Replace only approved empty servers, not active matches. Image OS scanning and actual rollback exercises are separate from builds and were not freshly performed for this article.

## Delivering clients

Godot needs target export templates, packaging, signing, installation/update review and testing on another PC. Browser delivery needs HTTPS hosting, WSS and exact Origin tests. Never embed long-lived credentials in either artifact.

## AI collaboration and acceptance

Suggested prompt: “Separate server images, Godot executables, browser UI and docs. Trace build source to deployed digest, and identify unexecuted scanning, rollback or remote tests.”

Check exact artifacts, real pulls, environment, function and failures—not just green workflows. Record build-only success as build-only evidence.

References checked **2026-12-13**: [Docker multi-stage builds](https://docs.docker.com/build/building/multi-stage/), [Godot export](https://docs.godotengine.org/en/4.7/tutorials/export/exporting_projects.html).

[Azure gates](azure.en.html) · [Operations/rollback](operations.en.html) · [Docs pipeline](publishing.en.html)

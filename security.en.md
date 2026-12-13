---
layout: default
title: "Admission protection, secrets and TLS"
lang: en
---

# Admission protection, secrets and TLS

[한국어](security.html) · [Handbook](development.en.html)

Moving from loopback to containers or remote access changes admission requirements. Tokenless operation is limited to default loopback browser development; the other environments require a token.

## Multiple boundaries

Authority does not prevent admission abuse; VPN does not replace user identity. Limit inputs, upgrades, credentials, Pod permissions and network paths separately.

| Environment | Current admission |
| --- | --- |
| Default loopback browser | Exact allowed local Origin; tokenless development possible |
| Native Godot | Correct token required |
| Token-configured browser | Allowed Origin and correct token |
| Wildcard bind, production, Agones | Startup fails without a token |
| Disallowed Origin | Rejected even with a token |

Origin is not identity. The shared token has no per-user expiry or single consumption; distinguish [future tickets](identity.en.html).

## Message/resource limits

Runtime checks validate fields, finite numbers and ranges; clients cannot submit positions/scores. Current server limits include 1KiB messages, 30 messages per second per socket, a 64KiB outgoing boundary and dead-connection cleanup.

This is not comprehensive DDoS protection. Repeated/distributed connections, bandwidth, per-IP controls, window-edge bursts and actual load need separate work. Godot and browser receive protections are not assumed equivalent.

## Secret handling

Keep tokens out of source, scenes, packages, manifests, URLs and logs. Generate temporary local-test credentials at runtime; even trusted operator machines must consider environment-variable and diagnostic-dump exposure.

On Azure, distinguish Key Vault, restricted workload identity and Secrets Store CSI. Verify vault routing, that identity's read permission and actual Pod mounts separately. Synchronized Kubernetes Secrets still require access controls.

CSI file updates do not update a running application's environment automatically. Design pinned versions, old-credential revocation, existing-connection termination and approved empty-server replacement together.

## WSS is separate implementation and operations

The current Node.js entry point is HTTP/WS; this article does not implement a remote TLS listener or gateway. Remote games require WSS and browser UI requires HTTPS. Verify hostname/CA trust, expiry, renewal, private-key storage and the path after TLS termination.

Documentation HTTPS, VPN and port-forwarding are not game WSS. Never bypass certificate verification or open a plaintext alternative to pass a check.

## AKS/Agones boundary

Review non-root execution, read-only root, no escalation, placement and fail-closed Pod admission. Constrain Agones hostPort exceptions and check actual generated Pods, not only parent manifests.

HTTP Ingress and Pod NetworkPolicy do not by themselves establish protection for node hostPort access. Check routing, NSGs, ranges and internal/external access separately.

## Look at why a request failed

An invalid token returning HTTP 401 is different from a network timeout. A Pod rejected for syntax before admission has not exercised the intended policy. Record successful requests and the reasons for failures together.

This describes current safeguards and remaining requirements, not certification or a penetration-test report. Dependency audits, image OS scans, Azure permissions, TLS and attack testing each need their own work.

References checked **2026-12-13**: [Key Vault](https://learn.microsoft.com/en-us/azure/key-vault/general/overview), [AKS CSI provider](https://learn.microsoft.com/en-us/azure/aks/csi-secrets-store-driver).

[Identity](identity.en.html) · [Networking](troubleshooting.en.html) · [Operations/rotation](operations.en.html)

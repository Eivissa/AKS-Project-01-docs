---
layout: default
title: The Azure journey
lang: en
---

[한국어](azure.html) · [Overview](index.en.html)

# The Azure journey

Written and official references checked: **2026-12-13**.
This article explains a learning sequence and verification boundaries; it is not
a deployment record claiming every step is complete. Actual subscriptions,
resource names, addresses, permissions and operational logs are not published.

## 1. Separate the game from infrastructure

Running the local game and creating Azure resources are separate activities.
Preparing a cluster, container registry, networking and identities still leaves
image deployment, Pod placement, game server allocation and actual match testing.

## 2. Safe access and DNS

A VPN provides a path to a private network; DNS resolves service names to
addresses. Access can still fail when only one is configured correctly.

Windows NRPT can direct DNS queries for a selected domain to a selected DNS
server. With Entra authentication, Azure VPN Client applies profile DNS settings
through NRPT, so check `Get-DnsClientNrptPolicy` rather than relying solely on
`ipconfig /all`. DNS configuration does not replace authentication or service
authorization.

## 3. AKS and Agones

AKS provides a Kubernetes environment; Agones helps manage and allocate dedicated
game servers. Treat accepted manifests, Ready Pods, server allocation and a
completed client match as separate verification gates.

## 4. Operations and cost

Image changes, server shutdown and node scale-down must account for active
matches. Budget alerts do not automatically cap spending. Review actual resource
costs and the approved shutdown or deletion scope separately.

The documentation pipeline does not sign in to Azure or create Azure resources.
HTTPS on this site does not configure game-server WSS.

## Official references

- [AKS introduction](https://learn.microsoft.com/en-us/azure/aks/what-is-aks)
- [Agones documentation](https://agones.dev/site/docs/overview/)
- [Azure VPN Client DNS and NRPT settings](https://learn.microsoft.com/en-us/azure/vpn-gateway/azure-vpn-client-optional-configurations)

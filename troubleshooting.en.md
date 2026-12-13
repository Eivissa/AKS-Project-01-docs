---
layout: default
title: "Troubleshooting VPN, DNS and NRPT separately"
lang: en
---

# Troubleshooting VPN, DNS and NRPT separately

[한국어](troubleshooting.html) · [Handbook](development.en.html)

The VPN connected, but Key Vault remained unreachable. Name resolution was the first thing to examine: ordinary DNS and an explicitly selected private resolver were returning different answers.

## Connected VPN, unreachable service

“Connected” describes a VPN session, not successful DNS, routing, TLS, network policy or authorization. A private-only service name still resolving publicly may bypass the intended private path.

The work records follow that comparison, changes to profile DNS settings, reimport and another resolution check after connecting. Authentication stayed enabled and public service access stayed closed.

## What NRPT does

Windows' Name Resolution Policy Table controls name-resolution policy, including directing selected domains to particular DNS servers. For example, `.vault.azure.net` queries can use a private resolver reachable over VPN.

NRPT selects **where DNS queries go**. VPN supplies a **route**, while the resolver and linked private zone must supply the **right answer**. None replaces the others.

## Who registered it?

AI helped prepare VPN profile DNS settings and checks; the user imported the profile and connected through the GUI. **Azure VPN Client** applied the settings. This is not a claim that AI directly ran manual NRPT registration commands.

With Entra authentication, Azure VPN Client applies DNS through NRPT, so adapter DNS in `ipconfig /all` is insufficient evidence. The installed version did not support the attempted CLI import, so the official GUI flow mattered.

## If it happens again

Start by comparing ordinary and resolver-specific queries. Replace the placeholders with approved environment values, and keep private addresses, policies and account details out of public logs.

```powershell
Get-DnsClientNrptPolicy
$serviceName = '<vault-name>.vault.azure.net'
Resolve-DnsName $serviceName
Resolve-DnsName $serviceName -Server '<private-resolver-ip>'
Test-NetConnection $serviceName -Port 443
```

| Observation | Next check | Avoid assuming |
| --- | --- | --- |
| Only explicit resolver answers privately | Profile, NRPT, suffix, cache | Password failure |
| Private answer, TCP fails | Route, NSG, service boundary | DNS alone is sufficient |
| TCP works, TLS fails | Name, CA, inspection proxy, clock | Disable certificate validation |
| TLS then 401/403 | Identity, data permissions, network rejection reason | All 403s share a cause |
| API succeeds | Intended scope and application behavior | Entire deployment succeeded |

Use an approved credential-safe method for TLS/API checks. TCP success or HTTP 401 does not prove an authorized operation succeeded.

Keeping hypotheses separate from responses helps avoid repeating commands or unnecessarily expanding access. An activity-log event alone also need not identify the organizational policy or actor behind it.

After operator access works, Pod identity, DNS and CSI still need their own checks. NRPT does not supply user identity, service permissions or game WSS.

This account uses work records and references from **2026-12-13**, without real addresses, app IDs, profiles or raw logs. The example commands were not rerun while editing it.

References: [Azure VPN Client DNS/NRPT](https://learn.microsoft.com/en-us/azure/vpn-gateway/azure-vpn-client-optional-configurations), [Private Resolver](https://learn.microsoft.com/en-us/azure/dns/dns-private-resolver-overview).

[Azure](azure.en.html) · [Secrets/permissions](security.en.html) · [AI interactions](ai-collaboration.en.html)

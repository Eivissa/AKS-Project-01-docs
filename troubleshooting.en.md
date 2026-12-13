---
layout: default
title: "Troubleshooting VPN, DNS and NRPT separately"
lang: en
---

# Troubleshooting VPN, DNS and NRPT separately

[한국어](troubleshooting.html) · [Handbook](development.en.html)

Baseline/references checked: **2026-12-13**. Real addresses, app IDs, profiles and raw logs are not published.

## Connected VPN, unreachable service

“Connected” describes a VPN session, not successful DNS, routing, TLS, network policy or authorization. A private-only service name still resolving publicly may bypass the intended private path.

Project records compared default resolution with an explicitly selected private resolver, then rechecked after profile DNS changes and reimport. The fix did not disable authentication or reopen public service access.

## What NRPT does

Windows' Name Resolution Policy Table controls name-resolution policy, including directing selected domains to particular DNS servers. For example, `.vault.azure.net` queries can use a private resolver reachable over VPN.

NRPT selects **where DNS queries go**. VPN supplies a **route**, while the resolver and linked private zone must supply the **right answer**. None replaces the others.

## Who registered it?

AI helped prepare VPN profile DNS settings and checks; the user imported the profile and connected through the GUI. **Azure VPN Client** applied the settings. This is not a claim that AI directly ran manual NRPT registration commands.

With Entra authentication, Azure VPN Client applies DNS through NRPT, so adapter DNS in `ipconfig /all` is insufficient evidence. The installed version did not support the attempted CLI import, so the official GUI flow mattered.

## Read-only diagnostic sequence

Replace placeholders with real approved values. These commands were **not rerun for this article**. Do not paste resulting private addresses, policies or account details into public logs.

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

## A useful AI troubleshooting request

Suggested prompt: “Separate VPN state, default DNS, explicit resolver, TCP, TLS and API evidence. Preserve public-access restrictions and security policy. Tell me which GUI steps I must perform.”

Keep hypotheses separate from observations to avoid repetitive commands or unnecessary access expansion. Likewise, an activity-log event alone need not identify the organizational policy or actor behind it.

## Limits

NRPT is not identity, service permission or game WSS. Operator access to Vault does not establish Pod identity/DNS/CSI access. A historical fix does not guarantee today's connection state.

Official references: [Azure VPN Client DNS/NRPT](https://learn.microsoft.com/en-us/azure/vpn-gateway/azure-vpn-client-optional-configurations), [Private Resolver](https://learn.microsoft.com/en-us/azure/dns/dns-private-resolver-overview).

[Azure](azure.en.html) · [Secrets/permissions](security.en.html) · [AI interactions](ai-collaboration.en.html)

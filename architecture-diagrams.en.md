---
layout: default
title: Project architecture at a glance
lang: en
diagrams: true
---

# Project architecture at a glance

[한국어](architecture-diagrams.html) · [Read the architecture](architecture.en.html)

**Lab 04 companion — goal:** trace game, operator and secret paths independently.
**Prerequisites:** none for the public diagrams; authorized source for code checks.
Use **Fit width**, 100%–400% zoom and **Open large**. Drag an enlarged drawing
to pan; touch and keyboard scrolling still work. Fit may scale below 100%.

[Overview](#overview) · [Game traffic](#game-flow) · [Azure summary](#azure-layout) · **[Azure network details](#azure-network)** · [AKS internals](#aks-detail) · [Ports](#ports) · [Access and permissions](#access) · [Updating](#updating)

Complete tasks 1–7 below. Solid summary lines show reviewed code/configuration;
dashed/planned lines are design. Topology baseline: **2026-12-13**, retained as
an exercise, not live health. Local source review: **2026-12-15**; optional direct
TLS/draining now exist locally but do not prove deployed remote WSS.

<a id="overview"></a>
## 1. Overview — clients draw, the server decides

**1. Trace** a direction input to the server's in-memory room. Mark the dashed
login/matching/storage paths **DESIGN**.

```mermaid
flowchart TD
  G["Godot client"] <-->|WebSocket + JSON| S["Dedicated game server<br/>Node.js / TypeScript"]
  B["Browser test UI"] <-->|WebSocket + JSON| S
  S --> M["Process memory<br/>One room · 2–8 players · 60 seconds"]
  G -. Planned login / matching .-> L["Lobby HTTP API<br/>Health only today"]
  B -. Planned login / matching .-> L
  L -. Planned sessions / join tickets .-> A["Identity / matching / allocation<br/>Planned"]
  S -. Planned durable results .-> D["Result storage<br/>Planned"]
  classDef planned fill:#fff7e6,stroke:#8a5a00,stroke-dasharray:6 4
  class A,D planned
```

Expected: server-owned scores; lobby health only. Shared token/Origin is not
[account identity](identity.en.html).

<a id="game-flow"></a>
## 2. Game traffic — inputs and snapshots have separate clocks

**2. Locate** socket ID binding, `Game.input` and state broadcast in the same
server process. Explain why a submitted score cannot overwrite state.

```mermaid
sequenceDiagram
  participant C as Godot / browser
  participant T as Transport / admission
  participant G as Game rules
  C->>T: WebSocket connection + credentials
  Note over T: Check Origin, token, capacity, match state / generate ID
  T->>C: Participants and waiting state
  C->>T: Request start (at least 2 players)
  T->>G: Start match
  C->>T: Direction input (target 10Hz)
  Note over T,G: Keep latest input / stop after 300ms without fresh input
  loop Server update — independent of input arrival
    T->>G: Advance using latest valid inputs
    G->>G: Decide movement, bounds, coins, score and time
    G->>T: Server state
    T->>C: Snapshot (target 20Hz)
  end
  G->>T: Finalize result after 60 seconds
  T->>C: Scores and winners
```

Expected: 10 Hz input and 20 Hz state are targets, not arrival guarantees.
[Verify with Lab 01](game-server.en.html).

<a id="azure-layout"></a>
## 3. Azure placement — operator access is not player ingress

**3. Separate** operator access, image supply and player traffic. Lines represent
reviewed relationships, not every packet route; identifiers/secrets are omitted.

```mermaid
flowchart TD
  O["Operator PC<br/>Approved CLI / VPN / Godot test"]
  R["ACR<br/>Immutable image digest"]
  V["Key Vault<br/>Private access / scoped reads"]
  subgraph AKS["AKS — reviewed placement"]
    subgraph SYSTEM["System node pool"]
      AG["Agones controller"]
    end
    subgraph GAME["Game node pool"]
      L["Lobby Pod<br/>HTTP health"]
      GS["Game Pod<br/>Node.js + Agones SDK"]
    end
    CSI["CSI + workload identity"]
    K["Kubernetes Secret<br/>Environment injection at startup"]
  end
  O -->|Approved manual allocation| API["Kubernetes API"]
  API -->|Agones allocation resources| AG
  O -->|Loopback tunnel match test| GS
  O -->|VPN / private DNS path| V
  R -->|Image pull| L
  R -->|Image pull| GS
  V -->|Pinned secret version| CSI
  CSI --> K
  K --> GS
  AG -->|Fleet / GameServer management| GS
  P["External player WSS/TLS path<br/>Planned"] -.-> GS
  classDef planned fill:#fff7e6,stroke:#8a5a00,stroke-dasharray:6 4
  class P planned
```

Expected: a tunnel is not public player WSS. Secret sync does not replace running
environment variables. Historical records are not fresh cluster acceptance.
[Offline infrastructure lab](azure.en.html).

<a id="azure-network"></a>
## 4. Azure details — VPN and public management are different paths

**4. Follow** VPN → private DNS/Vault, then separately public AKS API HTTPS
restricted to approved operator egress `/32`. VPN is not direct node access.
The PE NIC is inside the VNet; managed Vault/control plane are not customer Pods.
RG/subscription boxes are management boundaries, not firewalls.

- **N/P →**: request initiator/destination; replies use the established connection.
- **X/×**: configured deny, not an all-port test.
- **C —**: configuration/identity/environment relation, not another TCP port.
- **N03/N04**: logical flows inside N02's VPN, not Internet DNS/PE exposure.

The drawing's unconfigured remote WSS path remains a separate routing,
certificate/name-validation and admission acceptance gate.

```mermaid
---
config:
  layout: dagre
  flowchart:
    wrappingWidth: 220
---
flowchart TB
  subgraph PCBOUND["Operator PC · outside Azure · trusted local session"]
    PC["R01 Operator<br/>Azure CLI / kubectl / port-forward"]
    CLIENT["R13 Godot test client<br/>Runtime shared token"]
    CLIENT <-->|N08 loopback TCP 17654 / WS| PC
  end
  ENTRA["R01 Microsoft Entra ID<br/>OAuth 2.0 / VPN audience app assignment"]
  EXTERNAL["Internet players<br/>Remote WSS path not configured"]
  subgraph AZURE["Azure service area · not one subscription, resource group or physical placement"]
    subgraph VNET["Azure Virtual Network · private routing boundary"]
      subgraph GWNET["GatewaySubnet · no NSG"]
        VPN@{ img: "assets/azure-icons/vpn.svg", label: "R02 VPN Gateway<br/>OpenVPN / Entra authentication", h: 48, constraint: "on" }
      end
      subgraph DNSNET["dns-inbound · dedicated delegated subnet · no NSG"]
        DNS@{ img: "assets/azure-icons/dns.svg", label: "R03 DNS Private Resolver<br/>Private inbound / no per-user DNS authentication", h: 48, constraint: "on" }
      end
      subgraph PENET["private-endpoints · PE NSG enabled"]
        PE@{ img: "assets/azure-icons/private-endpoint.svg", label: "R04 Vault Private Endpoint<br/>Allow nodes/P2S sources on TCP 443 only", h: 48, constraint: "on" }
      end
      subgraph NODENET["nodes · node NSG · no node public IPs"]
        NODES["R06 AKS nodes / system and game pools<br/>Overlay / Cilium / kubelet managed identity"]
      end
    end
    LB@{ img: "assets/azure-icons/load-balancer.svg", label: "R15 Standard Load Balancer<br/>Public outbound SNAT", h: 48, constraint: "on" }
    API@{ img: "assets/azure-icons/aks.svg", label: "R05 AKS API / public /32<br/>Entra + K8s RBAC", h: 48, constraint: "on" }
    VAULT@{ img: "assets/azure-icons/vault.svg", label: "R08 Azure Key Vault<br/>Public Disabled / RBAC", h: 48, constraint: "on" }
    ACR@{ img: "assets/azure-icons/acr.svg", label: "R07 ACR Basic / public auth<br/>Kubelet: AcrPull", h: 48, constraint: "on" }
    LOGS@{ img: "assets/azure-icons/logs.svg", label: "R16 Log Analytics<br/>Public ingest/query / RBAC", h: 48, constraint: "on" }
    ZONE@{ img: "assets/azure-icons/dns-zone.svg", label: "R03 Private DNS zone<br/>privatelink.vaultcore.azure.net", h: 48, constraint: "on" }
  end
  PC -->|N01 TCP 443 / sign-in| ENTRA
  PC -->|N02 TCP 443 / OpenVPN| VPN
  PC -->|N03 UDP/TCP 53 / inside VPN| DNS
  PC -->|N04 TCP 443 / inside VPN| PE
  NODES -->|N05 TCP 443 / CSI secret read| PE
  PE -->|N06 TCP 443 / Private Link| VAULT
  PC -->|N07 TCP 443 / API + tunnel| API
  API -->|P01 via kubelet / next drawing| NODES
  NODES -->|N09 TCP 443 / image pull| ACR
  NODES -->|N10 TCP 443 / log ingestion| LOGS
  DNS ---|C01 zone linked to the same VNet| ZONE
  NODES ---|C02 public egress SNAT configuration| LB
  PC -- "X01 DENY / P2S to nodes / all ports" --x NODES
  EXTERNAL -- "X02 DENY / Internet to node game ports" --x NODES
  style VNET fill:#eef7ff,stroke:#0078d4,stroke-width:3px
  style PENET fill:#f0fff4,stroke:#26713b,stroke-width:2px
  style NODENET fill:#f8fafc,stroke:#40536e,stroke-width:2px
```

Expected: node denies at priorities 190/200 are distinct from PE inbound policy.
Gateway/DNS subnets have no NSG in this reviewed template. Private DNS is not
per-user authorization. Past connection failures are not exhaustive enforcement
tests; no new VPN/user/packet test was performed here.

<a id="aks-detail"></a>
## 5. AKS internals — separate Pod boundaries from identity permissions

**5. Trace** Vault → CSI → Kubernetes Secret → new process environment. CSI is
shared node infrastructure, not Vault inside a game Pod. Node pools/namespaces
are placement/logical scope, not packet firewalls. Cilium alone is not default-deny.
R numbers refer to the [access exercise](#access).

```mermaid
---
config:
  layout: dagre
  flowchart:
    wrappingWidth: 220
---
flowchart TB
  API@{ img: "assets/azure-icons/aks.svg", label: "R05 AKS API / managed<br/>Entra or SA JWT + RBAC", h: 48, constraint: "on" }
  subgraph CLUSTER["AKS nodes / Azure CNI Overlay and Cilium / no Internet game ingress"]
    subgraph SYSTEM["system node pool / system taint"]
      AG["R10 Agones controller/extensions<br/>Dedicated SA / cluster RBAC<br/>Health 8080 / TLS webhook 8081"]
    end
    subgraph GAME["game node pool / workload=game taint"]
      KUBE["R06 kubelet / node agent<br/>API management path / not publicly exposed"]
      subgraph LOBBYNS["namespace multiplayer-lobby / baseline"]
        SVC["R14 lobby ClusterIP Service<br/>TCP 80 / no external ingress"]
        LOBBY["R14 lobby Pod / TCP 3000<br/>Health only / SA token automount off"]
      end
      subgraph GAMENS["namespace multiplayer / game-only hostPort exception and Pod admission policy"]
        subgraph GAMEPOD["GameServer Pod / shared Pod network"]
          APP["R13 Game server / TCP 7654<br/>Shared token / authoritative state and scoring"]
          SDK["R11 Agones SDK sidecar<br/>Current app uses HTTP 9358"]
        end
        SA["R11 agones-sdk ServiceAccount<br/>Namespace RoleBinding / OIDC subject"]
        SECRET["R12 Kubernetes Secret<br/>CSI-synchronized / not manually seeded"]
      end
    end
    subgraph SHARED["kube-system / CSI DaemonSets on nodes in both pools"]
      CSI["R09 CSI + Azure provider<br/>Pinned version / projected SA token"]
    end
  end
  ID@{ img: "assets/azure-icons/identity.svg", label: "R09 game-admission managed identity<br/>Key Vault Secrets User / single-secret scope", h: 48, constraint: "on" }
  ENTRA["Microsoft Entra token endpoint<br/>Validates AKS OIDC federation"]
  VAULT@{ img: "assets/azure-icons/vault.svg", label: "R08 Key Vault / through PE<br/>Operator: Secrets Officer / game: Secrets User", h: 48, constraint: "on" }
  API -->|P01 TCP 10250 / logical kubelet path| KUBE
  KUBE -->|P01 tunnel destination TCP 7654| APP
  APP -->|P02 loopback TCP 9358 / Ready and Health| SDK
  SDK -->|P03 HTTPS 443 / SA JWT| API
  AG -->|P04 HTTPS 443 / dedicated SA| API
  API -->|P05 webhook Service 443 to Pod 8081 / TLS| AG
  CSI -->|P06 HTTPS 443 / OIDC token exchange| ENTRA
  CSI -->|P07 HTTPS 443 / N05 and N06 PE path| VAULT
  SVC -->|P08 TCP 80 to 3000 / HTTP| LOBBY
  KUBE -->|P09 TCP 3000 / health probe| LOBBY
  SA ---|C03 OIDC federation| ID
  ID ---|C04 single-secret read role| VAULT
  CSI ---|C05 synchronization controller supplies| SECRET
  SECRET ---|C06 environment injection at startup| APP
  style CLUSTER fill:#eef7ff,stroke:#0078d4,stroke-width:3px
  style GAMEPOD fill:#f0fff4,stroke:#26713b,stroke-width:2px
  style SHARED fill:#f8fafc,stroke:#40536e
```

Expected: P01 is logical port-forward, not permission to open node 10250.
Federation requires matching issuer, SA subject and audience; it is separate
from Kubernetes RBAC. Game/SDK share a Pod SA, not per-container credential
isolation. Internal SDK health is not a player endpoint. Do not rotate secrets,
grant roles or assume running credentials reload during this exercise.

<a id="ports"></a>
## 6. Ports, direction and connectivity

**6. Match** diagram IDs to destination ports. This is an exercise reference,
**not a copyable firewall allowlist**.

| IDs | Path / destination | Check |
| --- | --- | --- |
| N01/N07 | Entra/ARM/AKS API, HTTPS TCP 443 | Separate audiences, `/32` and RBAC |
| N02/N03 | VPN TLS TCP 443; tunnel DNS UDP/TCP 53 | NRPT selection is not user authorization |
| N04–N06 | Vault PE HTTPS TCP 443 | Original hostname, NSG and data RBAC |
| N08/P01 | Loopback 17654 → tunnel → game 7654; logical kubelet 10250 | Never open node management ports to players |
| N09/N10 | ACR/monitoring HTTPS TCP 443 | Pull/ingestion roles differ from build/query rights |
| P02–P04 | Local SDK HTTP 9358; API HTTPS 443 | SDK is not player authentication |
| P05–P07 | Webhook 443→8081 TLS; CSI HTTPS 443 | CA validation and projected identity |
| P08/P09 | Lobby Service 80→3000; probe 3000 | Historical default HTTP health, not login |
| X01/X02 | P2S→nodes / Internet→nodes deny | TCP game hostPorts 7000–7099→7654 do not grant ingress |

Expected: Pod DNS is not PC NRPT; outbound SNAT is not a filtering firewall.
Review the [official egress inventory](https://learn.microsoft.com/en-us/azure/aks/outbound-rules-control-egress)
for an approved cluster mode; this abbreviated table omits platform egress.

<a id="access"></a>
## 7. Resource access, permissions and authentication

**7. Classify** network reachability, authentication and authorization separately.
This reviewed-role summary is not a fresh effective-role audit.

| IDs | Boundary | Expected distinction |
| --- | --- | --- |
| R01–R04 | VPN/Entra/DNS/network | App assignment permits VPN, not resource rights; DNS/NSG do not authenticate users |
| R05 | AKS operator | Broad cluster-admin-level group rights, not player permissions |
| R06/R07 | Kubelet/ACR | `AcrPull` is not push/build; control-plane identity is separate |
| R08/R09 | Vault/CSI | Operator Secrets Officer vs game single-secret Secrets User; exact federation/version |
| R10/R11 | Agones/SDK | Controller cluster scope; SDK RoleBinding is namespace scope, not one-Pod isolation |
| R12 | Kubernetes Secret | Sensitive sync/injection, not automatic live credential reload |
| R13/R14 | Game/lobby | Shared-token admission vs health only; no account login/automatic matching |
| R15/R16 | Egress/logging | SNAT is not ingress; ingestion rights are not query rights |

Expected: Pod admission is not NetworkPolicy. Documentation HTTPS is not game TLS.
Remote player routing/tickets/matching remain separate gates.

<a id="icon-sources"></a>
## Icons and evidence

Microsoft's [Azure Architecture Icons](https://learn.microsoft.com/en-us/azure/architecture/icons/)
([V25 distribution](https://arch-center.azureedge.net/icons/Azure_Public_Service_Icons_V25.zip))
remain Microsoft-owned, **not an MIT icon set**. Use only under official terms
for diagrams/training/documentation; retain shape/color/aspect and product labels,
not game branding.

Short filenames in `assets/azure-icons` map to these originals under the distribution's `Icons/` directory. Product names are also shown beside icons.

| Published file | Official original under `Icons/` |
| --- | --- |
| `aks.svg` | `containers/10023-icon-service-Kubernetes-Services.svg` |
| `acr.svg` | `containers/10105-icon-service-Container-Registries.svg` |
| `vpn.svg` | `networking/10063-icon-service-Virtual-Network-Gateways.svg` |
| `dns.svg` | `networking/02882-icon-service-DNS-Private-Resolver.svg` |
| `dns-zone.svg` | `networking/10064-icon-service-DNS-Zones.svg` |
| `private-endpoint.svg` | `other/02579-icon-service-Private-Endpoints.svg` |
| `vault.svg` | `security/10245-icon-service-Key-Vaults.svg` |
| `identity.svg` | `identity/10227-icon-service-Managed-Identities.svg` |
| `load-balancer.svg` | `networking/10062-icon-service-Load-Balancers.svg` |
| `logs.svg` | `monitor/00009-icon-service-Log-Analytics-Workspaces.svg` |

The retained diagrams/attribution were reviewed **2026-12-13**. This **2026-12-15**
lab adaptation performs no cloud query/change or new role audit. Private logs are
not publication inputs.

Official references: [P2S protocols/auth](https://learn.microsoft.com/en-us/azure/vpn-gateway/point-to-site-about), [DNS Private Resolver](https://learn.microsoft.com/en-us/azure/dns/dns-private-resolver-overview), [Key Vault Private Link](https://learn.microsoft.com/en-us/azure/key-vault/general/private-link-service), [CSI identity/access](https://learn.microsoft.com/en-us/azure/aks/csi-secrets-store-identity-access), [AKS egress](https://learn.microsoft.com/en-us/azure/aks/outbound-rules-control-egress), [Agones 1.62 SDK RBAC](https://github.com/googleforgames/agones/blob/v1.62.0/install/helm/agones/templates/serviceaccounts/sdk.yaml), [Agones chart port defaults](https://github.com/googleforgames/agones/blob/v1.62.0/install/helm/agones/values.yaml).

<a id="updating"></a>
## Updating the drawings

For source-backed verification, run in the **authorized source root**:

```powershell
Select-String -Path .\apps\game-server\src\index.ts -Pattern 'game.input|game.snapshot|notifyAgones'
kubectl kustomize .\deploy\agones-aks
```

Expect code locations and placeholder-bearing YAML, not a cluster query.
When editing diagrams, preserve node IDs, `diagrams: true`, both language versions
and code/config evidence. The build renders Mermaid; never hand-edit generated SVG.

**Result:** one annotated player/operator/secret path and a current/design
boundary list. **Cleanup:** none; no resources were created.
[Next: Lab 05](delivery.en.html) · [Publication checks](publishing.en.html).

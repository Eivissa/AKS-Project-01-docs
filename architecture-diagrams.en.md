---
layout: default
title: Project architecture at a glance
lang: en
diagrams: true
---

# Project architecture at a glance

[한국어](architecture-diagrams.html) · [Read the architecture](architecture.en.html)

Putting the game screen and all of Azure into one drawing would make both harder to read. Start with the overview and match flow; Azure is separated into placement, network details and AKS internals. Diagrams start at their original size: on a small screen, scroll inside them or choose **Fit width**. **Open large** opens just the drawing in a new tab.

[Overview](#overview) · [Game traffic](#game-flow) · [Azure summary](#azure-layout) · **[Azure network details](#azure-network)** · [AKS internals](#aks-detail) · [Ports](#ports) · [Access and permissions](#access) · [Updating](#updating)

In the summary drawings (1 and 3), **solid lines describe current code or reviewed configuration relationships**. **Dashed lines and “planned” labels are not implemented connections**. Detailed drawings use their own legend below. Azure placement summarizes records, not live health. Baseline: **2026-12-13**.

<a id="overview"></a>
## 1. Overview — clients draw, the server decides

Godot and the browser send directions to the same server. Positions, coins, scores and time for one room live in server memory, and the server decides the result. The separate lobby HTTP API only exposes health today. The dashed login/matching path is future work.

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

Current admission uses a private-test shared token, not accounts or expiring, single-use tickets. Browser Origin is not user authentication either. See [admission protection](security.en.html) and [identity design](identity.en.html).

<a id="game-flow"></a>
## 2. Game traffic — inputs and snapshots have separate clocks

This drawing separates responsibilities in the current code. Transport/admission and game rules run in the same server process. After admission, the server binds its generated ID to the socket; client-submitted positions or scores do not overwrite server state.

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

10Hz and 20Hz are targets, not network-arrival guarantees. Input sizes, rates and send buffers are also bounded. See the [game server article](game-server.en.html) for the protocol, replay and disconnect behavior.

<a id="azure-layout"></a>
## 3. Azure placement — operator access is not player ingress

This summarizes reviewed resource relationships and placement records. Lines include management, image and secret supply relationships, not every packet route. Actual addresses, resource names and credentials are omitted.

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

Records include workloads/CSI, health/401 through the protected tunnel, two Godot windows, match start and the user's result-screen check. They do not establish Internet WSS, independent server-side final-score/winner/end-time measurements, automatic matching or match-aware retirement. Secret synchronization also does not replace running environment variables or existing connections. See the [Azure journey](azure.en.html) and [remaining operational work](operations.en.html).

<a id="azure-network"></a>
## 4. Azure details — VPN and public management are different paths

**The VPN is a private path to the vault, not direct access to nodes.** The AKS API is a public HTTPS endpoint restricted to the operator's approved public egress IP `/32`. It is not drawn inside the private VNet, and public ACR is not drawn as a Private Endpoint. The vault is managed PaaS; the PE NIC connecting to it is inside the VNet.

Boxes distinguish the PC, Azure service area, VNet and subnets. The outer Azure box does not represent one customer subscription or physical placement; managed AKS control plane and customer nodes are distinct. Subscriptions/resource groups are ownership/management boundaries, not packet filters. Actual IPs, CIDRs, resource names and account identifiers are withheld; labels describe roles. The node resource group and service resource group are not combined into an imaginary firewall.

**"Remote WSS path not configured"** means developers can test the game through a tunnel, but ordinary players do not yet have an Internet connection path. WSS is encrypted WebSocket game communication; public access needs a connection address, TLS certificate, routing to the game server and access controls.

- **N/P and an arrow**: request initiator → destination, numbered in the [port table](#ports). Responses return on the established connection; arrows do not grant reverse new connections. Only the two-headed WebSocket arrow describes input/state exchange.
- **X and a × endpoint**: a path denied by configuration, not a claim that every port was tested.
- **C and a line without arrows**: configuration, identity binding or environment injection, not a separate TCP port.
- N03 and N04 are **logical flows inside N02's VPN tunnel**. Direct PC lines do not expose DNS or the PE to the Internet.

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

Node NSG priority **190**, `DenyP2sToNodes`, denies the VPN pool to nodes; priority **200** keeps Internet inbound denied. The PE subnet enables NSG policies, allows nodes/P2S TCP 443, then denies other inbound. In contrast, this template attaches no NSG to GatewaySubnet or the DNS inbound subnet. **Private DNS does not mean only one operator can query it.**

Records show VPN sign-in, NRPT, default private DNS resolution, successful vault TLS/API access and public-path HTTP 403. Failed VPN-to-node 22/10250 connections are also recorded, but do not distinguish listening state from NSG enforcement across all ports. An unassigned VPN-user rejection test remains outstanding. Image pulls and CSI mounts have evidence; this is not a new packet trace of every line.

<a id="aks-detail"></a>
## 5. AKS internals — separate Pod boundaries from identity permissions

Node-pool boxes describe placement; namespaces describe Kubernetes logical scope. Neither is a network firewall by itself. Overlay Pod/Service address spaces are separate from the node subnet, and **using Cilium does not establish namespace default-deny**. The reviewed application manifests contain no separate NetworkPolicy.

CSI runs as DaemonSets on nodes in both pools, so it is grouped in a shared area. Key Vault does not run inside the GameServer Pod, and the game process does not log in to the vault using a password. R numbers beside products match the [access table](#access).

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

P01 describes the logical destination of `kubectl port-forward`. It does not newly trace AKS transport tunnels/Konnectivity, or instruct opening node 10250 to PCs. Controllers manage resources through the Kubernetes API; there is no controller-to-game-WS command line.

The shared token flows through `Key Vault → CSI mount/sync → Kubernetes Secret → new game-process environment`. C03 requires subject `system:serviceaccount:multiplayer:agones-sdk`, audience `api://AzureADTokenExchange` and the matching issuer. A different namespace/SA using the same client ID has a recorded mount rejection. This does not establish every negative case, including secret-write rejection.

The game and SDK share the Pod's SA. Arrows describe current code calls, not per-container security isolation of SA credentials. Agones' internal HTTP 8080 health port is not a player endpoint either.

Later records also cover a no-active-match development token rotation and Fleet 0→2 recovery. Running environment variables and existing connections still do not update automatically; rotation during an active match and rollback were not verified. This page performs no rotation or new role grant.

<a id="ports"></a>
## 6. Ports, direction and connectivity

Ports are **destination** ports. N identifies inter-resource/external flows; P identifies AKS internals. Code/deployment evidence and platform-standard requirements are distinguished. This is not a firewall allowlist to copy unchanged.

| ID | Initiator → destination | Protocol / destination port | Connectivity, protection and evidence |
| --- | --- | --- | --- |
| N01 | Operator → Entra sign-in / ARM management API | HTTPS TCP 443 | Token issuance and resource management use distinct APIs/audiences. Azure RBAC is still required for resource operations |
| N02 | Azure VPN Client → VPN gateway public IP | OpenVPN TLS TCP 443 | Entra dedicated audience and assigned user. Connection recorded; unassigned-user rejection untested |
| N03 | PC → private DNS inbound, inside VPN | DNS UDP/TCP 53 | NRPT suffix selects resolution. TCP queries/default resolution recorded; UDP was not separately measured |
| N04–N06 | PC over VPN or nodes/CSI → vault PE → vault | HTTPS TCP 443 | Original `<vault>.vault.azure.net` hostname/TLS retained. PE NSG and vault RBAC both apply; TLS/data-path evidence exists |
| N07 | Operator → public AKS API | HTTPS TCP 443 | Approved public egress IP `/32`, Entra and Kubernetes RBAC. Port-forward uses this authenticated API path too |
| N08 | Godot on the same PC → loopback forward | WS TCP 17654 → tunnel → Pod 7654 | Bound only to `127.0.0.1`; game shared token still checked. Not permission for remote plaintext WS or WSS validation |
| N09 | Kubelet → ACR and redirected blob/data endpoints | HTTPS TCP 443 | Managed identity `AcrPull`. Basic ACR has a public authenticated endpoint; remote builds need separate registry/task permissions and build egress |
| N10 | Monitoring agent → ingestion endpoints | HTTPS TCP 443 | DCR/DCRA and workspace configuration. No new per-endpoint measurement or complete agent-identity role audit |
| P01 | API management path → kubelet → game Pod | Kubelet TLS TCP 10250 / Pod TCP 7654 | Standard Kubernetes logical path; AKS transport depends on configuration. Not direct PC-to-node access |
| P02 | Game process → Agones SDK in the same Pod | HTTP TCP 9358 | Current code POSTs `/ready` and `/health`. gRPC 9357 is not this app's path; local SDK calls have no user authentication |
| P03–P04 | SDK / Agones controllers → API | HTTPS TCP 443 | Respective ServiceAccount JWTs and Kubernetes RBAC. Service routing does not change authorization scope |
| P05 | API → Agones extensions webhook | Service TCP 443 → Pod TCP 8081, TLS | Compared with the pinned chart defaults. API CA bundle validates server TLS; public allocator 8443 is not installed |
| P06–P07 | CSI provider → Entra / vault PE | HTTPS TCP 443 | Projected SA token exchange → game-admission identity → read pinned secret version |
| P08–P09 | Internal Service / kubelet → lobby | HTTP Service 80 → Pod 3000 / probe 3000 | Health only, no application authentication. Not evidence of public exposure or user login |
| X01 | P2S pool → nodes | **DENY** all ports | NSG priority 190. Failed 22/10250 connections are recorded, not an all-port listening/enforcement test |
| X02 | Internet → nodes / game hostPort | **DENY** all inbound; game TCP 7000–7099 → 7654 | An Agones Dynamic hostPort range is not an exposure rule. External WSS, auth gateway and host-port acceptance remain incomplete |

Node DNS/CoreDNS also needs UDP/TCP 53. Pods do not inherit the PC's NRPT configuration. Omitted egress includes AKS management, OS/image registries and time synchronization; UDP 1194/TCP 9000 requirements depend on the management-tunnel configuration. Compare the [official AKS egress inventory](https://learn.microsoft.com/en-us/azure/aks/outbound-rules-control-egress) with the actual cluster mode. The default outbound Load Balancer supplies SNAT, not FQDN-filtering firewall enforcement.

<a id="access"></a>
## 7. Resource access, permissions and authentication

**Network reachability, authentication and authorization are separate gates.** VPN/DNS success does not grant vault reads; Azure management rights do not replace Kubernetes or game admission permissions. This table describes reviewed settings/roles and access conditions, not a new tenant/subscription-wide audit of inherited roles, PIM or deny assignments.

| R | Resource / access method | Identity and authentication | Permission level, scope and limits |
| --- | --- | --- | --- |
| R01 | Operator PC and Entra dedicated VPN audience app / CLI and VPN Client | Interactive Entra OAuth 2.0; direct single-tenant app assignment | VPN app has `Assignment required`. Sign-in grants network eligibility, not Azure resource rights. MFA/CA follows tenant policy; phishing-resistant MFA is not claimed |
| R02 | VPN Gateway and public IP / OpenVPN 443 | Entra user token with dedicated audience, issuer and tenant | App assignment for connection. Gateway changes need separate Azure ARM rights/approval; users are not granted Network Contributor merely to connect |
| R03 | DNS Private Resolver and Private DNS zone / VPN queries and ARM configuration | No per-user OAuth on DNS queries | Private routed reachability, not user authorization. A zone VNet link is not an access grant. Changes need separate resource-level ARM rights |
| R04 | VNet, subnets, NSGs and vault PE / private IP path | PE/NSGs do not authenticate application users | Nodes/P2S→PE 443 allowed; P2S→nodes and Internet→nodes denied. PE approval and vault data roles are separate. Network edits require separate management rights |
| R05 | AKS API / `kubectl`, `kubelogin`, manual allocation and port-forward | Entra group authentication plus Kubernetes RBAC | Configured admin group has **cluster-admin-level broad privileges**. Local accounts off; Azure RBAC for Kubernetes off. API `/32` restriction also applies. Do not ship kubeconfig/allocation rights to players |
| R06 | AKS nodes and kubelet / platform agents | Kubelet managed identity and node certificates; separate control-plane identity | Kubelet: registry-scoped `AcrPull`. Control plane: VNet-scoped `Network Contributor` and kubelet-identity-scoped `Managed Identity Operator` configuration. Not shared operator/game-Pod privileges |
| R07 | ACR Basic / image pulls and approved remote build/push | Kubelet/operator Entra identities; admin and anonymous pull off | Kubelet `AcrPull` reads the registry, not push/task execution. Remote build/publication needs separately approved task/publishing rights; operator effective roles were not re-queried |
| R08 | Key Vault / operator VPN or nodes→PE HTTPS | Entra access token plus vault data RBAC | Operator: vault-scoped `Key Vault Secrets Officer`, including secret management, not just reads. Game: **single-secret-scoped** `Key Vault Secrets User`. Public access Disabled. Higher-scope Owners/access administrators can regrant rights; not absolute isolation |
| R09 | game-admission identity and CSI / OIDC federation and SecretProviderClass | Matching AKS issuer, SA subject and token-exchange audience → Entra token | Read the designated secret with pinned version. CSI add-on identity differs from game identity. No embedded password/client secret. Different-SA mount rejection recorded; not every negative/write case |
| R10 | Agones controllers/extensions / cluster API and TLS webhook | Dedicated Kubernetes SA and chart RBAC; webhook server certificate | **Cluster-scoped management permissions** include Fleet/GameServer/Pod operations. Separate from player permissions. Allocator and ping services disabled |
| R11 | `agones-sdk` SA and SDK sidecar / API 443 and local HTTP 9358 | SA JWT for API; no user authentication on local SDK HTTP | Chart ClusterRole bound through a `multiplayer` RoleBinding: GameServer `list/patch/watch`, Event `create/patch`. **Not restricted to one Pod's own resource.** Also an Azure federation subject, but separate authorization systems |
| R12 | Kubernetes Secret / CSI sync and kubelet environment injection | Kubernetes identities/RBAC of synchronization components | Not game-SA Secret lookup rights. Secret sync is not automatic application credential reload; running env/connections do not change. Read access is sensitive data access |
| R13 | Game Pod and Godot / operator loopback tunnel | Runtime shared token on Upgrade: Godot Authorization; browser token subprotocol plus Origin checks | Admitted-slot input and match start with 2+ players. Not account roles or short-lived/single-use tickets. Current AKS game configuration allows no browser Origins; do not weaken it |
| R14 | Lobby Pod and ClusterIP / internal HTTP health | Health has no user authentication; SA token automount off | User login/matching/allocation not implemented. ClusterIP/namespace alone does not establish network isolation |
| R15 | Standard Load Balancer and outbound IP / default AKS SNAT | No user login on the data path | Public egress, not configured game ingress listener, TLS termination or user authentication. AKS-managed resource changes need separate approval |
| R16 | Log Analytics and DCR/DCRA / agent ingestion and approved queries | AKS monitoring identity for ingestion; Entra plus workspace/query RBAC for queries; local auth off | Tables/retention/rules differ from ingestion/query authorization. No complete effective-role audit per agent. Queries require separate approved read permissions; players get none |

Azure Policy forcing vault public access off and game Pod admission are separate gates too. Pod admission is not a NetworkPolicy filtering namespace packets. External-player WSS/TLS, join tickets and a least-privilege automatic matcher are not implemented paths here. Documentation HTTPS is not the game's authentication/TLS gateway.

<a id="icon-sources"></a>
## Icons and evidence

Icons come from Microsoft's [official Azure Architecture Icons](https://learn.microsoft.com/en-us/azure/architecture/icons/) [V25 SVG distribution](https://arch-center.azureedge.net/icons/Azure_Public_Service_Icons_V25.zip). **Microsoft owns these icons; they are not relicensed as a general open-source/MIT icon set.** Copy, distribution and display are limited to architectural diagrams, training and documentation under the official terms. Shapes/colors are unchanged, uncropped and unrotated, with aspect ratios preserved. Product icons do not represent the game's own branding.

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

Checked **2026-12-13** against Azure/VPN Bicep, pinned Agones values, Fleet/CSI/lobby manifests, server SDK-call code and reviewed VPN/workload/match/rotation records. Private raw logs are not published. No new Azure query, deployment, role or NSG change was performed while preparing this page.

Official references: [P2S protocols/auth](https://learn.microsoft.com/en-us/azure/vpn-gateway/point-to-site-about), [DNS Private Resolver](https://learn.microsoft.com/en-us/azure/dns/dns-private-resolver-overview), [Key Vault Private Link](https://learn.microsoft.com/en-us/azure/key-vault/general/private-link-service), [CSI identity/access](https://learn.microsoft.com/en-us/azure/aks/csi-secrets-store-identity-access), [AKS egress](https://learn.microsoft.com/en-us/azure/aks/outbound-rules-control-egress), [Agones 1.62 SDK RBAC](https://github.com/googleforgames/agones/blob/v1.62.0/install/helm/agones/templates/serviceaccounts/sdk.yaml), [Agones chart port defaults](https://github.com/googleforgames/agones/blob/v1.62.0/install/helm/agones/values.yaml).

<a id="updating"></a>
## Updating the drawings

Edit Mermaid blocks in both language versions of this Markdown in the publication source. Keep node IDs stable and put components/connections on separate lines so Git differences stay readable. Record the reason and supporting code/records in the commit and [documentation WBS](wbs.en.html).

No manual image export is needed. The public repository build uses a pinned Mermaid CLI to generate SVGs and attach zoom controls. Original Markdown is retained; generated files exist only in the site build. Syntax or rendering errors stop publication. This process does not change Azure.

References checked **2026-12-13**: [Mermaid CLI](https://github.com/mermaid-js/mermaid-cli), [GitHub Mermaid support](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams), [Agones overview](https://agones.dev/site/docs/overview/).

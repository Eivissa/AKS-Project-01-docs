---
layout: default
title: 한눈에 보는 프로젝트 아키텍처
lang: ko
diagrams: true
---

# 한눈에 보는 프로젝트 아키텍처

[English](architecture-diagrams.en.html) · [구조를 글로 읽기](architecture.html)

**Lab 04 보충 — 목표:** 게임·운영자·비밀 경로를 각각 추적합니다.
**준비물:** 공개 그림은 권한 없이, 코드 확인은 승인된 소스로 진행합니다.
**화면에 맞추기**, 100%–400% 확대, **크게 보기**를 사용합니다.
확대한 그림은 드래그하며 터치·키보드 스크롤도 가능합니다.
맞춤은 100% 아래로 내려갈 수 있습니다.

[전체 구조](#overview) · [게임 통신](#game-flow) · [Azure 요약](#azure-layout) · **[Azure 네트워크 상세](#azure-network)** · [AKS 내부 상세](#aks-detail) · [포트 표](#ports) · [접근·권한 표](#access) · [수정 방법](#updating)

아래 1–7번 과제를 수행합니다. 요약 실선은 검토 코드·설정, 점선·향후는 설계입니다.
토폴로지 기준일 **2026-12-13**의 그림은 연습 자료이지 실시간 상태판이 아닙니다.
소스 확인일 **2026-12-15** 기준 선택형 직접 TLS·드레이닝은 로컬 구현되어 있으나
배포된 원격 WSS의 증거는 아닙니다.

<a id="overview"></a>
## 1. 전체 구조 — 클라이언트는 그리고, 서버는 판정한다

**1. 추적:** 방향 입력부터 서버 메모리 방까지 따라갑니다.
점선 로그인·매칭·저장 경로에는 **설계**로 표시합니다.

```mermaid
flowchart TD
  G["Godot 클라이언트"] <-->|WebSocket + JSON| S["전용 게임 서버<br/>Node.js / TypeScript"]
  B["브라우저 테스트 UI"] <-->|WebSocket + JSON| S
  S --> M["프로세스 메모리<br/>한 방 · 2–8명 · 60초"]
  G -. 향후 로그인·매칭 .-> L["로비 HTTP API<br/>현재는 health만"]
  B -. 향후 로그인·매칭 .-> L
  L -. 향후 세션·참가 티켓 .-> A["인증·매칭·서버 할당<br/>향후 구현"]
  S -. 향후 영구 결과 저장 .-> D["결과 저장소<br/>향후 구현"]
  classDef planned fill:#fff7e6,stroke:#8a5a00,stroke-dasharray:6 4
  class A,D planned
```

기대 결과: 점수는 서버가 결정하고 로비는 상태만 제공합니다.
공유 토큰·Origin은 [계정 인증](identity.html)이 아닙니다.

<a id="game-flow"></a>
## 2. 게임 통신 — 입력과 상태 전송은 서로 다른 주기로 움직인다

**2. 찾기:** 같은 서버 프로세스 안에서 소켓 ID 연결·`Game.input`·상태 방송을 찾고
제출한 점수로 상태를 덮어쓸 수 없는 이유를 설명합니다.

```mermaid
sequenceDiagram
  participant C as Godot / 브라우저
  participant T as 통신·접속 계층
  participant G as 경기 규칙
  C->>T: WebSocket 연결 + 접속 자격
  Note over T: Origin·토큰·정원·경기 상태 확인 / 서버 ID 생성
  T->>C: 참가자와 대기 상태
  C->>T: start 요청 (최소 2명)
  T->>G: 경기 시작
  C->>T: 방향 입력 (목표 10Hz)
  Note over T,G: 최근 입력 보관 / 300ms 넘은 입력은 정지
  loop 서버 갱신 — 입력 수신과 독립
    T->>G: 최근 유효 입력으로 진행
    G->>G: 위치·경계·코인·점수·시간 판정
    G->>T: 서버 상태
    T->>C: 스냅샷 (목표 20Hz)
  end
  G->>T: 60초 뒤 최종 결과 확정
  T->>C: 점수와 승패
```

기대 결과: 입력 10 Hz·상태 20 Hz는 도착 보장이 아닌 목표입니다.
[Lab 01로 확인](game-server.html)합니다.

<a id="azure-layout"></a>
## 3. Azure 배치 — 운영 경로와 플레이어 경로를 구분한다

**3. 구분:** 운영자 접근·이미지 공급·플레이어 통신을 분리합니다.
선은 검토 관계이지 모든 패킷의 경로가 아니며 식별자·비밀은 제외했습니다.

```mermaid
flowchart TD
  O["운영자 PC<br/>승인된 CLI · VPN · Godot 시험"]
  R["ACR<br/>불변 이미지 digest"]
  V["Key Vault<br/>사설 접근 · 제한된 읽기 권한"]
  subgraph AKS["AKS — 검토한 배치"]
    subgraph SYSTEM["시스템 노드 풀"]
      AG["Agones 컨트롤러"]
    end
    subgraph GAME["게임 노드 풀"]
      L["로비 Pod<br/>HTTP health"]
      GS["게임 Pod<br/>Node.js + Agones SDK"]
    end
    CSI["CSI + 워크로드 신원"]
    K["Kubernetes Secret<br/>시작 시 환경 변수로 주입"]
  end
  O -->|승인된 수동 할당| API["Kubernetes API"]
  API -->|Agones 할당 리소스| AG
  O -->|loopback 터널 경기 시험| GS
  O -->|VPN · 사설 DNS 경로| V
  R -->|이미지 Pull| L
  R -->|이미지 Pull| GS
  V -->|지정한 비밀 버전| CSI
  CSI --> K
  K --> GS
  AG -->|Fleet / GameServer 관리| GS
  P["외부 플레이어의 WSS/TLS 경로<br/>향후 구현"] -.-> GS
  classDef planned fill:#fff7e6,stroke:#8a5a00,stroke-dasharray:6 4
  class P planned
```

기대 결과: 터널은 공개 플레이어 WSS가 아니고 Secret 동기화는 실행 중 환경 변수
교체가 아닙니다. 과거 기록은 새 클러스터 검증이 아닙니다.
[오프라인 인프라 실습](azure.html).

<a id="azure-network"></a>
## 4. Azure 상세 — VPN 경로와 공용 관리 경로는 다르다

**4. 따라가기:** VPN → 사설 DNS/Vault와, 승인 운영자 출구 `/32`로 제한한
공용 AKS API HTTPS를 따로 봅니다. VPN은 직접 노드 접근이 아닙니다.
PE NIC는 VNet 안에 있지만 관리형 Vault·제어 영역은 고객 Pod가 아닙니다.
RG·구독은 관리 경계이지 방화벽이 아닙니다.

- **N/P →**: 요청 시작점·목적지이며 응답은 기존 연결을 사용합니다.
- **X/×**: 설정상 거절이며 전 포트 검사가 아닙니다.
- **C —**: 설정·신원·환경 관계이며 별도 TCP 포트가 아닙니다.
- **N03/N04**: N02 VPN 내부 논리 경로이며 인터넷 DNS/PE 공개가 아닙니다.

그림의 미구성 원격 WSS는 별도 경로·인증서/호스트명 검증·접속 승인 관문입니다.

```mermaid
---
config:
  layout: dagre
  flowchart:
    wrappingWidth: 220
---
flowchart TB
  subgraph PCBOUND["운영자 PC · Azure 밖 · 신뢰된 로컬 세션"]
    PC["R01 운영자<br/>Azure CLI · kubectl · port-forward"]
    CLIENT["R13 Godot 시험 클라이언트<br/>런타임 공유 토큰"]
    CLIENT <-->|N08 loopback TCP 17654 · WS| PC
  end
  ENTRA["R01 Microsoft Entra ID<br/>OAuth 2.0 · VPN audience 앱 할당"]
  EXTERNAL["외부 플레이어<br/>원격 WSS 경로 미구성"]
  subgraph AZURE["Azure 서비스 영역 · 단일 구독/RG나 물리 배치를 뜻하지 않음"]
    subgraph VNET["Azure Virtual Network · 사설 라우팅 경계"]
      subgraph GWNET["GatewaySubnet · NSG 없음"]
        VPN@{ img: "assets/azure-icons/vpn.svg", label: "R02 VPN Gateway<br/>OpenVPN · Entra 인증", h: 48, constraint: "on" }
      end
      subgraph DNSNET["dns-inbound · 전용 위임 서브넷 · NSG 없음"]
        DNS@{ img: "assets/azure-icons/dns.svg", label: "R03 DNS Private Resolver<br/>사설 inbound · DNS 질의에 사용자 인증 없음", h: 48, constraint: "on" }
      end
      subgraph PENET["private-endpoints · PE NSG 적용"]
        PE@{ img: "assets/azure-icons/private-endpoint.svg", label: "R04 Vault Private Endpoint<br/>nodes/P2S 출발 TCP 443만 허용", h: 48, constraint: "on" }
      end
      subgraph NODENET["nodes · 노드 NSG · 노드 공인 IP 없음"]
        NODES["R06 AKS 노드 · system / game 풀<br/>Overlay / Cilium · kubelet 관리 ID"]
      end
    end
    LB@{ img: "assets/azure-icons/load-balancer.svg", label: "R15 Standard Load Balancer<br/>공용 outbound SNAT", h: 48, constraint: "on" }
    API@{ img: "assets/azure-icons/aks.svg", label: "R05 AKS API · 공용 /32<br/>Entra + K8s RBAC", h: 48, constraint: "on" }
    VAULT@{ img: "assets/azure-icons/vault.svg", label: "R08 Azure Key Vault<br/>Public Disabled · RBAC", h: 48, constraint: "on" }
    ACR@{ img: "assets/azure-icons/acr.svg", label: "R07 ACR Basic · 공용 인증<br/>kubelet: AcrPull", h: 48, constraint: "on" }
    LOGS@{ img: "assets/azure-icons/logs.svg", label: "R16 Log Analytics<br/>공용 수집/조회 · RBAC", h: 48, constraint: "on" }
    ZONE@{ img: "assets/azure-icons/dns-zone.svg", label: "R03 Private DNS zone<br/>privatelink.vaultcore.azure.net", h: 48, constraint: "on" }
  end
  PC -->|N01 TCP 443 · 로그인| ENTRA
  PC -->|N02 TCP 443 · OpenVPN| VPN
  PC -->|N03 UDP/TCP 53 · VPN 안| DNS
  PC -->|N04 TCP 443 · VPN 안| PE
  NODES -->|N05 TCP 443 · CSI 비밀 읽기| PE
  PE -->|N06 TCP 443 · Private Link| VAULT
  PC -->|N07 TCP 443 · API와 인증된 터널| API
  API -->|P01 kubelet 경유 · 다음 그림| NODES
  NODES -->|N09 TCP 443 · 이미지 pull| ACR
  NODES -->|N10 TCP 443 · 로그 수집| LOGS
  DNS ---|C01 같은 VNet에 zone 연결| ZONE
  NODES ---|C02 공용 egress SNAT 설정| LB
  PC -- "X01 DENY · P2S → nodes 모든 포트" --x NODES
  EXTERNAL -- "X02 DENY · 인터넷 → 노드 게임 포트" --x NODES
  style VNET fill:#eef7ff,stroke:#0078d4,stroke-width:3px
  style PENET fill:#f0fff4,stroke:#26713b,stroke-width:2px
  style NODENET fill:#f8fafc,stroke:#40536e,stroke-width:2px
```

기대 결과: 노드 우선순위 190/200 거절과 PE 인바운드 정책을 구분합니다.
검토 템플릿의 Gateway/DNS 서브넷에는 NSG가 없습니다. 사설 DNS는 사용자별 인가가
아닙니다. 과거 접속 실패는 전수 보호 검사가 아니며 새 VPN·사용자·패킷 검사를 하지 않았습니다.

<a id="aks-detail"></a>
## 5. AKS 내부 상세 — Pod 경계와 신원 권한을 나눈다

**5. 추적:** Vault → CSI → Kubernetes Secret → 새 프로세스 환경 변수입니다.
CSI는 노드 공통 기반이며 Vault가 게임 Pod에 있는 것이 아닙니다.
노드 풀·namespace는 배치·논리 범위이지 패킷 방화벽이 아닙니다.
Cilium만으로 default-deny가 되지 않습니다. R은 [접근 연습](#access) 번호입니다.

```mermaid
---
config:
  layout: dagre
  flowchart:
    wrappingWidth: 220
---
flowchart TB
  API@{ img: "assets/azure-icons/aks.svg", label: "R05 AKS API · 관리형<br/>Entra / SA JWT + RBAC", h: 48, constraint: "on" }
  subgraph CLUSTER["AKS 노드 · Azure CNI Overlay / Cilium · 인터넷 게임 Ingress 없음"]
    subgraph SYSTEM["system 노드 풀 · 시스템 taint"]
      AG["R10 Agones 제어기/extensions<br/>전용 SA · 클러스터 관리 RBAC<br/>health 8080 · TLS webhook 8081"]
    end
    subgraph GAME["game 노드 풀 · workload=game taint"]
      KUBE["R06 kubelet · 노드 에이전트<br/>API 관리 경로 · 외부 공개 아님"]
      subgraph LOBBYNS["namespace multiplayer-lobby · baseline"]
        SVC["R14 lobby ClusterIP Service<br/>TCP 80 · 외부 Ingress 없음"]
        LOBBY["R14 lobby Pod · TCP 3000<br/>health만 · SA 토큰 자동 마운트 끔"]
      end
      subgraph GAMENS["namespace multiplayer · 게임 전용 hostPort 예외 + Pod admission 정책"]
        subgraph GAMEPOD["GameServer Pod · 같은 Pod 네트워크"]
          APP["R13 게임 서버 · TCP 7654<br/>공유 토큰 검사 · 상태/점수 서버 판정"]
          SDK["R11 Agones SDK sidecar<br/>현재 앱은 HTTP 9358 사용"]
        end
        SA["R11 agones-sdk ServiceAccount<br/>namespace RoleBinding · OIDC subject"]
        SECRET["R12 Kubernetes Secret<br/>CSI 동기화 · 수동 값 복사 아님"]
      end
    end
    subgraph SHARED["kube-system · 양쪽 풀의 노드별 CSI DaemonSet"]
      CSI["R09 CSI + Azure provider<br/>고정 버전 · projected SA 토큰"]
    end
  end
  ID@{ img: "assets/azure-icons/identity.svg", label: "R09 game-admission 관리 ID<br/>Key Vault Secrets User · 단일 secret 범위", h: 48, constraint: "on" }
  ENTRA["Microsoft Entra 토큰 종단점<br/>AKS OIDC 연합 검증"]
  VAULT@{ img: "assets/azure-icons/vault.svg", label: "R08 Key Vault · PE 경유<br/>운영자 Secrets Officer / 게임 Secrets User", h: 48, constraint: "on" }
  API -->|P01 TCP 10250 · 논리적 kubelet 경로| KUBE
  KUBE -->|P01 터널 목적지 TCP 7654| APP
  APP -->|P02 loopback TCP 9358 · Ready/Health| SDK
  SDK -->|P03 HTTPS 443 · SA JWT| API
  AG -->|P04 HTTPS 443 · 전용 SA| API
  API -->|P05 webhook Service 443 → Pod 8081 · TLS| AG
  CSI -->|P06 HTTPS 443 · OIDC 토큰 교환| ENTRA
  CSI -->|P07 HTTPS 443 · N05/N06 PE 경로| VAULT
  SVC -->|P08 TCP 80 → 3000 · HTTP| LOBBY
  KUBE -->|P09 TCP 3000 · health probe| LOBBY
  SA ---|C03 OIDC 연합| ID
  ID ---|C04 단일 secret 읽기 역할| VAULT
  CSI ---|C05 동기화 컨트롤러가 공급| SECRET
  SECRET ---|C06 시작 시 환경 변수 주입| APP
  style CLUSTER fill:#eef7ff,stroke:#0078d4,stroke-width:3px
  style GAMEPOD fill:#f0fff4,stroke:#26713b,stroke-width:2px
  style SHARED fill:#f8fafc,stroke:#40536e
```

기대 결과: P01은 논리 port-forward이며 노드 10250 개방 지시가 아닙니다.
연합에는 issuer·SA subject·audience 일치가 필요하며 Kubernetes RBAC와 별도입니다.
게임·SDK는 Pod SA를 공유하고 컨테이너별 자격 격리가 아닙니다.
내부 SDK health는 플레이어 종단점이 아닙니다. 실습에서 비밀 교체·역할 부여를
하거나 실행 중 자격이 자동 갱신된다고 가정하지 않습니다.

<a id="ports"></a>
## 6. 포트·방향·연결성 대조표

**6. 대조:** 그림 ID와 목적지 포트를 맞춥니다.
연습 참고표이며 **복사해서 적용할 방화벽 허용 목록이 아닙니다**.

| ID | 경로 / 목적지 | 확인 |
| --- | --- | --- |
| N01/N07 | Entra/ARM/AKS API, HTTPS TCP 443 | 별도 audience·`/32`·RBAC |
| N02/N03 | VPN TLS TCP 443, 터널 DNS UDP/TCP 53 | NRPT 선택은 사용자 인가가 아님 |
| N04–N06 | Vault PE HTTPS TCP 443 | 원래 호스트명·NSG·데이터 RBAC |
| N08/P01 | Loopback 17654 → 터널 → 게임 7654, 논리 kubelet 10250 | 플레이어에게 노드 관리 포트 개방 금지 |
| N09/N10 | ACR/모니터링 HTTPS TCP 443 | pull·수집은 빌드·조회 권한과 다름 |
| P02–P04 | 로컬 SDK HTTP 9358, API HTTPS 443 | SDK는 플레이어 인증이 아님 |
| P05–P07 | Webhook 443→8081 TLS, CSI HTTPS 443 | CA 검증·projected identity |
| P08/P09 | 로비 Service 80→3000, probe 3000 | 과거 기본 HTTP 상태이며 로그인 아님 |
| X01/X02 | P2S→nodes / Internet→nodes 거절 | TCP 게임 hostPort 7000–7099→7654는 인입 허가가 아님 |

기대 결과: Pod DNS는 PC NRPT가 아니며 outbound SNAT는 필터 방화벽이 아닙니다.
승인된 클러스터 방식에 맞게 [공식 egress 목록](https://learn.microsoft.com/en-us/azure/aks/outbound-rules-control-egress)을
검토합니다. 축약 표에는 플랫폼 egress가 생략되어 있습니다.

<a id="access"></a>
## 7. 리소스별 접근·권한·인증

**7. 분류:** 네트워크 도달·인증·인가를 나눕니다.
검토된 역할 요약이며 새로운 실효 권한 감사가 아닙니다.

| ID | 경계 | 구분할 점 |
| --- | --- | --- |
| R01–R04 | VPN/Entra/DNS/네트워크 | 앱 할당은 VPN용이지 리소스 권한 아님, DNS/NSG는 사용자 인증 아님 |
| R05 | AKS 운영자 | 넓은 cluster-admin급 그룹 권한이며 플레이어 권한 아님 |
| R06/R07 | Kubelet/ACR | `AcrPull`은 push·빌드 아님, 제어 영역 신원은 별도 |
| R08/R09 | Vault/CSI | 운영자 Secrets Officer와 게임 단일 secret Secrets User, 정확한 연합·버전 |
| R10/R11 | Agones/SDK | 컨트롤러 클러스터 범위, SDK RoleBinding은 namespace 범위이며 단일 Pod 격리 아님 |
| R12 | Kubernetes Secret | 민감한 동기화·주입이며 실행 중 자격 자동 교체 아님 |
| R13/R14 | 게임/로비 | 공유 토큰 참가와 상태 API, 계정 로그인·자동 매칭 아님 |
| R15/R16 | Egress/로그 | SNAT는 인입 아님, 수집 권한은 조회 권한과 다름 |

기대 결과: Pod admission은 NetworkPolicy가 아니고 문서 HTTPS는 게임 TLS가 아닙니다.
원격 플레이어 경로·티켓·매칭은 별도 관문입니다.

<a id="icon-sources"></a>
## 아이콘과 확인 근거

Microsoft [Azure Architecture Icons](https://learn.microsoft.com/en-us/azure/architecture/icons/)
([V25 배포본](https://arch-center.azureedge.net/icons/Azure_Public_Service_Icons_V25.zip))는
Microsoft 소유이며 **MIT 아이콘 세트가 아닙니다**. 공식 조건의 그림·교육·문서에만
사용하고 모양·색·비율·제품명을 유지합니다. 게임 브랜드로 사용하지 않습니다.

`assets/azure-icons`의 짧은 파일명은 다음 원본을 가리킨다. 제품명은 그림에도 함께 표시했다.

| 게시 파일 | 공식 배포본의 `Icons/` 아래 원본 |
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

보존한 그림·출처는 **2026-12-13** 검토 기준입니다. **2026-12-15** 실습 개편에서
클라우드 조회·변경·새 역할 감사를 하지 않습니다. 비공개 로그는 발행 입력이 아닙니다.

공식 근거: [P2S 프로토콜·인증](https://learn.microsoft.com/en-us/azure/vpn-gateway/point-to-site-about), [DNS Private Resolver](https://learn.microsoft.com/en-us/azure/dns/dns-private-resolver-overview), [Key Vault Private Link](https://learn.microsoft.com/en-us/azure/key-vault/general/private-link-service), [CSI 신원·접근](https://learn.microsoft.com/en-us/azure/aks/csi-secrets-store-identity-access), [AKS egress](https://learn.microsoft.com/en-us/azure/aks/outbound-rules-control-egress), [Agones 1.62 SDK RBAC](https://github.com/googleforgames/agones/blob/v1.62.0/install/helm/agones/templates/serviceaccounts/sdk.yaml), [Agones chart 포트 기본값](https://github.com/googleforgames/agones/blob/v1.62.0/install/helm/agones/values.yaml).

<a id="updating"></a>
## 그림을 바꿀 때

소스 대조는 **권한 있는 소스 루트**에서 실행합니다.

```powershell
Select-String -Path .\apps\game-server\src\index.ts -Pattern 'game.input|game.snapshot|notifyAgones'
kubectl kustomize .\deploy\agones-aks
```

코드 위치·자리표시자 YAML을 기대하며 클러스터 조회가 아닙니다.
그림 변경 시 노드 ID·`diagrams: true`·언어 쌍·코드/설정 근거를 유지합니다.
빌드가 Mermaid를 렌더하므로 생성 SVG를 직접 고치지 않습니다.

**결과:** 플레이어·운영자·비밀 경로와 현재/설계 경계 목록입니다.
**정리:** 만든 리소스가 없으므로 없습니다.
[다음: Lab 05](delivery.html) · [발행 검사](publishing.html).

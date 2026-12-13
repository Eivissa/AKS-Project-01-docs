---
layout: default
title: 한눈에 보는 프로젝트 아키텍처
lang: ko
diagrams: true
---

# 한눈에 보는 프로젝트 아키텍처

[English](architecture-diagrams.en.html) · [구조를 글로 읽기](architecture.html)

게임 화면부터 Azure까지 한 장에 모두 넣으면 오히려 읽기 어려워진다. 전체 구조와 경기 흐름을 먼저 보고, Azure는 요약·네트워크 상세·AKS 내부로 나눠 봤다. 그림은 원본 크기로 시작하므로 작은 화면에서는 그림 안을 스크롤하거나 **화면에 맞추기**를 누르면 된다. **크게 보기**는 그림만 새 탭으로 연다.

[전체 구조](#overview) · [게임 통신](#game-flow) · [Azure 요약](#azure-layout) · **[Azure 네트워크 상세](#azure-network)** · [AKS 내부 상세](#aks-detail) · [포트 표](#ports) · [접근·권한 표](#access) · [수정 방법](#updating)

요약 그림(1·3)의 **실선은 현재 코드 또는 검토한 구성 관계**, **점선과 ‘향후’ 표시는 아직 연결하지 않은 부분**이다. 상세 그림의 선은 아래 범례를 따른다. Azure 그림은 기록을 정리한 것이며 실시간 상태판은 아니다. 기준일은 **2026-12-13**이다.

<a id="overview"></a>
## 1. 전체 구조 — 클라이언트는 그리고, 서버는 판정한다

Godot와 브라우저는 같은 서버에 방향 입력을 보낸다. 한 방의 위치·코인·점수·경기 시간은 서버 메모리에 있고 서버가 최종 결과를 정한다. 로비는 별도 HTTP API지만 현재는 health만 제공한다. 로그인부터 자동 매칭을 거치는 점선 경로는 앞으로 만들 부분이다.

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

현재 접속 자격은 비공개 실험용 공유 토큰이다. 계정이나 만료·일회성 소비가 있는 티켓은 아니다. 브라우저의 Origin도 사용자 인증을 대신하지 않는다. [접속 보호](security.html)와 [인증 설계](identity.html)에 차이를 적었다.

<a id="game-flow"></a>
## 2. 게임 통신 — 입력과 상태 전송은 서로 다른 주기로 움직인다

아래는 현재 코드의 책임을 나눈 흐름이다. 통신·접속과 경기 규칙은 같은 서버 프로세스 안에 있다. 접속 검사를 통과하면 서버가 ID를 소켓에 연결한다. 클라이언트가 보낸 위치나 점수를 받아서 덮어쓰는 구조는 아니다.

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

10Hz와 20Hz는 목표 주기이지 네트워크 도착 시간을 보장하는 수치는 아니다. 입력 크기·빈도와 송신 버퍼도 제한한다. 상세 규약과 재경기·연결 종료 동작은 [게임 서버 글](game-server.html)에서 볼 수 있다.

<a id="azure-layout"></a>
## 3. Azure 배치 — 운영 경로와 플레이어 경로를 구분한다

이 그림은 검토한 리소스 관계와 배치 기록을 요약한다. 선은 관리·이미지·비밀 공급 관계도 포함하며 모든 패킷의 실제 라우트를 그린 것은 아니다. 실제 주소, 리소스 이름과 자격은 넣지 않았다.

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

기록에는 워크로드·CSI, 보호된 터널의 health/401, 두 Godot 창과 경기 시작·결과 화면 확인이 있다. 인터넷 WSS, 최종 점수·승자·종료 시간의 서버 측 독립 계측, 자동 매칭과 경기 종료에 맞춘 퇴역까지 검증한 것은 아니다. 비밀 동기화도 실행 중인 환경 변수나 기존 연결을 자동 교체하지 않는다. [Azure 작업 흐름](azure.html)과 [운영에 남은 일](operations.html)을 함께 보면 된다.

<a id="azure-network"></a>
## 4. Azure 상세 — VPN 경로와 공용 관리 경로는 다르다

**VPN은 Vault에 들어가는 사설 경로이지, 노드에 직접 들어가는 통로가 아니다.** AKS API는 운영자의 승인된 공인 출구 IP `/32`에서 접근하는 공용 HTTPS 종단점이다. API를 사설 VNet 안에 그리거나, 공용 ACR을 Private Endpoint처럼 그리지 않았다. Vault 자체는 관리형 PaaS이고 VNet 안에는 그 서비스로 연결하는 PE의 NIC가 있다.

사각 경계는 PC·Azure 서비스 영역·VNet·서브넷의 구분이다. 바깥 Azure 박스는 단일 고객 구독이나 물리 배치를 뜻하지 않는다. AKS의 관리형 제어 영역과 고객 노드도 구분한다. 구독/RG는 소유·관리 경계이지 패킷 필터가 아니다. 실제 IP·CIDR·리소스 이름·계정 식별자는 공개하지 않고 역할 이름을 썼다. 노드 관리 RG와 서비스 RG도 하나의 방화벽처럼 합치지 않는다.

- **N/P + 화살표**: 요청 시작점 → 목적지, 표기한 번호는 아래 [포트 표](#ports)에 대응한다. 응답은 같은 연결로 돌아오며 역방향 신규 접속을 허용한다는 뜻이 아니다. WebSocket 양방향 화살표만 입력/상태 교환을 나타낸다.
- **X + 끝의 ×**: 구성상 차단한 경로. 모든 포트를 실제 시험했다는 뜻은 아니다.
- **C + 화살표 없는 선**: 설정·신원 연결·환경 변수 공급 관계. 별도 TCP 포트가 아니다.
- N03·N04는 **N02 VPN 터널 안의 논리 흐름**이다. 그림에서 PC와 직접 이어졌다고 인터넷에 DNS/PE를 노출한 것이 아니다.

```mermaid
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
    subgraph MANAGED["VNet 밖의 Azure 관리형 서비스 · 각 접속 경로는 별도"]
      LB@{ img: "assets/azure-icons/load-balancer.svg", label: "R15 Standard Load Balancer<br/>공용 outbound SNAT · 서브넷의 VM이 아님", h: 48, constraint: "on" }
      API@{ img: "assets/azure-icons/aks.svg", label: "R05 AKS API · 공용 HTTPS<br/>승인 공인 IP /32 · Entra + K8s RBAC", h: 48, constraint: "on" }
      VAULT@{ img: "assets/azure-icons/vault.svg", label: "R08 Azure Key Vault<br/>공용 접근 Disabled · 데이터 RBAC", h: 48, constraint: "on" }
      ACR@{ img: "assets/azure-icons/acr.svg", label: "R07 ACR Basic · 인증된 공용 종단점<br/>kubelet: AcrPull · admin/anonymous 끔", h: 48, constraint: "on" }
      LOGS@{ img: "assets/azure-icons/logs.svg", label: "R16 Log Analytics · DCR/DCRA<br/>공용 수집/조회 · Entra/RBAC", h: 48, constraint: "on" }
      ZONE@{ img: "assets/azure-icons/dns-zone.svg", label: "R03 Private DNS zone<br/>privatelink.vaultcore.azure.net", h: 48, constraint: "on" }
    end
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
  style MANAGED fill:#fffaf0,stroke:#8a5a00
```

노드 NSG의 `DenyP2sToNodes` 우선순위 **190**이 VPN pool → nodes를 차단하고, **200**의 Internet inbound deny를 유지한다. PE 서브넷은 NSG 정책을 켜고 nodes/P2S의 TCP 443 허용 뒤 다른 inbound를 차단한다. 반대로 GatewaySubnet과 DNS inbound 서브넷에는 이 템플릿의 NSG가 없다. **사설 DNS라는 이유만으로 운영자 한 명만 질의할 수 있는 것은 아니다.**

배포 기록에는 VPN 로그인·NRPT·기본 DNS의 사설 해석·Vault TLS/API 성공과 공용 경로 403이 있다. VPN에서 노드의 22/10250 접속 실패도 있지만, listen 여부와 NSG 효과를 분리한 전수 검증은 아니다. 미할당 VPN 사용자의 거절 시험도 남아 있다. ACR 이미지 pull과 CSI 마운트는 확인 기록이 있지만, 모든 선을 새로 패킷 캡처한 그림은 아니다.

<a id="aks-detail"></a>
## 5. AKS 내부 상세 — Pod 경계와 신원 권한을 나눈다

아래 박스의 node pool은 배치 구분이고 namespace는 Kubernetes의 논리 범위다. 둘 다 그 자체로 네트워크 방화벽은 아니다. Overlay Pod/Service 주소 공간은 노드 서브넷과 별도이며, **Cilium 사용만으로 namespace 간 default-deny가 적용됐다고 볼 수 없다.** 검토한 애플리케이션 매니페스트에는 별도 NetworkPolicy가 없다.

CSI는 양쪽 풀의 노드에서 동작하는 DaemonSet이므로 공통 영역에 묶었다. GameServer Pod 안에 Key Vault가 있거나, 게임 프로세스가 직접 Vault 비밀번호로 로그인하는 구조가 아니다. 각 제품 아이콘 옆 R 번호는 [접근·권한 표](#access)에 대응한다.

```mermaid
flowchart TB
  API@{ img: "assets/azure-icons/aks.svg", label: "R05 AKS API · 관리형 제어 영역<br/>Entra / ServiceAccount JWT + K8s RBAC", h: 48, constraint: "on" }
  subgraph CLUSTER["AKS 노드 · Azure CNI Overlay / Cilium · 인터넷 게임 Ingress 없음"]
    subgraph SYSTEM["system 노드 풀 · 시스템 taint"]
      AG["R10 Agones controller / extensions<br/>전용 SA · chart의 클러스터 관리 RBAC<br/>내부 health HTTP 8080 · webhook TLS 8081"]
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
      CSI["R09 Secrets Store CSI + Azure provider<br/>버전 고정 secret · projected SA 토큰 사용"]
    end
  end
  ID@{ img: "assets/azure-icons/identity.svg", label: "R09 game-admission 관리 ID<br/>Key Vault Secrets User · 단일 secret 범위", h: 48, constraint: "on" }
  ENTRA["Microsoft Entra 토큰 종단점<br/>AKS OIDC issuer / subject / audience 검증"]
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
  SA ---|C03 issuer + subject + audience 연합| ID
  ID ---|C04 단일 secret 읽기 역할| VAULT
  CSI ---|C05 동기화 컨트롤러가 공급| SECRET
  SECRET ---|C06 시작 시 환경 변수 주입| APP
  style CLUSTER fill:#eef7ff,stroke:#0078d4,stroke-width:3px
  style GAMEPOD fill:#f0fff4,stroke:#26713b,stroke-width:2px
  style SHARED fill:#f8fafc,stroke:#40536e
```

P01은 `kubectl port-forward`의 논리적 목적지다. AKS의 관리 터널/Konnectivity 등 실제 운반 경로를 새로 추적한 것은 아니며 노드 10250을 PC에 열라는 설정이 아니다. 컨트롤러는 Kubernetes API를 통해 리소스를 관리한다. 컨트롤러가 게임 WS 포트에 명령을 보내는 선은 없다.

공유 토큰은 `Key Vault → CSI 마운트/동기화 → Kubernetes Secret → 새 게임 프로세스 환경 변수`로 전달된다. C03의 subject는 `system:serviceaccount:multiplayer:agones-sdk`, audience는 `api://AzureADTokenExchange`이고 issuer도 일치해야 한다. 다른 namespace/SA의 동일 client ID 사용은 마운트 거절 기록이 있다. 이것은 시크릿 쓰기 거절 등 모든 부정 시험을 마쳤다는 뜻은 아니다.

게임과 SDK는 같은 Pod의 SA를 공유한다. 위 화살표는 현재 코드의 호출 경로이지, 컨테이너별로 SA 자격이 보안 격리됐다는 주장은 아니다. Agones의 내부 HTTP 8080 health 포트도 플레이어 접속용이 아니다.

이후 개발 환경의 무경기 토큰 교체·Fleet 0→2 복구 기록도 확인했다. 하지만 실행 중인 환경 변수·기존 연결은 자동 갱신되지 않으며, 경기 중 교체와 롤백을 검증한 것은 아니다. 이 페이지는 교체 작업을 수행하거나 새 권한을 부여하지 않는다.

<a id="ports"></a>
## 6. 포트·방향·연결성 대조표

포트는 **목적지** 기준이다. `N`은 외부/리소스 사이, `P`는 클러스터 내부 상세에 대응한다. 코드·배포 기록과 플랫폼 표준 요구를 구분했으며, 이 표를 그대로 방화벽 allowlist로 복사하면 안 된다.

| 번호 | 시작점 → 목적지 | 프로토콜 / 목적지 포트 | 연결성·보호·확인 수준 |
| --- | --- | --- | --- |
| N01 | 운영자 → Entra 로그인 / ARM 관리 API | HTTPS TCP 443 | OAuth 토큰 발급과 리소스 관리는 별도 API/audience. 실제 리소스 관리에는 Azure RBAC 필요 |
| N02 | Azure VPN Client → VPN gateway 공인 IP | OpenVPN TLS TCP 443 | Entra 전용 audience·할당 사용자. 연결 성공 기록; 미할당 계정 거절은 미시험 |
| N03 | PC → 사설 DNS inbound, VPN 안 | DNS UDP/TCP 53 | NRPT suffix로 대상 선택. TCP 질의/기본 이름 해석 기록이 있고 UDP까지 별도 실측한 것은 아님 |
| N04–N06 | PC(VPN) 또는 노드/CSI → Vault PE → Vault | HTTPS TCP 443 | 원래 `<vault>.vault.azure.net` hostname/TLS 유지. PE NSG·Vault RBAC 모두 필요; TLS/데이터 경로 기록 존재 |
| N07 | 운영자 → 공용 AKS API | HTTPS TCP 443 | 승인 공인 출구 IP `/32` + Entra + Kubernetes RBAC. port-forward도 이 인증된 API 경로 사용 |
| N08 | 같은 PC의 Godot → loopback forward | WS TCP 17654 → 터널 → Pod 7654 | `127.0.0.1`에만 bind. 게임 공유 토큰도 검사. 인터넷 평문 WS 허용이나 WSS 검증이 아님 |
| N09 | kubelet → ACR 및 blob/redirect 대상 | HTTPS TCP 443 | 관리 ID `AcrPull`. Basic ACR은 공용 인증 종단점; ACR 원격 빌드에는 별도 registry/task 권한과 빌드 egress 필요 |
| N10 | 모니터링 에이전트 → 수집 종단점 | HTTPS TCP 443 | DCR/DCRA·워크스페이스 설정. 실제 종단점/agent identity별 역할·모든 수집 선의 새 실측은 미수행 |
| P01 | API 관리 경로 → kubelet → 게임 Pod | kubelet TLS TCP 10250 / Pod TCP 7654 | Kubernetes 표준 논리 경로; AKS 운반 터널은 조건별. PC→노드 직접 접속과 다름 |
| P02 | 게임 프로세스 → 같은 Pod의 Agones SDK | HTTP TCP 9358 | 현재 코드의 `/ready`, `/health` POST. gRPC 9357은 이 앱이 쓰는 경로가 아님; 로컬 SDK 호출에 사용자 인증 없음 |
| P03–P04 | SDK / Agones 컨트롤러 → API | HTTPS TCP 443 | 각각의 ServiceAccount JWT + Kubernetes RBAC. K8s 서비스 경유 여부와 API 인증 범위를 혼동하지 않음 |
| P05 | API → Agones extensions webhook | Service TCP 443 → Pod TCP 8081, TLS | 고정 chart의 기본값과 대조. API의 CA bundle로 서버 TLS 검증; allocator 8443 공개 경로는 설치하지 않음 |
| P06–P07 | CSI provider → Entra / Vault PE | HTTPS TCP 443 | projected SA 토큰 교환 → game-admission 관리 ID → 단일 secret 버전 읽기 |
| P08–P09 | 클러스터 내부 Service / kubelet → lobby | HTTP Service 80 → Pod 3000 / probe 3000 | health만 구현. 애플리케이션 인증 없음; 이것이 외부 공개나 사용자 로그인 성공을 뜻하지 않음 |
| X01 | P2S pool → nodes | 모든 포트 **DENY** | NSG 우선순위 190. 22/10250 실패 기록은 있으나 모든 포트 listen/차단 전수 시험은 아님 |
| X02 | Internet → nodes / 게임 hostPort | 모든 inbound **DENY**; 게임 TCP 7000–7099 → 7654 | Agones Dynamic hostPort 범위는 노출 허용 규칙이 아님. 외부 WSS·인증 게이트웨이·호스트 포트 검증은 미완료 |

기본 노드 DNS/CoreDNS에는 UDP/TCP 53이 필요하다. PC의 NRPT 설정을 Pod가 그대로 쓰는 것은 아니다. AKS 기본 관리 통신·OS/이미지 저장소·시간 동기화 등 생략한 egress도 있으며, 관리 터널 방식에 따라 UDP 1194/TCP 9000 등 요구가 달라진다. [공식 AKS egress 목록](https://learn.microsoft.com/en-us/azure/aks/outbound-rules-control-egress)을 클러스터 방식과 대조해야 한다. 기본 outbound Load Balancer는 SNAT 경로이지 FQDN 제한 방화벽이 아니다.

<a id="access"></a>
## 7. 리소스별 접근·권한·인증

**네트워크 도달, 인증, 인가는 각각 다른 관문이다.** VPN 연결이나 DNS 응답이 Vault 읽기 권한을 주지 않고, Azure 관리 권한이 Kubernetes 또는 게임 참가 권한을 대신하지 않는다. 아래는 검토한 설정/역할과 필요한 접근 조건이다. 전체 tenant·구독의 상속 역할/PIM/deny assignment를 새로 감사한 결과는 아니다.

| R | 리소스 / 접근 방법 | 신원·인증 | 권한 레벨·범위와 제한 |
| --- | --- | --- | --- |
| R01 | 운영자 PC, Entra의 전용 VPN audience 앱 / CLI·VPN Client | 대화형 Entra OAuth 2.0; single-tenant 앱 직접 할당 | VPN의 `Assignment required` 설정. 로그인은 네트워크 자격일 뿐 Azure 리소스 권한이 아님. MFA/CA는 tenant 정책을 따르며 phishing-resistant MFA 적용 주장은 하지 않음 |
| R02 | VPN Gateway·공인 IP / OpenVPN 443 | Entra 사용자 토큰, 전용 audience/issuer/tenant | 접속 사용자는 VPN 앱 할당 필요. gateway 변경은 별도 Azure ARM 권한·승인; 접속 사용자에게 Network Contributor를 주는 설계가 아님 |
| R03 | DNS Private Resolver·Private DNS zone / VPN의 DNS 질의, ARM 설정 | DNS 질의 자체는 사용자별 OAuth 인증 없음 | 사설 라우팅 도달성에 의존. zone VNet link는 인증/접근 허가가 아님. resolver/zone 수정은 별도 해당 ARM 리소스 권한 |
| R04 | VNet·서브넷·NSG·Vault PE / 사설 IP 경로 | PE/NSG가 애플리케이션 사용자를 인증하지 않음 | nodes/P2S→PE 443 허용, P2S→nodes 차단, Internet→nodes 차단. PE 연결 승인과 Vault 데이터 역할은 별개. 네트워크 변경은 별도 관리 권한 |
| R05 | AKS API / `kubectl`, `kubelogin`, 수동 allocation·port-forward | Entra 그룹 로그인 + Kubernetes RBAC | 설정된 관리자 그룹은 **cluster-admin급 고권한**. 로컬 계정 비활성, Kubernetes용 Azure RBAC는 비활성. API `/32`도 필요. 일반 플레이어에게 kubeconfig/할당 권한을 배포하지 않음 |
| R06 | AKS 노드·kubelet / 플랫폼 에이전트 | kubelet 관리 ID와 노드 인증서; control-plane 관리 ID는 별도 | kubelet은 ACR 범위 `AcrPull`. control-plane ID는 VNet 범위 `Network Contributor`, kubelet ID 범위 `Managed Identity Operator` 구성. 이것을 운영자/게임 Pod 권한으로 공유하지 않음 |
| R07 | ACR Basic / 이미지 pull, 승인된 원격 build/push | kubelet/운영자의 Entra 신원; admin 계정·익명 pull 끔 | kubelet `AcrPull`은 registry 읽기이며 push/task 실행 권한이 아님. 원격 build/publish는 별도 승인된 작업/게시 권한; 운영자의 전체 실효 역할은 이번에 재조회하지 않음 |
| R08 | Key Vault / VPN 또는 노드→PE HTTPS | Entra 액세스 토큰 + Vault 데이터 RBAC | 운영자는 Vault 범위 `Key Vault Secrets Officer`(읽기뿐 아니라 비밀 관리). 게임 ID는 **단일 secret 범위** `Key Vault Secrets User`. 공용 접근 Disabled. 상위 Owner/권한 관리자는 역할을 다시 부여할 수 있어 절대적 격리로 표현하지 않음 |
| R09 | game-admission 관리 ID·CSI / OIDC 연합 + SecretProviderClass | 일치하는 AKS issuer·SA subject·token-exchange audience → Entra 토큰 | 지정 secret 읽기·고정 버전 사용. CSI add-on 기본 ID와 게임 전용 ID는 다름. 게임용 새 비밀번호/client secret을 소스에 넣지 않음. 다른 SA의 마운트 거절 기록; 쓰기 등 전수 부정 시험은 아님 |
| R10 | Agones controller/extensions / 클러스터 API·TLS webhook | 전용 Kubernetes SA와 chart RBAC; webhook 서버 인증서 | Fleet/GameServer/Pod 등 관리용 **클러스터 범위 권한** 포함. 게임 참가자 권한과 구분. allocator와 ping 서비스는 비활성 |
| R11 | `agones-sdk` SA·SDK sidecar / API 443, 로컬 HTTP 9358 | API에는 SA JWT; 로컬 SDK HTTP에는 사용자 인증 없음 | chart ClusterRole을 `multiplayer` RoleBinding으로 연결: GameServer `list/patch/watch`, Event `create/patch`. **자기 Pod 한 개만의 권한은 아님.** Azure 연합의 subject로도 쓰지만 두 인가 체계는 별개 |
| R12 | Kubernetes Secret / CSI 동기화·kubelet 환경 변수 주입 | 동기화 구성요소의 Kubernetes 신원·RBAC | 게임 SA에 Secret 조회 권한을 줘서 값을 읽는 구조가 아님. Secret은 자동 암호 갱신 API가 아니며 실행 중 env/연결을 교체하지 않음. 읽기 권한은 민감한 데이터 접근 |
| R13 | 게임 Pod·Godot / operator loopback tunnel | HTTP Upgrade 때 런타임 공유 토큰. Godot는 Authorization, 브라우저는 토큰 subprotocol + Origin 검사 | 참가 슬롯의 이동 입력과 경기 시작(2명 이상). 계정별 역할·단기/일회성 티켓 아님. 현재 AKS 게임 설정은 브라우저 Origin을 허용하지 않음; 임의로 완화하지 않음 |
| R14 | lobby Pod·ClusterIP / 내부 HTTP health | 현재 health에 사용자 인증 없음; SA 토큰 자동 마운트 끔 | 사용자 로그인·매칭·할당 권한 미구현. ClusterIP/namespace만으로 네트워크 격리됐다고 주장하지 않음 |
| R15 | Standard Load Balancer·outbound IP / AKS 기본 SNAT | 데이터 경로에 사용자 로그인 없음 | 공용 egress 공급. 게임용 수신 listener/TLS 종료/사용자 인증을 제공하는 구성은 아님. AKS 관리 자원 변경은 별도 승인 범위 |
| R16 | Log Analytics·DCR/DCRA / agent 수집·승인된 조회 | 수집은 AKS 모니터링 신원, 조회는 Entra + workspace/query RBAC; local auth 끔 | 테이블/보존·수집 규칙 구성과 수집/조회 권한은 별개. agent별 실효 role 전수 확인은 하지 않음. 조회에는 별도 승인된 읽기 권한 필요; 게임 참가자 권한 없음 |

Azure Policy에 의한 Vault public 차단과 게임 Pod admission 정책도 서로 다른 관문이다. Pod 생성 정책은 namespace 간 패킷을 거르는 NetworkPolicy가 아니다. 외부 플레이어용 WSS/TLS·참가 티켓·최소 권한 자동 매처는 아직 이 그림의 연결 경로로 추가하지 않았다. 문서 사이트의 HTTPS가 게임용 인증/TLS 게이트웨이를 대신하지 않는다.

<a id="icon-sources"></a>
## 아이콘과 확인 근거

아이콘은 Microsoft [공식 Azure Architecture Icons](https://learn.microsoft.com/en-us/azure/architecture/icons/)의 [V25 SVG 배포본](https://arch-center.azureedge.net/icons/Azure_Public_Service_Icons_V25.zip)에서 가져왔다. **Microsoft 소유 아이콘으로, 일반 오픈소스/MIT 아이콘 세트로 재라이선스하지 않는다.** 공식 조건이 허용하는 아키텍처 그림·교육·문서 용도로만 복사·배포·표시한다. 원본 모양/색상을 바꾸거나 자르거나 회전하지 않고 비율을 유지했다. 제품 아이콘을 직접 만든 게임의 로고로 쓰지 않는다.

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

확인일 **2026-12-13**. 프로젝트 근거는 Azure/VPN Bicep, Agones 고정 values와 Fleet/CSI/로비 매니페스트, 서버의 SDK 호출 코드, 검토한 VPN·워크로드·경기·교체 기록이다. 비공개 원문 로그는 게시하지 않는다. 이 페이지 작성 과정에서 Azure를 새로 조회하거나 배포·권한·NSG를 바꾸지 않았다.

공식 근거: [P2S 프로토콜·인증](https://learn.microsoft.com/en-us/azure/vpn-gateway/point-to-site-about), [DNS Private Resolver](https://learn.microsoft.com/en-us/azure/dns/dns-private-resolver-overview), [Key Vault Private Link](https://learn.microsoft.com/en-us/azure/key-vault/general/private-link-service), [CSI 신원·접근](https://learn.microsoft.com/en-us/azure/aks/csi-secrets-store-identity-access), [AKS egress](https://learn.microsoft.com/en-us/azure/aks/outbound-rules-control-egress), [Agones 1.62 SDK RBAC](https://github.com/googleforgames/agones/blob/v1.62.0/install/helm/agones/templates/serviceaccounts/sdk.yaml), [Agones chart 포트 기본값](https://github.com/googleforgames/agones/blob/v1.62.0/install/helm/agones/values.yaml).

<a id="updating"></a>
## 그림을 바꿀 때

공개 게시 원본의 이 Markdown과 영어판 안에 있는 Mermaid 블록을 함께 고친다. 노드 ID는 유지하고 구성요소·연결을 한 줄씩 적으면 Git에서 차이가 잘 보인다. 바꾼 이유와 확인한 구현·기록은 커밋과 [문서 WBS](wbs.html)에 남긴다.

그림 파일을 손으로 다시 내보낼 필요는 없다. 공개 저장소의 빌드가 고정 버전 Mermaid CLI로 SVG를 만들고 확대 도구를 붙인다. 원본 Markdown은 그대로 보존하고 생성물은 사이트 빌드에서만 사용한다. 문법이나 렌더링이 잘못되면 게시를 중단한다. 이 흐름은 Azure를 변경하지 않는다.

공식 자료 확인 **2026-12-13**: [Mermaid CLI](https://github.com/mermaid-js/mermaid-cli), [GitHub의 Mermaid 지원](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams), [Agones 개요](https://agones.dev/site/docs/overview/).

---
layout: default
title: 한눈에 보는 프로젝트 아키텍처
lang: ko
diagrams: true
---

# 한눈에 보는 프로젝트 아키텍처

[English](architecture-diagrams.en.html) · [구조를 글로 읽기](architecture.html)

게임 화면부터 Azure까지 한 장에 모두 넣으면 오히려 읽기 어려워진다. 여기서는 전체 구조, 한 경기의 통신, Azure 배치를 나눠 봤다. 그림은 원본 크기로 시작하므로 작은 화면에서는 그림 안을 스크롤하거나 **화면에 맞추기**를 누르면 된다. **크게 보기**는 그림만 새 탭으로 연다.

[전체 구조](#overview) · [게임 통신](#game-flow) · [Azure 배치](#azure-layout) · [수정 방법](#updating)

전체 구조와 Azure 그림의 **실선은 현재 코드 또는 검토한 구성 관계**, **점선과 ‘향후’ 표시는 아직 연결하지 않은 부분**이다. Azure 그림은 기록을 정리한 것이며 실시간 상태판은 아니다. 기준일은 **2026-12-13**이다.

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
  L -. 향후 세션·참가 티켓 .-> A["인증·자동 매칭<br/>향후 구현"]
  A -. 향후 서버 할당 연계 .-> S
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

<a id="updating"></a>
## 그림을 바꿀 때

공개 게시 원본의 이 Markdown과 영어판 안에 있는 Mermaid 블록을 함께 고친다. 노드 ID는 유지하고 구성요소·연결을 한 줄씩 적으면 Git에서 차이가 잘 보인다. 바꾼 이유와 확인한 구현·기록은 커밋과 [문서 WBS](wbs.html)에 남긴다.

그림 파일을 손으로 다시 내보낼 필요는 없다. 공개 저장소의 빌드가 고정 버전 Mermaid CLI로 SVG를 만들고 확대 도구를 붙인다. 원본 Markdown은 그대로 보존하고 생성물은 사이트 빌드에서만 사용한다. 문법이나 렌더링이 잘못되면 게시를 중단한다. 이 흐름은 Azure를 변경하지 않는다.

공식 자료 확인 **2026-12-13**: [Mermaid CLI](https://github.com/mermaid-js/mermaid-cli), [GitHub의 Mermaid 지원](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams), [Agones 개요](https://agones.dev/site/docs/overview/).

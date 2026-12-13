---
layout: default
title: 게임 통신 — 프로토콜과 동기화 알고리즘
lang: ko
diagrams: true
---

# 게임 통신 — 프로토콜과 동기화 알고리즘

[English](game-networking.en.html) · [아키텍처 그림](architecture-diagrams.html) · [서버 구현](game-server.html)

게임 통신을 이야기할 때 TCP, WSS, RPC, 예측을 한 줄에 나열하면 헷갈리기 쉽다. 이들은 같은 종류의 선택지가 아니다. **데이터를 전달하는 기반**, **메시지를 주고받는 규칙**, **늦게 도착한 상태를 화면에 보여 주는 방법**을 나눠 보면 이해하기 쉽다.

[접속 경로](#routes) · [프로토콜 관계](#protocols) · [현재 메시지 흐름](#messages) · [동기화 알고리즘](#algorithms) · [엔진과 MMORPG](#engines) · [언리얼 공식 동기화 문서](#unreal-sync) · [검증 방법](#validation) · [공식 자료](#references)

그림은 **화면에 맞추기**, 확대·축소, **크게 보기**를 지원한다. **접속 경로 그림의 실선은 검토한 현재 코드·접속 기록**, **점선과 ‘향후’ 표시는 미구현 설계**다. 프로토콜 그림은 계층 관계를 나타내고 마지막 알고리즘 그림은 전체가 향후 개념 설계다. 알고리즘 예시는 현재 게임에 추가한 기능이 아니다.

<a id="routes"></a>
## 1. 한눈에 보는 접속 경로

현재 게임 서버는 Node.js의 WebSocket 서버다. Godot는 `WebSocketPeer`, 브라우저는 기본 `WebSocket` API를 사용하고 둘 다 JSON 메시지를 보낸다. Godot 고수준 멀티플레이 RPC와 Node.js 서버가 바로 호환되는 구조는 아니다.

```mermaid
---
config:
  layout: dagre
  flowchart:
    wrappingWidth: 180
---
flowchart TB
  subgraph PC["개발자 PC · 로컬 시험"]
    C["Godot / 브라우저<br/>입력 송신 · 상태 표시"]
    L["로컬 게임 서버<br/>WebSocket · TCP 7654"]
    T["kubectl port-forward<br/>loopback TCP 17654"]
    C <-->|WS + JSON · 로컬 7654| L
    C <-->|WS + JSON · 로컬 17654| T
  end
  API["AKS API<br/>HTTPS 443 · 운영자 인증/RBAC"]
  S["AKS 게임 Pod<br/>게임 프로세스 TCP 7654"]
  T <-->|인증된 API 터널| API
  API <-->|port-forward · Pod 7654로 전달| S
  P["일반 플레이어<br/>인터넷 접속"]
  H["HTTPS 로그인·매칭<br/>향후 구현"]
  W["공개 WSS 접속점<br/>TLS 처리·인증·라우팅 · 향후"]
  P -. 향후 HTTPS API .-> H
  H -. 향후 접속 주소·참가 티켓 .-> P
  P -. 향후 WSS 게임 연결 .-> W
  W -. 향후 게임 서버 연결 .-> S
  classDef planned fill:#fff7e6,stroke:#8a5a00,stroke-dasharray:6 4
  class P,H,W planned
```

두 로컬 경로는 대안이다. 로컬 서버에 직접 연결하거나, 운영자 인증을 거친 터널로 AKS Pod에 연결한다. API 이후의 선은 논리적인 port-forward 경로이며 플랫폼 관리 통신의 모든 포트를 그린 것은 아니다. 브라우저 시험 UI에는 허용된 Origin과 환경별 접속 자격도 필요하다.

**일반 플레이어가 인터넷으로 연결하는 WSS 경로는 아직 구성하지 않았다.** TLS는 서버에서 직접 처리하거나 게이트웨이에서 종료할 수 있지만 아직 선택·구현·검증한 접속점은 아니다. 게임 hostPort 범위가 있다고 인터넷 접속이 허용되는 것도 아니다. 자세한 네트워크 경계는 [Azure 상세 그림](architecture-diagrams.html#azure-network)을 참고하면 된다. GitHub Pages의 HTTPS는 문서 사이트용이지 게임 연결용이 아니다.

<a id="protocols"></a>
## 2. TCP와 WSS는 같은 층이 아니다

| 구분 | 하는 일 | 게임에서 알아둘 점 |
| --- | --- | --- |
| TCP | 순서 있는 바이트 스트림, 손실 재전송 | 메시지 경계는 별도로 정해야 한다. 연결이 끊긴 뒤의 복구는 애플리케이션 책임이다 |
| UDP | 데이터그램 전달 | 기본적으로 전달·순서·중복 제거를 보장하지 않는다. 필요한 신뢰성·혼잡 제어·보호는 상위 계층에서 설계한다 |
| WS | TCP 위에서 연결을 유지하며 메시지 교환 | 메시지 경계를 제공한다. 텍스트뿐 아니라 바이너리도 가능하지만 현재 게임은 JSON 텍스트만 받는다 |
| WSS | WebSocket을 TLS로 보호 | 현재 설명하는 TCP 기반 WebSocket에 암호화를 더한 것이다. TCP 재전송으로 인한 지연은 남는다 |
| HTTPS API | 암호화된 HTTP 요청·응답 | 로그인·매칭·상점 같은 서비스에 사용할 수 있다. 게임의 지속 연결과 역할이 다르다 |

```mermaid
flowchart TB
  DATA["게임 의미<br/>이동 입력 · 상태 · 점수"]
  JSON["현재 메시지 표현<br/>JSON 텍스트"]
  WS["WebSocket<br/>메시지 경계 · 지속 연결"]
  PLAIN["WS · 현재 로컬 경로<br/>별도 TLS 없음"]
  TLS["WSS · 원격 경로 설계<br/>TLS 암호화 · 향후"]
  TCP["TCP<br/>순서 있는 바이트 전달 · 손실 재전송"]
  DATA --> JSON --> WS
  WS --> PLAIN --> TCP
  WS -. 향후 원격 연결 .-> TLS
  TLS --> TCP
  ALT["다른 게임의 선택지<br/>자체 메시지 규약 + UDP 전송"]
  DATA -. 현재 서버와 다른 구현 .-> ALT
  classDef planned fill:#fff7e6,stroke:#8a5a00,stroke-dasharray:6 4
  class TLS,ALT planned
```

TCP도 TLS로 보호할 수 있으므로 암호화를 위해 반드시 WebSocket이 필요한 것은 아니다. WSS는 TCP보다 한 단계 빠른 전송 방식도 아니다. TCP에서 일부 데이터가 유실되면 재전송을 기다리는 동안 뒤의 데이터도 애플리케이션에 전달되지 못할 수 있다. 게임 전체의 체감 지연은 전송 방식뿐 아니라 입력 주기, 서버 처리, 버퍼와 렌더링에도 영향을 받는다.

**암호화와 참가 권한은 별개다.** 현재 공유 토큰은 비공개 시험용 접속 자격이며 사용자 계정이나 만료·일회성 소비가 있는 티켓이 아니다. Godot는 Authorization 헤더를 사용한다. 브라우저는 임의 Authorization 헤더를 넣을 수 없어 시험용 서브프로토콜로 자격을 전달한다. 실제 값은 URL·문서·소스·로그에 넣지 않는다. [접속 보호](security.html)와 [인증 설계](identity.html)에 차이를 정리했다.

<a id="messages"></a>
## 3. 지금 게임이 실제로 주고받는 것

서버는 참가자 ID를 생성해 소켓에 연결한다. 클라이언트가 보내는 것은 경기 시작 요청과 이동 방향이며 위치·점수·승자를 제출하는 메시지는 없다.

```json
{"type":"start"}
```

```json
{"type":"input","x":0,"y":1}
```

| 방향 | 메시지 | 의미 |
| --- | --- | --- |
| 클라이언트 → 서버 | `start` | 경기 시작 요청. 대기 조건·참가 인원은 서버가 확인한다 |
| 클라이언트 → 서버 | `input`, `x`, `y` | 각 축 -1~1의 유한한 방향 수치. 대각선 이동 속도는 서버가 정규화한다 |
| 서버 → 클라이언트 | `welcome`, `playerId` | 서버가 발급한 참가자 ID |
| 서버 → 클라이언트 | `room`, `players`, `maxPlayers` | 현재 연결된 ID 목록과 정원 |
| 서버 → 클라이언트 | `state` | `phase`, `durationMs`, `remainingMs`, `arena`, `players`, `coins`, `winners`를 담은 전체 상태 |
| 서버 → 클라이언트 | `error`, `message` | 잘못된 입력이나 경기 시작 실패 등 예상 가능한 오류 |

```mermaid
sequenceDiagram
  participant C as Godot / 브라우저
  participant N as 서버 통신 계층
  participant G as 서버 경기 규칙
  C->>N: WebSocket 연결 + 환경별 접속 자격
  N->>N: Origin·토큰·준비 상태·정원 검사
  N-->>C: welcome + room + state
  C->>N: start
  N->>G: 인원·경기 상태 확인 후 시작
  N-->>C: 전체 state
  par 독립적인 입력 송신 주기
    loop 경기 중 입력 · 100ms 간격 설정
      C->>N: input(x,y) · 위치/점수 없음
      N->>N: 크기·빈도·JSON·형식·수치 검사
      N->>G: 소켓의 ID에 방향 입력 적용
    end
  and 독립적인 상태 방송 주기
    loop 전체 상태 방송 · 50ms 간격 설정
      N->>G: 단조 시각 기준 경기 계산·snapshot
      G-->>N: 위치·코인·점수·시간·승자
      N-->>C: 전체 state
      C->>C: 서버 상태로 화면 갱신
    end
  end
  Note over N,G: 경기 시작 후 60초 경계에서 results 판정
  N-->>C: state(phase=results,winners)
```

이 그림의 두 반복은 설정된 송신 주기를 나눈 것이며 입력을 모두 받은 뒤에만 상태를 보내는 순서가 아니다.

- **입력 10Hz, 상태 방송 20Hz 설정:** 각각 100ms와 50ms 간격이다. 프레임률이나 인터넷 지연을 보장하는 수치가 아니다.
- **서버 권위 판정:** 서버가 방향을 정규화하고 이동 속도·맵 경계·코인 획득·점수·60초 종료를 계산한다. Godot는 검증한 스냅샷의 위치를 그린다.
- **시간 처리:** `performance.now()`를 사용한다. 경기 계산은 입력 수신·상태 조회 때도 호출되므로 엄밀한 고정 20Hz 물리 시뮬레이션은 아니다. 한 번의 이동 계산에서 경과 시간은 최대 100ms까지만 반영한다.
- **오래된 입력 만료:** 300ms 넘게 갱신되지 않은 방향은 이동에 쓰지 않는다. 긴 멈춤을 무제한 따라잡거나 자동으로 재접속하는 기능은 아니다.
- **경기 종료:** 서버가 종료 경계를 판단한 뒤 최종 상태를 보낸다. 클라이언트가 그 상태를 받는 시각까지 정확히 60초라는 뜻은 아니다.

접속별 입력 메시지는 최대 1KiB, 고정 1초 집계 구간의 메시지는 30개까지다. 송신 대기 데이터와 다음 메시지가 합쳐 64KiB를 넘으면 느린 연결을 종료하고, ping/pong으로 응답 없는 연결을 정리한다. WebSocket 압축은 꺼져 있다. Godot는 수신 형식·크기·수치를 검증하지만 브라우저가 동일한 수신 제한을 갖췄다고 설명하지 않는다.

현재는 한 방의 **전체 상태를 모든 참가자에게 방송**한다. 입력 일련번호, 처리 완료 입력 ACK, 스냅샷 tick, 예측·보간·델타 전송·관심 영역 분리는 아직 없다. 단순한 구조를 선택한 것이지 MMORPG 규모의 효율을 검증한 것은 아니다.

<a id="algorithms"></a>
## 4. 지연과 동기화를 다루는 알고리즘

**아래는 확장할 때 검토할 방법이다. 현재 구현된 서버 권위 판정·스냅샷 방송과 구분한다.** WSS를 켠다고 이 기능들이 자동으로 생기지는 않는다.

### 내 캐릭터: 예측과 서버 재조정

클라이언트 예측은 입력 직후 내 캐릭터를 로컬에서 먼저 움직여 서버 응답을 기다리는 느낌을 줄이는 방법이다. 최종 위치를 클라이언트가 결정한다는 뜻은 아니다.

서버 재조정(reconciliation)은 서버의 권위 상태로 돌아간 뒤 아직 서버가 처리하지 않은 내 입력을 다시 적용하는 방식이다. 이를 위해 입력 순번·보관 이력·처리 완료 ACK와 서로 맞는 시뮬레이션 규칙이 필요하다. 오류를 부드럽게 보정하는 화면 처리와 재시뮬레이션의 CPU 비용도 검토해야 한다.

```mermaid
sequenceDiagram
  participant C as 내 클라이언트 · 향후
  participant S as 권위 서버 · 향후
  participant R as 다른 플레이어 화면 · 향후
  Note over C,R: 개념 설계 · 현재 메시지 규약에는 seq/ACK가 없음
  C->>C: 입력 101 보관 + 로컬 예측 이동
  C->>S: 입력 순번 101과 방향
  C->>C: 다음 입력 102도 보관·예측
  S->>S: 입력 검증 + 권위 시뮬레이션
  S-->>C: 권위 상태 + 처리 완료 순번 101
  C->>C: 101까지 제거, 권위 상태로 복귀
  C->>C: 미확인 입력 102부터 다시 적용
  S-->>R: 시각/tick이 있는 스냅샷
  R->>R: 스냅샷 버퍼 + 보간하여 표시
```

지금 서버는 불필요한 입력 필드를 거절하고 상태에 처리 완료 ACK를 담지 않는다. 따라서 이 그림의 순번을 현재 메시지에 그대로 붙여 보내면 안 된다. 실제 도입 시 서버·Godot·브라우저 규약과 시험을 함께 바꿔야 한다.

### 다른 캐릭터: 보간과 외삽

보간(interpolation)은 조금 과거의 두 스냅샷 사이를 부드럽게 그리는 방법이다. 예를 들어 위치 `p0`, `p1` 사이에서 `p = (1-a) × p0 + a × p1`, `0 ≤ a ≤ 1`로 표시한다. 이때 `a`는 렌더링할 시각과 두 스냅샷의 시각에서 구한다. 버퍼는 지터를 숨기지만 의도적인 표시 지연을 더한다.

외삽(extrapolation)은 다음 상태가 늦었을 때 마지막 위치·속도로 짧게 앞을 예상하는 방법이다. 데드 레코닝은 운동 모델까지 사용하는 추정일 수 있다. 급회전·충돌에서 틀리기 쉬워 최대 추정 시간과 보정 정책이 필요하며 계속 무한히 움직이면 안 된다. 내 입력으로 게임을 재시뮬레이션하는 예측과는 다른 방법이다.

### 판정: 지연 보상

지연 보상(lag compensation)은 서버가 보관한 과거 위치·충돌 상태를 조회해 플레이어가 봤던 시점의 명중 여부 등을 판단하는 방법이다. 네트워크 지연 자체를 제거하는 기술은 아니다. 되돌아볼 최대 시간, 클라이언트 시각 검증, 이력이 없는 요청의 처리와 공정성 정책이 필요하다. 현재 코인 게임은 입력 수신·서버 계산 시점에 판정하며 과거 충돌 상태를 되감지 않는다.

### 규모: 관심 영역과 델타 전송

관심 영역(AOI/interest management)은 플레이어에게 필요한 가까운 엔티티·같은 지역·파티 정보를 골라 보내는 방법이다. 서버의 전체 권위 상태는 유지하되 연결별 복제 대상을 줄인다. 단순 반경 검사에서 공간 격자·트리·구역 분리로 확장할 수 있지만 숨길 정보의 권한 검사와 입장·퇴장/생성·삭제 처리를 빼면 안 된다.

델타 전송은 양쪽이 아는 기준 스냅샷에 대해 바뀐 필드만 보내는 방법이다. 전송량을 줄일 수 있지만 기준 상태의 식별·일치, 삭제 표현, 기준 유실·재접속 때의 전체 재동기화가 필요하다. JSON을 바이너리로 바꾸는 것, 압축하는 것, 델타를 보내는 것은 서로 다른 최적화다. 현재 게임은 전체 JSON 상태를 보낸다.

### 도입 순서를 잡는다면

우선 RTT·지터·송수신량·느린 연결·서버 처리 시간을 계측하고 실제 이동이 불편한지 확인한다. 다른 캐릭터의 보간과 내 캐릭터의 예측/재조정은 별도로 평가한다. 방이나 월드가 커질 때 AOI·델타를 검토하고, 과거 명중 판정이 필요한 전투를 만들 때 지연 보상을 설계한다. 이것은 검토 순서이지 확정된 개발 일정이나 구현 완료 목록이 아니다.

<a id="engines"></a>
## 5. 언리얼·유니티·대형 MMORPG는 무엇을 쓰나

- **언리얼:** 기본 게임 복제는 UDP 기반 드라이버와 Replication/RPC를 사용한다. Reliable RPC는 필요한 재전송을 엔진 계층에서 제공하며 ‘Reliable = TCP’가 아니다. 사용자 정의 드라이버나 별도 서버를 쓰면 방식이 달라진다.
- **유니티:** 공식 Unity Transport는 UDP와 WebSocket을 지원하고 신뢰성·순서 같은 파이프라인 기능을 선택할 수 있다. 브라우저용 Unity Transport는 클라이언트 WebSocket 경로를 사용한다. 모든 Unity 게임이 같은 라이브러리·프로토콜을 쓰는 것은 아니다.
- **Godot:** ENet·WebRTC·WebSocket 등의 선택지가 있다. 여기서는 기존 Node.js 서버와 맞추기 위해 `WebSocketPeer`와 JSON을 쓴다. 고수준 RPC의 도입은 별도 호환성 작업이다.
- **대형 MMORPG:** 엔진 이름이나 장르만으로 전송 방식을 알 수 없다. Guild Wars 2의 공식 지원 자료는 TCP 80·443·6112를 안내하지만 그 표만으로 내부 메시지 규약·모든 서비스의 통신·WSS 사용 여부를 단정하지 않는다.

‘큰 게임이면 무조건 UDP’, ‘MMORPG면 WSS’, ‘TCP는 게임에 못 쓴다’는 식으로 고를 수는 없다. 플랫폼 제약·반응성·전달 보장·서버 규모를 함께 봐야 한다. 다른 엔진의 네트워크 알고리즘 설명은 원리 비교이며 해당 패키지를 이 프로젝트에 도입한 것이 아니다.

<a id="unreal-sync"></a>
### 언리얼의 동기화 흐름과 공식 문서

**언리얼의 기본 IP 네트워크 드라이버를 사용하는 게임플레이 복제는 UDP 기반이다.** 중요한 RPC를 Reliable로 지정해도 TCP 연결로 바뀌는 것은 아니다. 엔진이 수신 확인(ACK)과 재전송을 처리한다. 그렇다고 언리얼 게임 전체가 TCP를 쓰지 않는다는 뜻은 아니다. 로그인·다운로드·별도 서비스는 HTTPS/TCP를 사용할 수 있고, 사용자 정의 드라이버나 서버를 쓰는 게임은 따로 확인해야 한다.

기본 클라이언트/서버 모델에서는 사용자끼리 모든 상태를 직접 교환하는 것이 아니라 서버가 권위 상태를 관리하고 각 클라이언트에 필요한 Actor 상태를 복제한다. 캐릭터 이동은 로컬 예측으로 반응성을 높이면서 서버 검사·보정을 함께 사용할 수 있다.

Epic 공식 문서는 다음 순서로 읽으면 된다.

1. [Actor 복제 상세 흐름](https://dev.epicgames.com/documentation/unreal-engine/detailed-actor-replication-flow-in-unreal-engine): 서버의 NetDriver가 연결별로 관련 Actor를 고르고 우선순위와 변경된 속성을 처리하는 과정.
2. [RPC 공식 설명](https://dev.epicgames.com/documentation/unreal-engine/remote-procedure-calls-in-unreal-engine): Server/Client/NetMulticast 호출과 Reliable/Unreliable의 차이. Reliable RPC를 수신 확인까지 재전송하는 규칙도 설명한다.
3. [Character Movement의 네트워크 동기화](https://dev.epicgames.com/documentation/unreal-engine/understanding-networked-movement-in-the-character-movement-component-for-unreal-engine): 내 캐릭터의 예측·SavedMoves, 서버 검사·이동 보정, 다른 캐릭터의 네트워크 스무딩.

이 문서들은 언리얼의 동기화를 이해하기 위한 비교 자료다. 현재 Node.js/Godot 게임에 언리얼 복제나 이동 예측을 추가한 것은 아니다.

<a id="validation"></a>
## 6. 구현할 때 확인할 것

1. **접속과 권한:** 올바른 TLS 인증서·hostname, 잘못된 자격/Origin 거절, 허용되지 않은 원격 평문 WS 차단을 각각 확인한다.
2. **메시지와 판정:** 형식·크기·빈도·유한한 수치를 검사하고 위치·점수 조작, 대각선 속도, 입력 만료, 경기 종료 경계를 시험한다.
3. **동기화:** 지연·지터·패킷 손실·중복·역순·재접속을 전송 특성에 맞게 재현한다. TCP는 바이트 순서를 보장하지만 손실로 생기는 지연·연결 종료는 여전히 시험해야 한다.
4. **새 알고리즘:** 예측 오차·재시뮬레이션 비용, 보간 버퍼 부족, 지연 보상 한계, AOI 정보 노출, 델타 기준 유실과 전체 복구를 확인한다.
5. **부하:** 실제 동시 접속과 서버/클라이언트 비용을 측정한다. 설정된 20Hz나 단위 시험만으로 대형 MMORPG 성능을 주장하지 않는다.

이 글은 코드·기존 접속 기록·공식 자료를 대조한 문서다. 문서 게시를 위해 새 게임 부하 시험, 원격 WSS 시험, Godot 실행이나 Azure 변경을 수행했다는 뜻은 아니다. [로컬 검증 범위](local-development.html)와 [운영에 남은 일](operations.html)을 함께 보면 된다.

<a id="references"></a>
## 공식 자료와 확인 범위

확인일: **2026-12-14**. 현재 동작은 서버의 통신·경기·접속 보호 코드와 Godot/브라우저 송수신 코드를 읽고 정리했다. Azure 접속은 기존 기록 기준이며 실시간 상태를 새로 조회하지 않았다. 아래 엔진 자료는 각각의 구현 예시이고 이 게임에 같은 기능이 있다는 증거는 아니다.

- [WebSocket 규격 · TCP 위의 handshake와 메시지 framing](https://www.rfc-editor.org/rfc/rfc6455.html)
- [Godot WebSocket · TCP·WS/WSS·네이티브/웹 지원](https://docs.godotengine.org/en/stable/tutorials/networking/websocket.html)
- [Godot 고수준 멀티플레이 · 전송 방식과 플랫폼 차이](https://docs.godotengine.org/en/stable/tutorials/networking/high_level_multiplayer.html)
- [Unity Transport · UDP/WebSocket과 선택적 신뢰성](https://docs.unity3d.com/Packages/com.unity.transport@7.0/manual/index.html)
- [Unity 예측·권위 상태 보정·재시뮬레이션](https://docs.unity3d.com/Packages/com.unity.netcode@7.1/manual/intro-to-prediction.html)
- [Unity 보간·버퍼·외삽](https://docs.unity3d.com/Packages/com.unity.netcode@1.4/manual/interpolation.html)
- [Unity 물리 이력과 지연 보상](https://docs.unity3d.com/Packages/com.unity.netcode@1.0/manual/physics.html)
- [Unity 관심 영역·복제 최적화](https://docs.unity3d.com/Packages/com.unity.netcode@1.0/manual/optimizations.html)
- [Unity 스냅샷·델타 압축·RPC의 역할](https://docs.unity3d.com/Packages/com.unity.netcode@1.0/manual/ghost-snapshots.html)
- [Epic 네트워킹 · Replication과 Reliable/Unreliable RPC](https://dev.epicgames.com/documentation/unreal-engine/networking-overview-for-unreal-engine)
- [Epic Actor 복제 상세 흐름](https://dev.epicgames.com/documentation/unreal-engine/detailed-actor-replication-flow-in-unreal-engine)
- [Epic RPC와 전달 신뢰성](https://dev.epicgames.com/documentation/unreal-engine/remote-procedure-calls-in-unreal-engine)
- [Epic Character Movement의 예측·서버 보정·스무딩](https://dev.epicgames.com/documentation/unreal-engine/understanding-networked-movement-in-the-character-movement-component-for-unreal-engine)
- [Guild Wars 2 공식 TCP 포트 안내](https://help.guildwars2.com/hc/en-us/articles/115015788327-Configuring-your-Router-and-Firewall-Ports)

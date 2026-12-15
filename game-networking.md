---
layout: default
title: 게임 통신 — 프로토콜과 동기화 알고리즘
lang: ko
diagrams: true
---

# 게임 통신 — 프로토콜과 동기화 알고리즘

[English](game-networking.en.html) · [아키텍처 그림](architecture-diagrams.html) · [서버 구현](game-server.html)

**Lab 02 보충 — 목표:** 메시지를 관찰하고 구현된 상태 방송과 향후 동기화 알고리즘을
구분합니다. **준비물:** [두 탭 실습](browser-client.html).
읽기만 한다면 공개 그림으로 진행할 수 있습니다.

[접속 경로](#routes) · [프로토콜 관계](#protocols) · [현재 메시지 흐름](#messages) · [동기화 알고리즘](#algorithms) · [엔진과 MMORPG](#engines) · [언리얼 공식 동기화 문서](#unreal-sync) · [검증 방법](#validation) · [공식 자료](#references)

**화면에 맞추기**, 100%–400% 확대, **크게 보기**를 사용합니다.
확대한 그림은 드래그하고 터치·키보드 스크롤도 사용할 수 있습니다.
맞춤은 100% 아래로 내려갈 수 있습니다. 접속 실선은 검토 코드·기록,
점선·향후는 설계입니다. 마지막 알고리즘 그림 전체는 **미구현**입니다.

<a id="routes"></a>
## 1. 한눈에 보는 접속 경로

**1. 추적:** Godot `WebSocketPeer`와 브라우저 `WebSocket`에서 같은 Node JSON
서버까지 따라갑니다. Godot 고수준 RPC를 사용하지 않습니다.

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

기대 결과: 로컬 접속과 승인된 운영자 터널을 구분합니다.
기존 그림의 향후 WSS는 **원격 플레이어 인입**입니다.
선택형 Node 직접 TLS는 로컬 구현되어 있으나 배포된 원격 접속점의 증거는 아닙니다.
hostPort·Pages HTTPS가 인터넷 WSS를 제공하지 않습니다.

<a id="protocols"></a>
## 2. TCP와 WSS는 같은 층이 아니다

| 구분 | 하는 일 | 연습 |
| --- | --- | --- |
| TCP | 순서 있는 바이트·재전송 | 재전송이 상태를 지연시키는 이유 설명 |
| UDP | 데이터그램 | 이 게임의 전송 방식이 아님 |
| WS | TCP 위 메시지 | 현재 게임은 JSON 텍스트만 수용 |
| WSS | TLS로 보호한 WS | 신뢰와 참가 권한 구분 |
| HTTPS API | 암호화 요청·응답 | 로비 상태는 게임 통신·로그인이 아님 |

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

**2. 설명:** WSS가 TCP 지연을 없애지 않는 이유와 네이티브 Authorization·
브라우저 토큰 서브프로토콜을 구분합니다. 비공개 시험 공유 토큰은 로그인·만료 티켓이
아닙니다. 자격·헤더를 로그에 복사하지 않습니다. [접속 연습](security.html).

<a id="messages"></a>
## 3. 지금 게임이 실제로 주고받는 것

**3. 관찰:** 개발자 도구의 WebSocket **메시지 프레임만** 봅니다.
자격이 있는 핸드셰이크 헤더는 제외합니다. 아래 JSON은 PowerShell이 아닌 승인된
소켓용입니다. ID·위치·점수·승자는 서버가 결정합니다.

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

기대 결과: 입력 목표 10 Hz, 전체 상태 방송 목표 20 Hz이며 도착 보장·엄격한 고정
물리 주기가 아닙니다. 서버 단조 시계로 60초 종료, 이동 보정 최대 100 ms,
입력 만료 300 ms입니다. 수신 1 KiB·접속별 초당 30개·다음 메시지 포함 송신
대기 64 KiB 제한이 있습니다. Godot·브라우저 수신 검증은 동등하지 않습니다.
일련번호 ACK·예측·보간·AOI·델타는 없습니다.

<a id="algorithms"></a>
## 4. 지연과 동기화를 다루는 알고리즘

**4. 설계 연습:** 방법 하나를 선택해 필요한 프로토콜 필드·실패 사례를 적습니다.
제안 필드를 현재의 엄격한 파서에 보내지 않습니다.

### 내 캐릭터: 예측과 서버 재조정

서버 보정 뒤 로컬 입력을 재실행하기 전에 순번·이력·처리 완료 ACK를 정의합니다.
클라이언트가 최종 권위자가 되는 것은 아닙니다.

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

설계 산출물은 서버·Godot·브라우저·테스트의 동시 변경 계획이며,
그림 알고리즘이 현재 실행된다는 주장이 아닙니다.

### 다른 캐릭터: 보간과 외삽

과거 상태 사이 보간은 `p = (1-a)*p0 + a*p1`, `0 ≤ a ≤ 1`입니다.
버퍼를 정하고 추가 지연을 측정합니다. 갱신이 멈추면 외삽 시간도 제한합니다.

### 판정: 지연 보상

서버 이력 되감기 범위·시각 검증을 설계합니다.
현재 코인 획득은 과거 충돌 상태를 되감지 않습니다.

### 규모: 관심 영역과 델타 전송

AOI 가시성·입장/퇴장 규칙, 델타 기준 상태 복구를 명세합니다.
현재는 모두에게 전체 JSON을 보내며 바이너리·압축과는 별도 문제입니다.

### 도입 순서를 잡는다면

RTT·지터·트래픽을 먼저 측정하고 변경 하나씩 비교합니다.
이 연습으로 MMORPG 성능·알고리즘 도입 완료를 주장하지 않습니다.

<a id="engines"></a>
## 5. 언리얼·유니티·대형 MMORPG는 무엇을 쓰나

**5. 엔진 이름 대신 원리를 비교합니다.** Unreal·Unity 네트워킹은 여기에 설치되지
않았습니다. 장르·포트 표만으로 프로토콜을 단정하지 말고 플랫폼·전달 보장·지연
요구를 적은 뒤 전송 방식을 선택합니다.

<a id="unreal-sync"></a>
### 언리얼의 동기화 흐름과 공식 문서

선택 비교: [Epic RPC 공식 문서](https://dev.epicgames.com/documentation/unreal-engine/remote-procedure-calls-in-unreal-engine).
신뢰성 있는 엔진 RPC가 반드시 TCP는 아닌 이유를 설명하되 이 프로젝트의
Node JSON 규약과 호환된다고 추론하지 않습니다.

<a id="validation"></a>
## 6. 구현할 때 확인할 것

**6. 실행:** Lab 00 빌드 후 권한 있는 소스 루트에서 검사합니다.

```powershell
node --test --test-name-pattern="server bounds movement|WebSocket start/input" tests\smoke.test.mjs
```

선택 사례 통과와 메시지 종류·서버 판정을 기록합니다.
엔진·부하·원격 WSS·AKS 검증으로 대체하지 않습니다.
정리: 자신의 탭·서버를 닫습니다. [다음: Lab 03](godot-client.html).

<a id="references"></a>
## 공식 자료와 확인 범위

소스·고정 Godot 자료 확인일: **2026-12-15**. 그림은 검토된 과거 토폴로지이며
새 실시간 조회가 아닙니다. 엔진 비교는 선택 참고 연습이며 구현·새 테스트 실행이 아닙니다.

- [WebSocket 규격 · TCP 위의 handshake와 메시지 framing](https://www.rfc-editor.org/rfc/rfc6455.html)
- [Godot 4.7 WebSocketPeer](https://docs.godotengine.org/en/4.7/classes/class_websocketpeer.html)

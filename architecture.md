---
layout: default
title: "아키텍처와 구현 상태"
lang: ko
---

# 아키텍처와 구현 상태

[English](architecture.en.html) · [전체 가이드](development.html)

[확대해서 보는 아키텍처 그림](architecture-diagrams.html)에서 전체 구조·게임 통신·Azure 배치를 한 페이지로 볼 수 있다.

화면에 코인이 하나 사라질 때도 여러 부분이 함께 움직인다. 클라이언트가 방향을 보내고, 서버가 이동과 획득을 계산한 뒤, 다시 클라이언트가 그 결과를 그린다. 이 흐름을 기준으로 코드를 나눴다.

## 작은 게임을 여러 책임으로 나누는 이유

현재는 서버 프로세스 하나가 메모리 안의 방 하나를 관리한다. 여러 지역과 방을 운영하는 서비스까지 한꺼번에 만들기보다, 한 경기의 흐름부터 연결한 구조다. 게임 규칙을 바꿀 때 로그인 코드까지 건드리거나, 화면을 고칠 때 인프라에 의존하지 않도록 역할을 나눴다.

```text
Godot / browser
    | WebSocket + JSON: start, movement direction
    v
Dedicated game server
    | authoritative state: positions, coins, scores, time, winners
    +--------------------------------------------------> clients

Lobby HTTP API: health endpoint today
    ... future: session -> matchmaking -> allocation -> join ticket

Azure: infrastructure + image registry + AKS/Agones + secret delivery
```

그림에서 점으로 표시한 로비 뒤쪽은 앞으로 연결할 부분이다. 현재 로비에는 상태 확인만 있고, 운영자의 수동 할당과 사용자 자동 매칭도 서로 다른 일이다.

## 구성요소와 소유권

| 구성요소 | 책임 | 맡기지 않는 것 |
| --- | --- | --- |
| 클라이언트 | 입력, 화면, 접속 상태, 오류 표시 | 최종 위치·점수·승패 결정 |
| 게임 규칙 | 이동·코인·시간·경기 상태 전이 | 소켓과 Azure 권한 관리 |
| 통신 계층 | 소켓별 참가자 식별, 메시지 처리, 송수신 | 클라이언트가 제시한 ID 신뢰 |
| 접속 보호 | Origin·자격·크기·빈도·송신 버퍼 제한 | 계정·일회용 티켓이 이미 있다는 보장 |
| 로비 | 현재 HTTP 상태 확인 | 미구현 로그인·사용자 DB·매칭 |
| 플랫폼 | 프로세스 배치, 이미지, 준비 상태·헬스, 비밀 전달 | 게임 결과의 정확성 증명 |

## 한 경기의 데이터 흐름

1. 접속 경로·Origin·토큰·정원·경기 상태를 확인한다.
2. 서버가 참가자 ID를 만들고 소켓에 연결한다.
3. 최소 2명이 모이면 시작 요청을 받을 수 있다.
4. 방향 입력을 검사한 뒤 위치와 코인 획득을 계산한다.
5. 두 클라이언트가 서버의 상태 스냅샷을 받아 그린다.
6. 60초가 지나면 결과를 고정하고, 재경기는 새 상태로 시작한다.

여기에는 아직 DB 쓰기나 외부 로그인이 들어가지 않는다. `GET /healthz`로 알 수 있는 것도 준비 상태까지다. 진행 중인 경기나 접속자 수를 얻는 API는 아니다.

## 지금 연결된 부분과 남은 부분

서버 판정, 두 클라이언트의 연결, 입력·접속 제한과 메모리 경기는 코드에 있다. Azure 쪽에는 인프라와 VPN/DNS, 이미지 빌드, Agones 설치를 진행한 기록이 있다. 워크로드·CSI·제한된 경기 기록은 [Azure 글](azure.html)에서 따로 다룬다. 이 글을 쓰면서 현재 클러스터를 다시 조회한 것은 아니다.

계정과 세션, 일회용 티켓, 자동 매칭, 영구 결과 저장, 경기 상태를 보고 종료하는 draining은 남아 있다. 제품이 지원하는 기능과 이 프로젝트에 실제로 붙인 기능을 나눠 보는 이유다.

설계에서 계속 돌아오는 질문은 누가 값을 결정하느냐는 것이다. 서버가 점수를 확정하는데 클라이언트가 제출한 점수를 다른 경로에서 받아주면 앞의 구분은 무너진다. 그래서 메시지를 바꿀 때도 규칙 코드뿐 아니라 통신과 두 클라이언트를 함께 살펴야 한다. 성능과 장애 복구는 이 구성도와 별도로 측정할 일이다.

외부 기준 확인일 **2026-12-13**: [Agones 할당 명세](https://agones.dev/site/docs/reference/gameserverallocation/), [Godot WebSocket](https://docs.godotengine.org/en/4.7/tutorials/networking/websocket.html).

[게임 설계](game-design.html) → [서버 판정](game-server.html) → [할당·수명주기](matchmaking.html)

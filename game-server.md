---
layout: default
title: "Lab 01 — 서버 권위 판정"
lang: ko
---

[English](game-server.en.html) · [전체 과정](development.html)

# Lab 01 — 서버 권위 판정

**목표:** 클라이언트가 점수가 아닌 행동을 요청함을 확인합니다.
**준비물:** [Lab 00](local-development.html), 권한 있는 `lab-v1` 소스.
명령은 **소스 루트**에서 실행합니다.

## 순서

1. 경기 규칙과 통신을 나누어 읽습니다.

```powershell
Get-Content .\apps\game-server\src\game.ts
Get-Content .\apps\game-server\src\index.ts
Get-Content .\apps\game-server\src\security.ts
```

`game.ts`는 위치·속도·경계·코인·점수·시간, `index.ts`는 소켓·ID·메시지·수명주기,
`security.ts`는 접속·송신 보호를 담당합니다.

2. 빌드 후 관련 회귀를 실행합니다.

```powershell
npm run build
node --test --test-name-pattern="match lasts exactly|server bounds movement|WebSocket start/input" tests\smoke.test.mjs
```

선택 사례가 통과해야 합니다. 서버 시계 기준 정확한 60초, 정규화 이동, 오래된 입력
중단, 잘못된 명령·경기 중 참가 거절을 검사합니다. Node 검사이며 클러스터 검증은 아닙니다.

3. [Lab 02](browser-client.html)에서 2인 경기를 진행하고 양쪽의 같은 점수·결과를
관찰합니다. 두 번째 참가 전에 혼자 시작하면 최소 2명이 필요합니다.

## 프로토콜 참고

아래는 **PowerShell 명령이 아닌** 텍스트 JSON이며 승인된 소켓에서만 전송합니다.

```json
{"type":"start"}
```

```json
{"type":"input","x":0,"y":1}
```

서버 메시지는 `welcome`, `room`, `state`, `error`입니다. ID는 클라이언트 입력이
아닌 서버에서 생성합니다. 입력 목표 10 Hz, 상태 목표 20 Hz입니다.
축은 유한한 `[-1,1]`이며 입력은 300 ms 후 만료됩니다. 빈도·크기·송신 버퍼 제한도
유지됩니다.

## 결과 / 정리

프로세스 하나가 최대 8명의 메모리 방 하나를 관리합니다. 이탈한 참가자의 경기 점수는
유지하고 전원 이탈 시 방을 초기화합니다. 결과는 재경기까지 유지합니다.
기본 로컬 재경기는 Agones 서버 폐기가 아닙니다. 테스트는 자식 프로세스를 정리하며
수동 서버는 Ctrl+C로 중지합니다.
[규칙 연습](game-design.html) · [다음: Lab 02](browser-client.html).

---
layout: default
title: "Lab 02 — 브라우저 2인 플레이"
lang: ko
---

[English](browser-client.en.html) · [전체 과정](development.html)

# Lab 02 — 브라우저 2인 플레이

**목표:** 두 탭에서 같은 서버 판정 경기를 플레이합니다.
**준비물:** 권한 있는 `lab-v1` 소스, [Lab 00](local-development.html)의
loopback `7654` 게임 서버, 허용 Origin의 브라우저/Vite.
Godot를 사용해도 이 테스트 클라이언트는 별도 진단 도구로 유지합니다.

## 순서

1. 실행 중이 아니면 두 번째 **소스 루트 터미널**에서 Vite를 시작합니다.

```powershell
npm run dev:client -- --host 127.0.0.1
```

2. `http://127.0.0.1:5173`을 두 번 엽니다. 주소는 `ws://127.0.0.1:7654/`,
   토큰은 **Lab 00의 토큰 없는 loopback 브라우저 모드에서만** 비우고 각각
   **Connect**를 누릅니다.
3. 참가자 2명을 확인하고 **Start 60-second match**를 누릅니다.
   경기장을 클릭해 WASD/방향키로 이동합니다. 포커스를 옮기면 이전 입력은 중단됩니다.
4. 개발자 도구 → Network → 게임 WebSocket → Messages에서 프레임만 봅니다.
   자격 증명이 있는 핸드셰이크 헤더를 캡처·내보내지 않습니다.
5. 두 탭의 `state` 위치·코인·점수·최종 승자를 비교합니다.
   **Play again**으로 점수·시간 초기화를 확인합니다.

## 기대 결과

클라이언트는 `start`, 이동 `input`만 보내며 최종 위치·점수를 제출하지 않습니다.
상태 렌더링은 예측·재조정 구현이 아닙니다. Origin이 다르면 거절하며 허용 목록을
`*`로 바꾸지 않습니다. HTTPS 클라이언트에는 검증된 `wss://`가 필요합니다.
Pages HTTPS가 게임 TLS를 제공하지는 않습니다.

구현을 수정 없이 확인합니다.

```powershell
Get-Content .\apps\client\src\main.ts
```

## 정리 / 다음

탭을 닫고 Vite·게임 서버를 Ctrl+C로 중지합니다. 토큰 모드 브라우저 실험은
실행 시 자격을 비밀번호 UI로 안전하게 전달해야 합니다.
토큰을 URL·소스·로그·내보낸 추적에 남기지 않습니다.
[프로토콜 연습](game-networking.html) · [다음: Lab 03](godot-client.html).

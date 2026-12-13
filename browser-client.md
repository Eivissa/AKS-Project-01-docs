---
layout: default
title: "브라우저 테스트 클라이언트"
lang: ko
---

# 브라우저 테스트 클라이언트

[English](browser-client.en.html) · [전체 가이드](development.html)

기준일: **2026-12-13**. Vite/TypeScript 테스트 UI이며 Godot 웹 내보내기가 아닙니다.

## Godot가 있는데 왜 유지하는가

브라우저 탭 두 개로 참가 목록·입력·상태·에러를 빠르게 확인할 수 있습니다. 엔진의 씬 문제와 서버 규약 문제를 분리하는 비교 대상이기도 합니다. Godot를 추가했다고 기존 테스트 도구를 삭제하지 않습니다.

Canvas가 경기장을 그리고 DOM이 연결·타이머·점수·승자 상태를 표시합니다. 서버의 `welcome`, `room`, `state`, `error` 흐름을 받아 표시하며 점수의 권위는 서버에 있습니다.

## 브라우저와 네이티브의 차이

| 항목 | 브라우저 | Godot 네이티브 |
| --- | --- | --- |
| 접속 API | WebSocket | WebSocketPeer |
| 현재 자격 전달 | `aks-game-v1`과 `join.` 접두 자격 subprotocol | Authorization 헤더 |
| Origin | 브라우저가 보냄, 서버의 정확한 허용 목록 검사 | Origin만으로 인증할 수 없음 |
| 배포 | HTTPS 정적 UI + 게임 WSS 경로 | 내보낸 실행 파일 + 게임 WSS |

브라우저 WebSocket 생성자는 임의의 Authorization 헤더를 지정하는 인터페이스가 아닙니다. 그래서 현재 테스트 규약은 subprotocol을 사용합니다. 자격을 URL 쿼리로 우회하지 않으며, 프록시·진단 도구에서도 민감 헤더가 기록되지 않게 해야 합니다. 이것은 장기적인 사용자 세션 설계의 완성이 아닙니다.

## 화면 상태와 입력

연결되기 전, 2명 미만, 경기 중에는 시작 버튼 상태가 달라집니다. 오류는 메시지로 보이고, 마지막 결과는 서버의 승자 목록을 표시합니다. 키 상태와 포커스를 다뤄 입력창을 쓰는 중 불필요한 이동을 피합니다.

TypeScript 타입은 수신 JSON을 검증하지 않습니다. 현재 구현은 객체·배열·유한한 수치 등 메시지 형태를 검사하지만, 이것을 모든 악성 서버 데이터와 DOM 보안에 대한 포괄적 감사로 설명하지 않습니다.

## 로컬과 원격을 구분한다

기본 loopback 개발은 허용된 로컬 Origin에서 접속합니다. 원격 UI는 HTTPS로 제공하고 게임은 WSS를 사용하며, 실제 UI Origin을 서버 허용 목록에 정확히 등록해야 합니다. Pages로 이 문서를 게시했다고 게임 UI나 게임 서버가 함께 배포되지는 않습니다.

Vite 개발 서버는 개발 도구입니다. 원격 배포는 빌드 산출물·HTTPS·캐시·환경별 주소·오류 표시·CSP 등 별도 검토가 필요합니다.

## AI 협업과 확인

재사용 요청 예시: “브라우저와 네이티브 WebSocket의 헤더 차이를 확인하고, 같은 규약으로 두 UI가 동작하게 해 주세요. 토큰을 URL이나 화면 로그에 넣지 말고 로컬 개발과 원격 배포를 구분해 주세요.”

두 탭의 참가·코인·점수·승자 일치, 잘못된 Origin/토큰 거절, 연결 종료·재접속을 확인합니다. 브라우저에서 된다는 이유로 Godot·원격 WSS·배포된 UI까지 검증했다고 쓰지 않습니다.

공식 자료 확인일 **2026-12-13**: [MDN WebSocket API와 버퍼 제약](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket).

[로컬 실행](local-development.html) · [접속 보호](security.html) · [Godot](godot-client.html)

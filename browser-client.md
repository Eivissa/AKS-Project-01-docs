---
layout: default
title: "브라우저 테스트 클라이언트"
lang: ko
---

# 브라우저 테스트 클라이언트

[English](browser-client.en.html) · [전체 가이드](development.html)

Godot 클라이언트를 추가한 뒤에도 브라우저 UI는 남겨뒀다. 탭 두 개를 열어 같은 방에 들어가 볼 수 있고, 엔진을 거치지 않고 서버 메시지를 비교하기에도 편하기 때문이다. Vite와 TypeScript로 만든 테스트 클라이언트다.

## Godot가 있는데 왜 유지하는가

Canvas로 경기장을 그리고 DOM으로 연결 상태·타이머·점수·승자를 표시한다. `welcome`, `room`, `state`, `error`를 받는 흐름은 Godot와 같다. 점수를 계산하는 곳도 여전히 서버다. 한쪽에서만 문제가 나면 화면이나 엔진 쪽부터, 양쪽에서 같은 문제가 나면 서버 규약까지 살펴볼 수 있다.

## 브라우저와 네이티브의 차이

| 항목 | 브라우저 | Godot 네이티브 |
| --- | --- | --- |
| 접속 API | WebSocket | WebSocketPeer |
| 현재 자격 전달 | `aks-game-v1`과 `join.` 접두 자격 subprotocol | Authorization 헤더 |
| Origin | 브라우저가 보냄, 서버의 정확한 허용 목록 검사 | Origin만으로 인증할 수 없음 |
| 배포 | HTTPS 정적 UI + 게임 WSS 경로 | 내보낸 실행 파일 + 게임 WSS |

차이가 드러나는 곳은 접속 헤더다. 브라우저 WebSocket 생성자에는 임의의 Authorization 헤더를 넣을 수 없다. 현재 테스트 규약이 subprotocol을 쓰는 이유다. 토큰을 URL 쿼리에 넣지는 않으며, 프록시나 진단 도구가 민감 헤더를 기록하지 않도록 주의해야 한다. 장기적으로는 [사용자 세션과 참가 티켓](identity.html)이 필요하다.

## 화면 상태와 입력

연결 전이나 2명 미만일 때, 경기 중일 때는 시작 버튼 상태가 달라진다. 오류는 메시지로 보여주고 마지막 결과에는 서버의 승자 목록을 쓴다. 입력창에 글을 쓰는 동안 이동하지 않도록 키 상태와 포커스도 처리한다.

수신한 JSON은 객체·배열·유한한 수치 등 형태를 런타임에 검사한다. TypeScript 타입만으로 네트워크 데이터가 안전해지지는 않는다. 다만 현재 검사가 모든 악성 데이터나 DOM 보안을 다룬 포괄적인 감사는 아니다.

## 로컬과 원격을 구분한다

로컬에서는 허용된 loopback Origin으로 접속한다. 원격으로 옮기면 UI는 HTTPS, 게임은 WSS가 필요하고 실제 UI Origin을 서버에 정확히 허용해야 한다. 이 문서 사이트를 Pages에 올린 것과는 별도 배포다.

Vite 개발 서버를 켜둔 것을 배포 완료로 볼 수는 없다. 빌드 산출물, 캐시, 환경별 주소, 오류 표시와 CSP도 원격 환경에서 살펴야 한다. 이 UI는 Godot 웹 내보내기 결과물이 아니다.

두 탭을 비교할 때는 참가 목록뿐 아니라 코인·점수·승자가 같은지, 잘못된 Origin과 토큰은 거절되는지, 끊었다 다시 연결할 수 있는지 본다. 브라우저에서 확인한 다음에는 Godot와 원격 WSS 경로를 각각 확인해야 한다.

공식 자료 확인일 **2026-12-13**: [MDN WebSocket API와 버퍼 제약](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket).

[로컬 실행](local-development.html) · [접속 보호](security.html) · [Godot](godot-client.html)

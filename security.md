---
layout: default
title: "Lab 07 연습 — 접속 보호 경계"
lang: ko
---

[English](security.en.html) · [Lab 07](operations.html)

# Lab 07 연습 — 접속 보호 경계

**목표:** 보호를 약화하지 않고 예상 거절을 확인합니다.
**준비물:** 권한 있는 소스, Lab 00 빌드. 통신·배포 변경 전 소스의 `SECURITY.md`를
읽습니다. 비공개 시험용 프로토타입이며 운영 보안 인증이 아닙니다.

## 순서

1. **소스 루트 PowerShell**에서 기존 로컬 보호를 읽고 검사합니다.

```powershell
Get-Content .\apps\game-server\src\security.ts
node --test --test-name-pattern="origins are rejected|configured token|message floods|unsafe admission" tests\smoke.test.mjs
```

2. 관찰 결과를 계약과 비교합니다.

| 사례 | 기대 결과 |
| --- | --- |
| 외부/null 브라우저 Origin | 403 |
| 설정된 토큰 누락·오류, 토큰 미설정 네이티브 | 401 |
| 정원 초과·경기 진행 중 | 503 |
| 잘못된 이동·점수 제출 | 오류, 서버 판정 덮어쓰기 없음 |
| 메시지 폭주·초과 프레임 | 해당 연결 제거, 다른 참가자 유지 |

브라우저는 일반 WebSocket 오류만 표시할 수 있습니다. 서버·테스트 상태가 더 정확하며
진단을 위해 자격을 출력하지 않습니다.

3. 토큰 없는 **loopback 브라우저** 개발, 토큰이 필요한 네이티브·컨테이너·비공개 시험,
   인증서 검증 **WSS**와 정확한 브라우저 Origin이 필요한 원격 모드를 설명합니다.

## 유지할 경계

Origin은 계정 인증이 아닙니다. 현재 무작위 공유 토큰에는 사용자 구분·만료·일회성
재사용 방지가 없습니다. 네이티브는 실행 시 Authorization, 브라우저는 토큰
서브프로토콜을 사용하며 URL 쿼리를 쓰지 않습니다. 핸드셰이크 자격을 추적·이슈에
복사하지 않습니다.

TLS는 사용자 인가가 아닙니다. 선택형 PEM 재로드·적격 가드·드레이닝은 CA 발급·자동
할당·영속 복구·모든 장애 보호를 구현하지 않습니다. 노드 hostPort는 별도 경로·방화벽
검토가 필요하며 HTTP Ingress·Pod NetworkPolicy만으로 입증할 수 없습니다.

## 결과 / 정리

선택 로컬 검사는 통과하고 자식 프로세스를 정리해야 합니다. 토큰 대신 사례·상태를
기록하고 셸 자격·수동 서버를 정리합니다. 실제 스캔·클라우드 변경은 하지 않았습니다.
[인증 설계](identity.html) · [다음: Lab 08](cicd.html).

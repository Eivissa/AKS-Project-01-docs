---
layout: default
title: "Lab 04 — 아키텍처 추적"
lang: ko
---

[English](architecture.en.html) · [전체 과정](development.html)

# Lab 04 — 아키텍처 추적

**목표:** 이동 요청의 담당자를 찾고 현재 코드와 제안 서비스를 구분합니다.
**준비물:** [Lab 01–03](development.html). 소스 없이도
[대화형 그림](architecture-diagrams.html)으로 연습할 수 있습니다.

## 순서

1. 구현 경로를 추적합니다. 브라우저/Godot → TCP WebSocket JSON →
   접속 검사·소켓 ID → `Game.input` → `Game.tick` → 상태 → 렌더링.
2. 권한 있는 **소스 루트 PowerShell**에서 경계를 찾습니다.

```powershell
Get-ChildItem .\apps -Directory
Select-String -Path .\apps\game-server\src\index.ts -Pattern 'game.input|game.snapshot|playerId'
Select-String -Path .\apps\game-server\src\game.ts -Pattern 'input\(|tick\(|snapshot\('
```

3. 로그인 → 매칭 → 할당 → 참가 티켓 → 영속 결과 경로는 호출 가능한
   서비스가 아닌 **설계**로 표시합니다.
4. [그림](architecture-diagrams.html)에서 플레이어 경로와 운영자 경로를 하나씩
   따라가고 VPN 관리 접속이 원격 게임 WSS를 제공하지 않는 이유를 설명합니다.

## 기대 결과

| 경계 | 현재 책임 / 한계 |
| --- | --- |
| 클라이언트 | 상태 렌더·방향 전송, 최종 점수 결정 안 함 |
| 게임 서버 | 휘발성 방 하나, 2–8명, 60초 |
| 로비 | HTTP 상태, 계정·할당 아님 |
| Agones 연동 | SDK Ready/Health와 선택형 할당 가드·드레이닝, 매치메이커 아님 |
| 인프라 | 검토된 템플릿·관계, 실시간 상태 증거 아님 |

기본 재경기는 프로세스를 재사용합니다. 선택형 드레이닝은 명시적 활성화와 제한된
대기를 사용하며 결과 전달·영속화·노드 장애 생존을 보장하지 않습니다.
PDB만으로 모든 활성 경기를 보호하지 못합니다. 일반 HTTP Ingress·Pod 정책만으로
노드 hostPort 보호가 입증되지 않습니다.

## 정리 / 다음

읽기 전용이므로 리소스를 만들지 않습니다. 비공개 운영 로그 대신 짧은 경계 표를 남깁니다.
[그림 연습](architecture-diagrams.html) · [다음: Lab 05](delivery.html).

---
layout: default
title: "lab-v1: 멀티플레이 실습"
lang: ko
---

[English](index.en.html)

# lab-v1: 멀티플레이 실습

번호 순서로 따라 하세요. `main`은 기존 판으로 유지합니다.
이 사이트는 **문서이지 게임 접속 화면이나 게임 소스 배포가 아닙니다**.
읽기·다이어그램 연습에는 소스 권한이 필요 없습니다. 실행에는 접근 권한이 있는
게임 소스 체크아웃의 `lab-v1` 브랜치가 필요합니다. 공개 문서 저장소에는
`apps`, `deploy`, `infra`, 소스 테스트가 없습니다.

**Terraform 추가 실습(2026-12-17)**은 별도 검토 소스가 필요하며 소스 `lab-v1`에
아직 포함되지 않았습니다. [Lab 06-T의 준비물](terraform.html)을 먼저 확인하세요.

## 학습 경로

| Lab | 할 일 | 확인할 결과 |
| --- | --- | --- |
| 00 | [로컬 준비](local-development.html) | 소스 빌드·테스트 |
| 01 | [서버](game-server.html) · [규칙](game-design.html) | 서버 판정 60초 경기 |
| 02 | [브라우저](browser-client.html) · [프로토콜](game-networking.html) | 두 탭의 상태 공유 |
| 03 | [Godot](godot-client.html) · [로비](lobby-api.html) | 네이티브 접속과 별도 상태 API |
| 04 | [아키텍처](architecture.html) · [대화형 그림](architecture-diagrams.html) | 통신·신뢰 경계 추적 |
| 05 | [Docker](delivery.html) | 로컬 구성 렌더·선택형 컨테이너 실행 |
| 06 | [Azure IaC](azure.html) | 오프라인 컴파일·렌더 후 승인 관문에서 중단 |
| 06-T | [Terraform 신규 환경](terraform.html) | backend 없는 검사·mock 계획 10개, 실제 배포 전 중단 |
| 07 | [운영](operations.html) · [보안](security.html) | 상태·접속 거절 확인 |
| 08 | [CI/CD](cicd.html) · [문서 발행](publishing.html) | 검사와 배포 분리 |

설계 연습·진단은 [전체 과정](development.html)을 참고하세요.

## 구현 / 미구현

Node.js/TypeScript가 메모리의 방 하나, 2–8명, 코인·점수·60초 경기를 판정합니다.
Godot 4.7/GDScript와 유지되는 브라우저 테스트 클라이언트는 TCP WebSocket/JSON을
사용하며 UDP·Godot RPC가 아닙니다. 로비는 상태 API이며 로그인이 아닙니다.
계정 인증·자동 매칭·결과 영속화는 **설계 연습**입니다.
선택형 로컬 TLS·드레이닝 코드는 원격 WSS·운영 안전성 검증이 아닙니다.

소스·공식 자료 확인일: **2026-12-15**. 이 실습은 Azure 변경 승인이 아닙니다.
명령은 독자용 절차이며 독자의 PC에서 실행되었다는 주장이 아닙니다.
[진행·완료 기준](wbs.html).

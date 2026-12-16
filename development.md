---
layout: default
title: 구성요소별 상세 가이드
lang: ko
---

[English](development.en.html) · [프로젝트 소개](index.html)

# 구성요소별 상세 가이드

게임 코드부터 Azure 운영까지 한 글에 담기에는 다루는 것이 많아 주제별로 나눴다.
처음부터 읽어도 되고, 지금 궁금한 부분부터 골라도 된다.
[AI와 작업한 이야기](ai-collaboration.html)는 이 글들 사이의 배경에 해당한다.

구조부터 보고 싶다면 [아키텍처 그림](architecture-diagrams.html)에서 시작해도 된다.
서버·클라이언트의 프로토콜 차이와 예측·보간 같은 동기화 기법은 [게임 통신](game-networking.html)에 그림과 함께 정리했다.
현재 자동 검증 범위와 승인형 배포 계획부터 보고 싶다면 [게임·인프라 CI/CD](cicd.html)로 이동하면 된다.

## 1. 게임을 설계하고 두 화면에서 실행하기

| 순서 | 개별 페이지 | 배우는 내용 |
| --- | --- | --- |
| 1 | [기획·규칙·화면·에셋](game-design.html) | 플레이 루프, 상태별 UI, 에셋 권리·접근성·현지화 |
| 2 | [아키텍처와 현재 상태](architecture.html) | 책임·데이터 흐름·구현과 목표 |
| 3 | [전용 서버·통신 규약](game-server.html) | 서버 판정, 메시지, 시간, 입력·자원 제한 |
| 4 | [Godot 클라이언트](godot-client.html) | 씬·GDScript·입력·렌더링·연결 |
| 5 | [브라우저 테스트 UI](browser-client.html) | Canvas, 헤더 차이, Origin, 원격 UI |
| 6 | [Windows 실행·시험](local-development.html) | 설치, 두 탭, 실제 엔진, 시험별 증명 범위 |

## 2. 게임에서 서비스로 확장하기

| 순서 | 개별 페이지 | 배우는 내용 |
| --- | --- | --- |
| 7 | [로비 API](lobby-api.html) | 현재 health와 미래 HTTP 서비스의 경계 |
| 8 | [인증·세션·참가 티켓](identity.html) | 사용자·운영자·CI 신원, 만료·일회성 소비 |
| 9 | [매칭·할당·수명주기](matchmaking.html) | Fleet, Ready/Allocated, 용량·퇴역·draining |
| 10 | [게임 데이터·결과 저장](persistence.html) | 메모리와 영구 데이터, 멱등성, 백업·복구 |
| 11 | [접속 보호·비밀·TLS](security.html) | Origin, 토큰, CSI, WSS, Pod·hostPort 경계 |

여기에는 아직 만들지 않은 기능의 설계도 있다. 현재 로비는 health만 제공하고,
공유 토큰은 계정이나 일회성 티켓이 아니다. 경기 결과도 메모리에만 남는다.

## 3. Azure에 구성하고 운영하기

| 순서 | 개별 페이지 | 배우는 내용 |
| --- | --- | --- |
| 12 | [컨테이너·이미지·CI/CD](delivery.html) | 소스 스냅샷, digest, 권한, 스캔·롤백, 클라이언트 배포 |
| 13 | [Azure·AKS 단계별 관문](azure.html) | 승인, IaC, 네트워크·ID, Agones, 실제 경기의 검증 순서 |
| 14 | [VPN·DNS·NRPT 문제 해결](troubleshooting.html) | 사설 경로·이름 해석·TLS·권한을 분리하는 사례 |
| 15 | [관측·장애·유지보수·비용](operations.html) | 로그의 한계, 경기 보호, 알림, 철거·복구 |
| 16 | [문서 작성·자동 게시](publishing.html) | 공개 전용 폴더, 최소 권한 미러, Pages, WBS |
| 17 | [게임·인프라 CI/CD](cicd.html) | 현재 Job·검증 경계, 실제 클라이언트 CI, 승인형 인프라 변경·사후 확인 |
| 18 | [Terraform 신규 환경](terraform.html) | 별도 배포 구성, 모의 계획 검사, state 보호·기존 환경 이관 경계 |

## 기록을 읽을 때

내용은 **2026-12-13**의 코드와 작업 기록 기준이다. 이미 구현한 것과 당시 실행한 것,
앞으로 만들 것을 나눠 적었고 참고한 공식 자료는 각 글 끝에 연결했다.
CI/CD 안내와 이 목차의 관련 연결은 **2026-12-14**에 보완했다.
Terraform 경로는 **2026-12-17** 확인한 로컬 추가 구성 기준이며 실제 적용 완료가 아니다.
여러 글이 있다고 상용 게임의 기능을 모두 갖췄다는 뜻은 아니다.

실행 명령 중에는 비공개 게임 원본이 필요한 것도 있다. 이 문서 저장소만으로 게임을 실행할 수는 없다.
각 글을 고치고 게시한 기록은 [공개 WBS](wbs.html)에서 볼 수 있다.

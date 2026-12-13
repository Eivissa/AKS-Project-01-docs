---
layout: default
title: "Windows 로컬 실행과 검증 단계"
lang: ko
---

# Windows 로컬 실행과 검증 단계

[English](local-development.en.html) · [전체 가이드](development.html)

기준일: **2026-12-13**. 아래 명령은 **게임 원본 저장소 접근권한이 있는 환경의 재현 안내**입니다. 이 공개 문서 저장소만 복제해서 게임을 실행할 수는 없습니다.

## 준비와 설치

Windows/PowerShell, Node.js **22.15 이상**, npm과 게임 원본이 필요합니다. Godot 시험에는 별도 엔진이 필요합니다. 명령은 프로젝트 루트에서 실행합니다.

```powershell
node --version
npm --version
npm ci
npm run typecheck
npm test
```

`npm ci` 전에는 이 프로젝트의 Vite/esbuild 개발 서버가 실행 중인지 확인합니다. 파일 잠금 오류가 나면 관련 터미널·프로세스만 중지하고 재시도합니다. 모든 Node 프로세스를 일괄 종료하지 않습니다. 의존성 설치 성공은 경기 실행 성공과 다릅니다.

## 가장 작은 브라우저 확인

`npm test`가 빌드를 마친 뒤, 프로젝트 루트의 PowerShell 두 개에서 각각 실행합니다.

```powershell
# 터미널 1
npm run start:game
```

```powershell
# 터미널 2
npm run dev:client
```

기본 게임 주소는 `ws://127.0.0.1:7654/`입니다. Vite가 표시한 주소를 사용하되 기본 허용 Origin은 `http://localhost:5173`, `http://127.0.0.1:5173`입니다. 다른 포트로 자동 변경되면 Origin 불일치를 진단하고, 제한을 제거하지 않습니다.

새 개발 셸에서 기본 loopback 모드라면 토큰 없이 허용된 브라우저 Origin을 사용합니다. 기존 환경 변수가 있으면 기본 동작이 달라질 수 있으므로 확인합니다. 토큰을 설정한 서버는 일치하는 자격이 필요합니다. Origin이 없는 네이티브 접속을 토큰 없는 브라우저 모드와 혼동하지 않습니다.

두 탭을 연결하고 같은 방인지 확인한 뒤, 시작·이동·점수·60초 결과·재경기를 확인합니다. 종료할 때 자신이 연 서버 터미널을 중지합니다.

## Godot는 별도 실행 조건이다

실제 설치 경로로 바꾼 뒤 실행합니다. 아래 경로는 예시이며 엔진을 설치했다는 뜻이 아닙니다.

```powershell
$env:GODOT_EXECUTABLE = 'C:\Tools\Godot\Godot.exe'
npm run test:godot
Remove-Item Env:GODOT_EXECUTABLE
```

시험은 임시 loopback 포트와 일시적 자격으로 서버와 **독립된 엔진 프로세스 두 개**를 실행하고, 실제 60초 경기·결과 일치·재경기를 확인하도록 작성되어 있습니다. 1분 이상 걸립니다. 기본 헤드리스 시험과 수동 화면·조작감 평가는 별개입니다.

## 각 검증이 증명하는 범위

| 검증 | 확인 대상 | 대신할 수 없는 것 |
| --- | --- | --- |
| typecheck | TypeScript 정적 오류 | 런타임 JSON 안전성 |
| npm test | 워크스페이스 빌드·서버/규칙/접속 회귀 | Godot·Docker·AKS 실행 |
| test:godot | 실제 엔진의 통합 흐름 | 내보낸 앱·원격 인증서·사용성 |
| 컨테이너 실행 | 이미지·환경·비루트 실행 | 실제 AKS 배치·CSI |
| 할당된 AKS 서버 경기 | 해당 경로와 승인된 시나리오 | 인터넷 서비스·부하·복구 |

현재 게시 작업의 실행 결과는 [문서 작업 이슈](https://github.com/Eivissa/AKS-Project-01-docs/issues/10)에 기록합니다. 이 장의 재현 명령을 모두 새로 실행했다는 뜻은 아닙니다.

## AI에게 검증을 요청하는 방법

재사용 요청 예시: “변경된 동작을 가장 작은 시험으로 확인하고 실제 명령·결과·못 한 검증을 구분해 주세요. 임시 포트를 사용하고 생성한 프로세스만 정리해 주세요.”

실패하면 먼저 빌드/실행/Origin/자격/규칙 중 어느 계층인지 구분합니다. 스크린샷 한 장이나 성공처럼 보이는 타임아웃으로 전체 성공을 판단하지 않습니다.

공식 자료 확인일 **2026-12-13**: [Node.js test runner](https://nodejs.org/api/test.html), [Godot WebSocket](https://docs.godotengine.org/en/4.7/tutorials/networking/websocket.html).

[Godot](godot-client.html) · [브라우저](browser-client.html) · [원격 문제 해결](troubleshooting.html)

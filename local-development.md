---
layout: default
title: "Windows 로컬 실행과 검증 단계"
lang: ko
---

# Windows 로컬 실행과 검증 단계

[English](local-development.en.html) · [전체 가이드](development.html)

처음에는 브라우저 두 탭으로 한 경기를 돌려보는 것이 가장 간단하다. 아래 명령은 게임 원본 저장소에서 실행한다. 공개 문서 저장소에는 게임 코드가 없으므로 이 사이트의 저장소만 복제해서 실행할 수는 없다.

## 준비와 설치

예시는 Windows/PowerShell 기준이다. Node.js 22.15 이상과 npm이 필요하며 명령은 프로젝트 루트에서 실행한다. Godot를 시험할 때는 엔진도 따로 준비한다.

```powershell
node --version
npm --version
npm ci
npm run typecheck
npm test
```

`npm ci` 전에 이 프로젝트의 Vite/esbuild 개발 서버가 켜져 있는지 확인한다. Windows에서 파일 잠금 오류가 나면 관련 터미널이나 프로세스만 중지하고 다시 시도한다. 다른 작업의 Node 프로세스까지 한꺼번에 종료할 필요는 없다. 설치 뒤에는 타입 검사와 서버 시험까지 실행한다.

## 가장 작은 브라우저 확인

`npm test`가 빌드를 마치면 프로젝트 루트에서 PowerShell 두 개를 열어 각각 실행한다.

```powershell
# 터미널 1
npm run start:game
```

```powershell
# 터미널 2
npm run dev:client
```

기본 게임 주소는 `ws://127.0.0.1:7654/`다. 웹 UI는 Vite가 표시한 주소로 연다. 기본 허용 Origin은 `http://localhost:5173`과 `http://127.0.0.1:5173`이므로, Vite가 다른 포트를 골랐다면 먼저 이 차이를 확인한다. 접속시키려고 Origin 제한을 없애지는 않는다.

새 셸의 기본 loopback 모드라면 허용된 브라우저 Origin에서 토큰 없이 접속할 수 있다. 기존 환경 변수가 남아 있거나 서버에 토큰을 설정했다면 동작이 달라진다. 그때는 일치하는 토큰이 필요하다. Origin이 없는 네이티브 접속에는 이 브라우저 개발 모드가 적용되지 않는다.

두 탭을 연결해 같은 방인지 보고, 시작·이동·점수·60초 결과·재경기를 차례로 확인한다. 끝나면 자신이 연 서버 터미널을 중지한다.

## 실제 엔진 두 개로 확인하기

Godot 시험에서는 실제 설치한 실행 파일 경로를 지정한다. 아래 경로는 예시다.

```powershell
$env:GODOT_EXECUTABLE = 'C:\Tools\Godot\Godot.exe'
npm run test:godot
Remove-Item Env:GODOT_EXECUTABLE
```

이 시험은 임시 loopback 포트와 일시적 토큰을 사용한다. 서버와 독립된 엔진 프로세스 두 개를 띄워 실제 60초 경기, 결과 일치와 재경기를 확인하므로 1분 이상 걸린다. 기본은 헤드리스 실행이라 화면과 조작감은 따로 봐야 한다.

## 각 검증이 증명하는 범위

| 검증 | 확인 대상 | 대신할 수 없는 것 |
| --- | --- | --- |
| typecheck | TypeScript 정적 오류 | 런타임 JSON 안전성 |
| npm test | 워크스페이스 빌드·서버/규칙/접속 회귀 | Godot·Docker·AKS 실행 |
| test:godot | 실제 엔진의 통합 흐름 | 내보낸 앱·원격 인증서·사용성 |
| 컨테이너 실행 | 이미지·환경·비루트 실행 | 실제 AKS 배치·CSI |
| 할당된 AKS 서버 경기 | 해당 경로와 승인된 시나리오 | 인터넷 서비스·부하·복구 |

글을 처음 게시할 때 수행한 검사는 [당시 작업 기록](https://github.com/Eivissa/AKS-Project-01-docs/issues/10)에 있다. 이 페이지는 실행 안내이며 위 명령을 모두 새로 실행한 기록은 아니다.

문제가 생기면 빌드, 프로세스 실행, Origin, 토큰, 경기 규칙 순으로 어느 단계에서 멈췄는지 좁혀 본다. 타임아웃만 보고 인증 거절이 정상 동작했다고 판단할 수는 없다. 시험용 포트는 임시로 쓰고 생성한 프로세스만 정리하는 것도 같은 이유에서다.

공식 자료 확인일 **2026-12-13**: [Node.js test runner](https://nodejs.org/api/test.html), [Godot WebSocket](https://docs.godotengine.org/en/4.7/tutorials/networking/websocket.html).

[Godot](godot-client.html) · [브라우저](browser-client.html) · [원격 문제 해결](troubleshooting.html)

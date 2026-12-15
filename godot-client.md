---
layout: default
title: "Lab 03 — Godot 네이티브 클라이언트"
lang: ko
---

[English](godot-client.en.html) · [전체 과정](development.html)

# Lab 03 — Godot 네이티브 클라이언트

**목표:** 기존 Node 서버에 GDScript 클라이언트 2개를 연결합니다.
**준비물:** Lab 00, 권한 있는 소스, 공식 Godot **4.7** 엔진
(소스 기준 4.7.2), 비어 있는 로컬 7654 포트.
프로젝트는 `apps\godot-client\project.godot`, 씬은 `main.tscn`입니다.
C#/.NET SDK는 필요 없습니다. Lab 00 게임 서버를 먼저 닫고 브라우저 소스는 유지합니다.

## 순서

1. 새 **소스 루트 PowerShell**에서 설치된 콘솔 실행 파일을 선택하고
   출력하지 않는 임시 자격을 생성합니다.

```powershell
$Godot = (Read-Host 'Full path to official Godot 4.7 console executable')
& $Godot --version
$project = Join-Path (Get-Location).Path 'apps\godot-client'
$env:GAME_HOST = '127.0.0.1'
$env:GAME_PORT = '7654'
$env:AGONES_ENABLED = 'false'
$env:GAME_SERVER_URL = 'ws://127.0.0.1:7654/'
$env:GAME_JOIN_TOKEN = node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('hex'))"
npm run build --workspace @aks-game/game-server
$game = Start-Process node -ArgumentList 'apps\game-server\dist\index.js' -PassThru
```

2. `listening`을 기다린 후 **같은 셸**에서 상태 확인·클라이언트 실행을 합니다.
   실행 시 토큰이 환경으로 상속됩니다.

```powershell
Invoke-RestMethod 'http://127.0.0.1:7654/healthz'
$first = Start-Process $Godot -ArgumentList @('--path', "`"$project`"") -PassThru
$second = Start-Process $Godot -ArgumentList @('--path', "`"$project`"") -PassThru
```

3. 두 창에서 접속·경기 시작 후 경기장을 클릭해 WASD/방향키로 이동합니다.
   60초 후 양쪽 점수·승자를 비교하고 재경기를 확인합니다.

## 기대 결과 / 정리

`WebSocketPeer`가 실행 시 Authorization과 JSON을 사용합니다. Godot RPC가 아닙니다.
네이티브는 loopback에서도 토큰이 필요하며 공유 시험 토큰은 로그인이 아닙니다.
원격 주소는 인증서를 검증하는 WSS여야 합니다.
두 창을 닫고 같은 셸에서 정리합니다.

```powershell
Stop-Process -Id $game.Id
Remove-Item Env:GAME_JOIN_TOKEN,Env:GAME_SERVER_URL
```

선택형 엔진 통합 검사: `$env:GODOT_EXECUTABLE = $Godot` 설정 후
`npm run test:godot`을 실행합니다(OpenSSL 3.x, 약 4분 이상, `npm test`와 별도).
실행하지 않은 엔진·내보내기·원격 검증을 통과로 기록하지 않습니다.
[Godot 4.7 공식 자료](https://docs.godotengine.org/en/4.7/classes/class_websocketpeer.html),
확인일 **2026-12-15**. [다음: 로비](lobby-api.html).

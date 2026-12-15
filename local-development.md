---
layout: default
title: "Lab 00 — 로컬 개발"
lang: ko
---

[English](local-development.en.html) · [전체 과정](development.html)

# Lab 00 — 로컬 개발

**목표:** 접근 권한이 있는 게임 소스를 빌드·검사합니다.
**준비물:** Git, Windows/PowerShell, Node **>=22.15.0**, npm.
공개 문서 저장소만으로 게임을 실행할 수 없습니다. 승인된 접근 절차로 소스를
확보하세요. 비공개 저장소의 익명 복제를 전제하지 않습니다.

## 순서

1. 권한 있는 소스 폴더에서 `lab-v1`을 확인합니다. 다른 작업이 있는
   `main` 체크아웃을 전환하거나 수정하지 않습니다.
2. `npm ci` 전에 이 프로젝트의 Vite/esbuild를 Ctrl+C로 중지합니다.
3. **게임 소스 루트**에서 설치·검사합니다.

```powershell
git branch --show-current
Test-Path .\apps\game-server\src\game.ts
node --version
npm ci
npm run typecheck
npm test
```

기대 결과: `lab-v1`, `True`, 지원 Node 버전, 워크스페이스 빌드와 Node 회귀 통과.
테스트는 단기 로컬 서버를 사용하며 Godot·Docker·AKS를 실행하지 않습니다.

4. 소스 루트 터미널 하나에서 게임 서버를 실행합니다.

```powershell
$env:GAME_HOST = '127.0.0.1'
$env:GAME_PORT = '7654'
$env:AGONES_ENABLED = 'false'
Remove-Item Env:GAME_JOIN_TOKEN -ErrorAction SilentlyContinue
npm run start:game
```

운영·TLS·드레이닝 설정을 상속하지 않은 새 개발 셸을 사용하세요.
토큰 없는 모드는 **loopback 브라우저 개발 전용**이며 네이티브·컨테이너·원격
접속용이 아닙니다. 접속을 위해 보호를 해제하지 않습니다.

5. 다른 소스 루트 터미널에서 실행합니다.

```powershell
Invoke-RestMethod 'http://127.0.0.1:7654/healthz'
npm run dev:client -- --host 127.0.0.1
```

출력된 Vite 주소(보통 `http://127.0.0.1:5173`)를 엽니다. 포트가 달라지면
정확한 `ALLOWED_ORIGINS` 항목을 맞추고 게임 서버를 재시작합니다.

## 결과 / 정리

상태는 `ok`, 브라우저에는 접속 UI가 표시됩니다. 종료 시 두 전경 프로세스를
Ctrl+C로 중지합니다. PC의 모든 Node 프로세스를 종료하지 않습니다.
설치 `EPERM`은 이 체크아웃의 파일 잠금 프로세스를 확인할 이유이지 보호 해제 사유가
아닙니다. [다음: Lab 01 서버](game-server.html).

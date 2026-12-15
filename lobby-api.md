---
layout: default
title: "Lab 03 연습 — 로비 HTTP API"
lang: ko
---

[English](lobby-api.en.html) · [전체 과정](development.html)

# Lab 03 연습 — 로비 HTTP API

**목표:** 프로세스·준비 상태 프로브와 게임 서비스를 구분합니다.
**준비물:** Lab 00 빌드, 권한 있는 소스, 비어 있는 3000 포트.
현재 로비에는 **로그인·참가자 디렉터리·매칭 경로가 없습니다**.

## 순서

1. **소스 루트 터미널**에서 로비를 실행합니다.

```powershell
$env:LOBBY_PORT = '3000'
npm run start:lobby
```

2. 다른 소스 루트 터미널에서 실행합니다.

```powershell
Invoke-RestMethod 'http://127.0.0.1:3000/livez'
Invoke-RestMethod 'http://127.0.0.1:3000/healthz'
curl.exe --silent --output NUL --write-out "%{http_code}" 'http://127.0.0.1:3000/matchmaking'
```

기본 로컬 설정에서 두 프로브는 `ok` / `lobby-api`, 없는 경로는 `404`여야 합니다.
상태 응답은 인증·게임 할당이 아닙니다. 로비는 모든 인터페이스에 바인딩하므로 개발
PC의 인바운드를 제한하세요. 공개 노출 승인이 아닙니다.

3. 경로의 구현 위치를 확인합니다.

```powershell
Get-Content .\apps\lobby-api\src\index.ts
Get-ChildItem .\packages\server-runtime\src
```

`/livez`는 공유 런타임의 프로세스 생존, `/healthz`는 선택형 TLS 재로드의
인증서 유효성까지 반영하는 준비 상태입니다. 리스너는 같습니다.
기본 HTTP이며 PEM 쌍을 지정하는 선택형 설정은 HTTPS입니다.

## 결과 / 정리

비밀·환경 전체 출력 없이 경로·상태 코드를 기록합니다. 로비는 Ctrl+C로 중지합니다.
없는 `/login`, `/allocate`를 실행 가능한 API처럼 만들지 않습니다.
[인증 설계](identity.html) · [매칭 설계](matchmaking.html) ·
[다음: Lab 04](architecture.html).

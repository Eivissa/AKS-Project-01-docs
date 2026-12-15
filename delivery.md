---
layout: default
title: "Lab 05 — 내 PC의 Docker"
lang: ko
---

[English](delivery.en.html) · [전체 과정](development.html)

# Lab 05 — 내 PC의 Docker

**목표:** 로컬 컨테이너 구성을 검사하고 선택적으로 빌드·실행합니다.
**준비물:** 권한 있는 소스, Lab 00, Docker CLI/Compose, 실행용 Linux 엔진.
3000/7654 포트의 수동 서버를 중지하세요. 레지스트리 push·클라우드 빌드는 범위 밖입니다.

## 1. 컨테이너 시작 없이 렌더

새 **소스 루트 PowerShell**에서 실행합니다.

```powershell
docker compose version
docker compose config --no-interpolate
$env:GAME_JOIN_TOKEN = node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('hex'))"
docker compose config --quiet
```

첫 렌더는 표현식을 유지하고 `--quiet`는 생성 토큰을 출력하지 않고 실제 구성을
검사합니다. **자격이 있는 상태에서 일반 `config`, `config --environment`,
컨테이너 전체 검사 출력을 실행하지 않습니다.**
서비스 2개와 loopback 공개 포트를 확인합니다. 컨테이너 wildcard 바인딩·운영 모드는
여전히 실행 시 토큰이 필요합니다.

## 2. 선택형 로컬 빌드·실행

빌드는 기본 이미지·npm 패키지·OS 갱신을 받으므로 망 분리 오프라인 빌드는 아닙니다.
Linux 엔진이 없으면 한계를 기록하고 중단하세요. 유료 ACR 빌드로 임의 대체하지 않습니다.

```powershell
docker version
docker compose build
docker compose up -d
docker compose ps
Invoke-RestMethod 'http://127.0.0.1:3000/healthz'
Invoke-RestMethod 'http://127.0.0.1:7654/healthz'
```

로비·게임 실행과 `ok` 응답을 기대합니다. `deploy\docker\server.Dockerfile`에서
빌드·런타임 단계의 `packages`, 운영 의존성, non-root `USER node`를 확인합니다.
취약점 스캔·클러스터 pull 증거는 아닙니다.

## 3. 정리 / 다음

같은 소스 루트 셸에서 실행합니다.

```powershell
docker compose down
Remove-Item Env:GAME_JOIN_TOKEN
```

공유 이미지·볼륨을 일괄 삭제하지 않습니다. Godot 내보내기·브라우저 HTTPS/WSS·이미지
digest/스캔·AKS 롤아웃은 별도 산출물입니다. [다음: Lab 06 IaC](azure.html).

공식 [Compose config](https://docs.docker.com/reference/cli/docker/compose/config/),
확인일 **2026-12-15**.

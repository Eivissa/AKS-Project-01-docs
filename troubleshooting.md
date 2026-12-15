---
layout: default
title: "참고 실습 — 연결 실패 분리"
lang: ko
---

[English](troubleshooting.en.html) · [전체 과정](development.html)

# 참고 실습 — 연결 실패 분리

**목표:** 보호를 우회하지 않고 계층별로 검사합니다.
**준비물:** Lab 00 로컬 서버. 원격 진단에는 별도로 승인된 운영자 접근·대상
메타데이터가 필요하며 실제 리소스 이름을 공개하지 않습니다.

## 1. 로컬 프로세스 → 포트 → HTTP

**로컬 PowerShell**에서 실행합니다.

```powershell
Get-NetTCPConnection -LocalPort 7654 -State Listen
Test-NetConnection 127.0.0.1 -Port 7654
Invoke-RestMethod 'http://127.0.0.1:7654/healthz'
```

리스너·TCP 성공·`ok`를 기대합니다. 리스너가 없으면 자신의 서버 터미널을 확인합니다.
포트 점유 시 PID·경로를 식별하기 전에 종료하지 않습니다.
HTTP 503이면 경로뿐 아니라 준비 상태·정원·진행 경기를 확인합니다.

## 2. DNS → 경로 → TLS → 권한

**승인된 원격 진단 대상에만** 실행합니다.

```powershell
$hostName = Read-Host 'Approved endpoint DNS name only'
$port = [int](Read-Host 'Approved TCP port')
Get-DnsClientNrptPolicy -Effective
Resolve-DnsName $hostName
Test-NetConnection $hostName -Port $port
```

로컬에서만 살펴보고 원시 NRPT·DNS·계정 출력을 공개하지 않습니다.
VPN 연결은 DNS 선택, 올바른 DNS는 경로, TCP 성공은 인증서 신뢰·API 권한의
증거가 아닙니다. OS DNS 클라이언트와 DNS 서버를 직접 지정하는 도구의 NRPT 적용은
다를 수 있습니다. 해결을 위해 전역 NRPT 삭제·비공개 서비스 공개 전환을 하지 않습니다.

## 3. 증상 분류

| 증상 | 다음 확인 |
| --- | --- |
| 브라우저 WebSocket 실패 | 정확한 Origin·실제 Vite 포트·WS/WSS·토큰 모드 |
| 네이티브 401 | 두 프로세스의 실행 시 토큰 상속 |
| 403 | 계정 로그인이 아닌 Origin 값 |
| 503 | 준비·정원·경기 중·드레이닝 |
| 인증서 오류 | 호스트명·CA·기간, 검증 해제 금지 |
| `npm ci` EPERM | 해당 체크아웃 Vite/esbuild 잠금, 해당 프로세스만 중지 |

## 결과 / 정리

계층·예상·실제·다음 가설을 기록하고 비밀·식별자를 제거합니다.
자신의 로컬 서버를 중지하되 조직 관리 VPN·DNS 설정은 유지합니다.
[운영](operations.html) · [보안](security.html).

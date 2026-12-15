---
layout: default
title: "Lab 07 — 상태와 경기 수명주기"
lang: ko
---

[English](operations.en.html) · [전체 과정](development.html)

# Lab 07 — 상태와 경기 수명주기

**목표:** 응답하는 프로세스·준비된 서비스·정상 게임을 구분합니다.
**준비물:** [Lab 00](local-development.html) 게임,
[Lab 03 로비](lobby-api.html), 로컬 소스 루트 PowerShell.

## 순서

1. 로컬 두 프로세스를 확인합니다.

```powershell
foreach ($port in @(3000,7654)) {
    foreach ($path in @('livez','healthz')) {
        Invoke-RestMethod "http://127.0.0.1:$port/$path"
    }
}
```

기본 로컬 설정은 모두 `ok`입니다. `/livez`는 프로세스 응답, `/healthz`는 준비
상태입니다. 어느 쪽도 참가 인증·경기 성공을 증명하지 않습니다.
TLS 재로드 시 활성 인증서 만료가 준비·신규 참가를 막아도 기존 WSS는 유지할 수 있으며,
새 클라이언트는 여전히 TLS 신뢰를 검사합니다.

2. [두 탭 경기](browser-client.html) 중 세 번째 접속이 거절되는지 확인합니다.
   결과 후 재경기, 전원 이탈 후 재접속의 방 초기화를 확인합니다.
3. Lab 00 빌드 후 로컬 수명주기 회귀를 실행합니다.

```powershell
node --test --test-name-pattern="opt-in drain|idle drain|drain deadline" tests\smoke.test.mjs
```

선택 사례가 통과해야 합니다. 모의 SDK·시간 제어를 사용하며 실제 Agones·Linux
신호·클러스터 삭제 검증이 아닙니다.

## 운영자 확인표 — 설계이며 적용 지시 아님

- `GAME_DRAIN_ENABLED`는 기본 비활성입니다. 선택형 드레이닝은 신규 참가·시작·재경기를
  막고 경기·Health를 유지하며 최대 70초 대기 후 제한된 SDK 종료를 요청합니다.
- Agones·드레이닝 활성 시 경기 시작에는 **Allocated** 관찰이 필요합니다.
  자체 할당은 없습니다. TLS 적격 label은 비동기이며 원자적 할당 차단·철회가 아닙니다.
- 롤아웃·축소 전에 활성 경기, 이전 이미지 digest, 설정·Secret 버전,
  승인된 종료 유예·복구 경로를 확인합니다.
- PDB는 노드 장애·강제 삭제 생존을 보장하지 않습니다. 메모리 상태·최선형 결과 전송은
  영속 복구가 아닙니다.

## 정리 / 다음

클라이언트를 닫고 로컬 서버를 Ctrl+C로 중지합니다. 클러스터 종료·할당은 승인되지
않았습니다. [보안 연습](security.html) · [다음: Lab 08](cicd.html).

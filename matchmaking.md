---
layout: default
title: "설계 연습 — 매치메이킹"
lang: ko
---

[English](matchmaking.en.html) · [전체 과정](development.html)

# 설계 연습 — 매치메이킹

**목표:** 제한된 대기·인증이 있는 할당 흐름을 설계합니다.
**준비물:** [인증 연습](identity.html), [아키텍처](architecture.html).
큐·자동 매칭·로비 할당 API는 **미구현**입니다.
수동 접속·SDK Ready/Health는 이 기능이 아닙니다.

## 순서

1. 인증 요청 → 로비/매치메이커 → Agones 할당 → 주소·제한된 티켓 →
   게임 접속 검사의 책임을 그립니다.
2. 권한 있는 소스 루트 PowerShell에서 예제를 **전송하지 않고** 읽습니다.

```powershell
Get-Content .\deploy\agones\allocation.example.yaml
Get-Content .\deploy\agones-aks-tls\allocation.example.yaml
```

소스 권한이 없으면 아래 계약으로 연습합니다. 예제에 `kubectl create`를 실행하지
않습니다. 할당은 실제 상태를 바꾸고 준비 용량을 소비합니다.
3. 상태·제한을 명세합니다.

```text
requested -> authenticated -> allocating -> allocated -> joined
                    |              |
                 rejected       timed-out -> bounded retry / cancel
```

4. 재시도 멱등성, 취소 담당자, 시간 제한, 준비 용량 부족, 할당 후 빈 서버 폐기를
   정의합니다.

## 기대 결과

| 실패 | 필요한 설계 결정 |
| --- | --- |
| 중복 요청 | 같은 경기 반환 또는 안전한 거절, 고아 할당 방지 |
| Ready 용량 없음 | 제한된 대기·오류, 즉시 노드 제공 약속 금지 |
| 할당 후 응답 유실 | 요청·경기 ID로 조정 |
| 만료 티켓·다른 주소 | 안전하게 거절·해결 |
| TLS-ready label 지연 | 접속 차단 유지, label은 원자적 제외가 아님 |

FleetAutoscaler는 준비 서버, Cluster Autoscaler는 노드 용량을 담당합니다.
어느 것도 구현된 플레이어 큐가 아닙니다. 최소 할당 권한은 서버 측에 두고
Godot·브라우저 빌드에는 포함하지 않습니다.

## 정리 / 다음

결과는 상태·실패 표이며 실행되는 매치메이커가 아닙니다.
할당하지 않았으므로 실습 정리로 GameServer를 삭제하지 않습니다.
[다음: 영속화 설계](persistence.html) · [실습으로](development.html).

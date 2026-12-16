---
layout: default
title: "Lab 08 — CI/CD 관문 확인"
lang: ko
---

[English](cicd.en.html) · [전체 과정](development.html)

# Lab 08 — CI/CD 관문 확인

**목표:** 성공한 workflow가 증명하는 범위와 승인 지점을 확인합니다.
**준비물:** 권한 있는 소스, Lab 00. workflow를 실행하거나 Azure 권한을
부여하는 실습이 아닙니다.

## 순서

1. **소스 루트 PowerShell**에서 정의를 확인합니다.

```powershell
Get-Content .\.github\workflows\ci.yml
Get-Content .\.github\workflows\publish-images.yml
Get-Content .\.github\workflows\publish-docs.yml
```

2. 역할을 분류합니다.

| Workflow | 증거 / 경계 |
| --- | --- |
| `ci.yml` | 타입·빌드·Node 회귀, 발행·스캔 정책 검사, 오프라인 AKS 검사 |
| `publish-images.yml` | 수동·main 전용 OIDC/환경 관문, ACR 빌드·digest 조회·Defender 스캔 관문 |
| `publish-docs.yml` | 선별 문서 동기화이며 게임 배포 아님 |
| 공개 Pages workflow | 그림·Jekyll 빌드와 통합 사이트 artifact 하나 |

이미지 발행에는 실제 federation·역할·저장소 활성 변수·환경 승인이 필요합니다.
이미지 workflow는 AKS 매니페스트를 적용하지 않습니다.
스캔 정책 단위 검사는 새 이미지 스캔이 아닙니다.
Node CI 통과로 Godot·로컬 Docker 실행을 주장하지 않습니다.

3. 자격 없는 로컬 소스 검사를 실행합니다.

```powershell
node --test tests\image-scan.test.mjs tests\publish-docs.test.mjs
node scripts\publish-docs.mjs --check
```

정책·경계 검사가 통과해야 합니다. Azure에 접속해 이미지를 인증하거나 발행하지 않습니다.

**Terraform 추가 검사(2026-12-17):** [Lab 06-T](terraform.html)의 로컬 도우미는
fmt·backend 없는 init·validate·mock 계획 10개를 검사합니다. 별도 소스 변경분이며,
기존 `ci.yml`에 자동 연결되거나 실제 Azure plan/apply가 실행됐다는 뜻은 아닙니다.

## 배포 계획 연습

검토 소스 → 불변 이미지 digest·실제 스캔 → 오프라인 렌더 → 승인된 실제 계획 →
명시적 비용·변경 승인 → 정책·워크로드 롤아웃 → 실제 pull·CSI·Ready →
승인된 경기 → 빈 서버 폐기·복구 관문을 적습니다. 자격·할당 권한은 운영자에게
두고 클라이언트에 포함하지 않습니다. 보류된 스캔을 “테스트 통과”로 대체하지 않습니다.

문서는 `main`이 사이트 루트, `lab-v1`이 `/lab-v1`입니다.
통합 발행 설계는 게임 릴리스 변경이 아닌 [다음 연습](publishing.html)에서 확인합니다.

## 정리 / 다음

로컬 검사는 클라우드 리소스를 만들지 않습니다. 정리 명목으로 OIDC 활성화·이미지
빌드 실행·매니페스트 적용을 하지 않습니다.
[발행 실습](publishing.html) · [완료 확인표](wbs.html).

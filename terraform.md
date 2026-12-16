---
layout: default
title: "Lab 06-T — Terraform 신규 환경 준비"
lang: ko
---

[English](terraform.en.html) · [전체 과정](development.html) · [Lab 06](azure.html)

# Lab 06-T — Terraform 신규 환경 준비

**목표:** 별도 신규 환경용 구성을 읽고 **Azure 접속·리소스 생성 없이**
검사합니다. 기존 Bicep 환경 이관 실습이 아닙니다.
**준비물:** Windows/PowerShell, 공식 Terraform **1.17.3**을 PATH에 설치한 셸,
Terraform 추가분을 포함한 권한 있는 소스 체크아웃.

**2026-12-17 확인:** 추가분은 별도 소스 변경으로, 소스 `main`·`lab-v1`에는
아직 없습니다. 문서 브랜치만 바꿔서는 실행 파일이 생기지 않습니다.
파일이 없으면 해당 검토 리비전을 먼저 확보하고, 없이는 읽기 실습만 진행합니다.
공개 문서 저장소는 실행 소스를 배포하지 않습니다.

## 1. 무엇을 만드는지 구분하기

| 구분 | 구성 / 별도 작업 |
| --- | --- |
| 도구 | Terraform `>=1.17.3, <1.18.0`, Microsoft `Azure/azapi` `2.14.0` |
| 기반 | Australia East AKS 1.36.6, 시스템 노드 2개·게임 노드 1개, Cilium overlay |
| 접근 | Entra AKS 관리, 운영자 `/32`, 노드 공개 IP 없음, ACR·사용자 할당 ID·범위 제한 역할 |
| 비밀·운영 | 공개 접근을 끈 Vault·Private Endpoint·DNS, Entra/OpenVPN P2S·DNS Resolver, 노드 수신 제한 |
| 관측 | Container Insights DCR/연결, Log Analytics 테이블 4개·보존 30일 |
| 별도 | state 저장소, VPN 앱/권한/클라이언트 설정, 이미지·Agones·워크로드·Secret 값 |

ACR·모니터링까지 모두 사설인 구성은 아닙니다. VPN은 Vault 운영 경로이며
게임 hostPort 접속 경로가 아닙니다. VM·VPN Gateway·DNS Resolver에는 유휴 비용도
발생합니다. 버전·SKU·zone 지원/용량과 전체 비용은 실제 계획 전에 재확인합니다.

**확인할 결과:** “인프라 구성”, “게임 배포”, “실제 접속 검증”을 각각 적습니다.
구성 파일이나 테스트 통과만으로 게임 실행을 완료했다고 기록하지 않습니다.

## 2. 안전한 소스 체크아웃 확인

위 준비물을 갖춘 **게임 소스 루트 PowerShell**에서 실행합니다.

```powershell
if (-not (Test-Path .\infra\terraform\versions.tf) -or
    -not (Test-Path .\scripts\Test-Terraform.ps1)) {
    throw 'Obtain the reviewed Terraform source revision before continuing.'
}
terraform version
if ($LASTEXITCODE -ne 0) { throw 'Terraform CLI is unavailable.' }
```

CLI 1.17.3과 잠긴 AzAPI 2.14.0을 확인합니다. `.terraform.lock.hcl`을 임의 갱신하지
않습니다. 실제 tfvars·state·초기화된 backend가 없는 별도 체크아웃을 사용하고
`TF_DATA_DIR`을 공유하지 않습니다.

## 3. backend 없는 검사 실행

```powershell
.\scripts\Test-Terraform.ps1
```

도우미는 종료 코드를 확인하며 다음 순서로 실행합니다.

```text
version → fmt -check -recursive
→ init -backend=false -input=false -lockfile=readonly
→ validate -no-color → test -no-color -test-directory=tests
```

**예상 결과:** format/validate 성공, **10 passed, 0 failed**.
시험은 `mock_provider "azapi"`와 `command = plan`만 사용하며 Azure 자격이
필요 없습니다. init은 공급자를 다운로드할 수 있으므로 “인터넷 불필요”는 아닙니다.

기본 토폴로지 외에 미확인 배포 범위, 겹친 CIDR, 기존 환경 접두사, 잘못된/공개
네트워크, API wildcard, 제외 zone, audience 자리표시자 거절을 검사합니다.
도우미가 실제 변수·state·backend·공유 data directory를 발견하면 **중단**합니다.
이를 지우거나 도우미를 우회하지 말고 별도 깨끗한 체크아웃을 준비합니다.

## 4. 중단 — 실제 배포는 별도 승인

다음은 계획 연습입니다. 이 실습에서 실행하지 않습니다.

1. 신규 환경의 구독/tenant·리전·버전/SKU/zone·CIDR 겹침·이름 충돌·권한·
   VPN audience·비용을 검토하고 승인받습니다.
2. 별도 승인된 기존 Azure Storage 컨테이너를 state용으로 준비합니다.
   Entra 인증·최소 범위 Blob 권한·제한된 네트워크·잠금/복구가 필요합니다.
   `azurerm` backend는 AzureRM 리소스 공급자가 아니라 **state 저장 방식**입니다.
3. 예제 변수/backend 파일을 비공개 입력으로 작성합니다.
   `deployment_scope_confirmed=false`는 확인 장치이며 권한 승인이나 인증 차단이 아닙니다.
4. 실제 plan 조회도 승인 후 수행합니다. 전체 생성/변경/삭제/교체·역할·비용을
   검토하고, 정확한 저장 계획에 별도 apply 승인을 받습니다.
   **일반 plan은 Azure에 접속할 수 있고, 저장 계획 apply는 대화형 확인을 생략합니다.**
5. 적용 후 별도로 노드·CSI·역할·Vault 사설 DNS/TLS·공개 접근 거절·VPN→노드
   차단·로그를 검증합니다. [Agones·게임 배포](azure.html)는 별도 관문입니다.

기존 환경에 이 구성을 바로 적용하지 않습니다. 이관은 별도 inventory·일치 구성/
import 표·state 백업/복구·Bicep 쓰기 중지·검토한 no-op plan이 필요합니다.
ARM 리소스별 관리 주체는 하나만 두고 AKS 관리 내부 리소스는 개별 인수하지 않습니다.
일부 주요 리소스의 `prevent_destroy`는 Azure 잠금이나 모든 변경·활성 경기 보호가 아닙니다.

## 결과 / 정리

실제 종료 코드·10개 시험 결과·미검증 항목을 기록합니다.
state·plan/JSON·backend 캐시·실제 변수·토큰/PEM을 Git·공개 이슈·CI artifact에
올리지 않습니다. 토큰/PEM은 Terraform 입력에도 넣지 않습니다.
Azure 리소스를 만들지 않았으므로 클라우드 삭제 명령도 없습니다.
[Lab 06의 매니페스트 렌더](azure.html) · [다음: Lab 07](operations.html).

**확인일 2026-12-17:** 유지관리자의 Windows 로컬 도우미에서 fmt·backend 없는
init·validate·mock 10/10을 확인했습니다. 독자 PC, 실제 backend·Azure
plan/import/apply/destroy·AKS/VPN 수용 검증 완료를 뜻하지 않습니다.

공식 자료:
[Terraform 설치](https://developer.hashicorp.com/terraform/install) ·
[mock 시험](https://developer.hashicorp.com/terraform/language/tests/mocking) ·
[Azure Blob backend](https://developer.hashicorp.com/terraform/language/backend/azurerm) ·
[plan 동작](https://developer.hashicorp.com/terraform/cli/commands/plan) ·
[Microsoft AzAPI](https://learn.microsoft.com/en-us/azure/developer/terraform/overview-azapi-provider).

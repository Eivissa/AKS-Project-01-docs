---
layout: default
title: "Terraform으로 새 Azure 환경 준비하기"
lang: ko
---

[English](terraform.en.html) · [Azure 구성](azure.html)

# Terraform으로 새 Azure 환경 준비하기

**기존 Bicep 환경은 유지하고, 별도 신규 환경을 만드는 Terraform 경로를 추가했습니다.**
기존 환경 이관이나 Terraform 실제 배포 완료를 뜻하지 않습니다.
**2026-12-17 확인 시 구성은 로컬 작업 변경이며 main에 병합된 릴리스가 아닙니다.**
실행 전에 권한 있는 소스 체크아웃에 아래 파일이 있는지 확인하세요.
공개 문서 저장소에는 게임·인프라 소스가 없습니다.

## 1. 구성 범위

| 구분 | 검토한 구성 |
| --- | --- |
| 도구 | Terraform `>=1.17.3, <1.18.0`, Microsoft `Azure/azapi` `2.14.0` 고정 |
| 대상 | Australia East, AKS 1.36.6, zone 1 또는 3 — 실제 지원·용량은 재확인 |
| 노드 | 시스템 `Standard_D4as_v6` 2개, 게임 `Standard_D2as_v6` 1개, Cilium overlay |
| 접속 | AKS Entra 관리·로컬 계정 비활성화·운영자 `/32`, 노드 공개 IP 없음 |
| 레지스트리·신원 | Basic ACR, 사용자 할당 ID 3개, 범위 제한 역할 4개, OIDC/Workload Identity |
| 비밀 경로 | 생성 시부터 공개 접근을 끈 Key Vault, Private Endpoint·private DNS |
| 운영자 경로 | Entra/OpenVPN P2S `VpnGw1AZ`, DNS Private Resolver, P2S→노드·Internet 수신 차단 |
| 관측 | Container Insights DCR/연결, Log Analytics 테이블 4개·보존 30일 |

ACR·Log Analytics까지 모두 사설 접속인 구성은 아닙니다.
VPN은 비공개 Vault 운영 경로이며 게임 hostPort를 열지 않습니다.
VM 3개·VPN Gateway·DNS Resolver는 플레이어가 없어도 비용이 발생합니다.
예산 알림·자동 업그레이드·자동 확장은 포함하지 않습니다.

**별도 작업:** VPN 앱/할당/동의·클라이언트/DNS 설정, state 저장소, 이미지·Agones·
Kubernetes 워크로드, Secret 값과 개별 Secret reader/TLS 역할.
이 구성만으로 게임 접속·경기·원격 WSS가 제공되지는 않습니다.

## 2. 로컬 검사부터

공식 [Terraform 배포본](https://developer.hashicorp.com/terraform/install)의 체크섬을
확인해 설치합니다. 시험 버전은 **1.17.3**입니다. 권한 있는 **게임 소스 루트의 새
PowerShell**에서 실행합니다.

```powershell
Test-Path .\infra\terraform\versions.tf
Test-Path .\scripts\Test-Terraform.ps1
terraform version
.\scripts\Test-Terraform.ps1
```

두 파일이 없으면 해당 구성이 포함된 소스 리비전을 먼저 확보합니다.
현재 셸에 설치 경로가 반영되지 않았다면 실제 실행 파일 경로를 지정할 수 있습니다.

```powershell
$env:TERRAFORM_CLI_PATH = Read-Host 'Full path to official terraform.exe'
.\scripts\Test-Terraform.ps1
```

도우미는 다음 검사를 순서대로 실행하고 실패 시 중단합니다.

```text
version → fmt -check -recursive
→ init -backend=false -input=false -lockfile=readonly
→ validate → test -test-directory=tests
```

init은 Registry 공급자 다운로드가 필요할 수 있지만 Azure Blob backend는 초기화하지
않습니다. 시험은 **mock provider + command=plan**만 사용합니다.
실제 자동 로딩 tfvars·state·초기화된 backend·`TF_DATA_DIR`이 있으면 도우미는
거절합니다. 이를 지워 우회하지 말고 별도 깨끗한 체크아웃을 사용하세요.

**이번 확인:** Windows에서 도우미를 실행해 fmt·backend 없는 init·validate와
모의 계획 **10/10**이 통과했습니다. 토폴로지, 범위 확인, CIDR 겹침, 기존 환경 접두사,
네트워크 형식, API wildcard, zone·audience 자리표시자 거절을 검사했습니다.
실제 Azure plan·정책·용량·권한·네트워크 수용 검증은 아닙니다.

## 3. 실제 배포는 별도 승인

1. **새 환경**의 구독/테넌트·리전·버전/SKU/zone·CIDR/경로·모든 이름 충돌·
   운영자/VPN audience 권한·역할·비용을 검토하고 승인받습니다.
2. 별도로 승인된 기존 Azure Storage 컨테이너를 state용으로 준비합니다.
   Entra 인증, 최소 범위 Blob 권한, 제한된 네트워크, 잠금·복구 정책이 필요합니다.
   backend 설정의 `azurerm`은 backend 종류이며 **AzureRM 리소스 공급자 사용을
   뜻하지 않습니다**.
3. `terraform.tfvars.example`과 `backend.tfbackend.example`을 비공개 작업 파일로
   복사하고 자리표시자를 교체합니다. 기본 `deployment_scope_confirmed=false`는
   실수 방지 확인 값이지 권한 승인·인증 차단 장치가 아닙니다.
4. 실제 계획 조회 승인 후 대상 인증·backend를 확인하고 **전체 plan**과 해시,
   생성/변경/삭제/교체·역할·비용을 비공개 검토합니다. 일반 `terraform plan`은
   실제 Azure를 조회할 수 있으므로 위의 mock 시험과 다릅니다.
5. 정확한 저장 계획에 별도 apply 승인을 받습니다. 저장 계획 적용은 대화형 확인을
   생략하므로 명령 실행 자체를 승인으로 취급하지 않습니다. 입력·코드·공급자·
   실제 상태가 바뀌면 재계획/재검토합니다.
6. 승인된 적용 뒤 실제 노드·CSI·역할 전파·Vault 사설 DNS/TLS·공개 접근 거절·
   VPN→노드 차단·로그·잔여 비용을 확인합니다. [Agones·앱 배포](azure.html)는 별도입니다.

자동 apply/destroy 절차는 제공하지 않습니다. 정리·삭제도 별도 승인 대상입니다.

## 4. 기존 환경과 state 보호

- 신규 환경용 구성을 기존 RG에 실행하거나 접두사 제한만 풀어 적용하지 않습니다.
- 이관은 별도 inventory·일치 구성/import 표·state 백업·복구 계획이 필요합니다.
  Bicep의 이름 생성과 Terraform의 SHA256/UUIDv5는 같지 않습니다.
- ARM 리소스별 관리 주체는 하나만 둡니다. 인수 시 Bicep 쓰기를 중지하고,
  승인된 import 후 전체 검토한 **no-op plan**부터 확보합니다.
  AKS가 관리하는 VMSS/LB/NIC 등을 개별 인수하지 않습니다.
- `prevent_destroy`는 일부 주요 리소스의 Terraform 삭제 방지일 뿐 Azure 잠금이나
  업데이트·모든 하위 객체·활성 경기 보호가 아닙니다.
- state·plan/JSON·backend 캐시·실제 변수 파일을 Git·공개 이슈·CI artifact에
  올리지 않습니다. 임의 이름의 export 파일까지 자동 ignore되지는 않습니다.
  참가 토큰·PEM·비밀 값은 HCL/tfvars/state에 넣지 않습니다.

## 확인 범위와 공식 자료

확인일 **2026-12-17 KST**. 구성·도우미·mock 시험을 대조하고 로컬 검사만 실행했습니다.
실제 backend 생성/이관·Azure plan/import/apply/destroy·Entra 변경·AKS/VPN 수용 검증은
수행하지 않았습니다. 문서 게시도 Azure 배포가 아닙니다.

- [Microsoft AzAPI](https://learn.microsoft.com/en-us/azure/developer/terraform/overview-azapi-provider)
- [모의 공급자 시험](https://developer.hashicorp.com/terraform/language/tests/mocking)
- [Azure Blob backend와 자격 주의](https://developer.hashicorp.com/terraform/language/backend/azurerm)
- [실제 plan 동작](https://developer.hashicorp.com/terraform/cli/commands/plan)
- [기존 리소스 import](https://developer.hashicorp.com/terraform/language/import)

[CI/CD](cicd.html) · [배포 산출물](delivery.html) · [공개 WBS](wbs.html)

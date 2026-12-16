---
layout: default
title: "Lab 06 — Azure·AKS 오프라인 준비"
lang: ko
---

[English](azure.en.html) · [전체 과정](development.html)

# Lab 06 — Azure·AKS 오프라인 준비

**목표:** **클라우드 쓰기 없이** IaC 컴파일·매니페스트 렌더를 합니다.
**준비물:** 권한 있는 소스, 설치된 Bicep CLI·kubectl.
컴파일·렌더에는 Azure 계정·클러스터가 필요 없습니다.
도구는 미리 설치하며 의존성 다운로드에는 인터넷이 필요할 수 있습니다.

**2026-12-17 추가:** 아래는 기존 Bicep 경로입니다. 별도 신규 환경용 Terraform은
[Lab 06-T](terraform.html)에서 소스 준비 → backend 없는 검사 → mock 계획 →
배포 승인 관문을 연습합니다. 기존 Bicep 리소스 이관은 포함하지 않습니다.
Terraform을 선택해도 아래 매니페스트 렌더·앱 배포 관문은 별도입니다.

## 1. 템플릿 로컬 컴파일

**소스 루트 PowerShell**에서 표준 출력으로 생성 JSON 파일을 남기지 않습니다.

```powershell
bicep --version
bicep build .\infra\azure\main.bicep --stdout | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'Bicep compilation failed' }
bicep build .\infra\azure\vpn-private-access.bicep --stdout | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'VPN template compilation failed' }
```

종료 코드 0을 확인하고 경고도 검토합니다. 소스 도우미의 환경 전용 기본값을
공개 예제에 복사하거나 기존 환경에 최초 생성 스크립트를 재사용하지 않습니다.

## 2. 적용 없이 렌더

```powershell
kubectl kustomize .\deploy\kubernetes\aks-lobby
kubectl kustomize .\deploy\kubernetes\aks-policies
kubectl kustomize .\deploy\agones-aks
```

YAML 출력의 `REPLACE_WITH_...`는 의도된 자리표시자이며 **배포 가능한 값이 아닙니다**.
로비·게임 namespace 분리, 이미지·Secret 메타데이터, 게임 TCP hostPort
`7000-7099`(컨테이너 `7654`)를 확인합니다. 렌더는 API 스키마·생성 Pod admission·
스케줄링·CSI·네트워크 검증이 아닙니다.

Go가 설치되어 있다면 선택적으로 실행합니다.

```powershell
Push-Location .\tests\aks
try { go test -count=1 ./... } finally { Pop-Location }
```

Go 모듈을 받을 수 있지만 실제 배포가 아닌 오프라인 fixture·렌더 검사입니다.
후속 `Render-AksManifests.ps1`에는 승인된 불변 digest·identity·Secret 버전
메타데이터가 필요합니다. 운영 입력을 임의 생성하지 않습니다.

## 3. 중단 — 실제 조회·변경은 별도 승인

실제 조회 전에도 구독·tenant·리전·클러스터·접근·비용·범위를 확인하고 승인받습니다.
그 후에만 권한 있는 운영자가 읽기 전용으로 확인할 수 있습니다.

```powershell
# Only in an already approved operator session/context.
kubectl config current-context
kubectl get nodes
kubectl get gameservers -n multiplayer
```

원시 출력을 공유하지 않습니다. 이 실습은 `apply`·배포 생성·ACR 빌드/push·할당·
비밀 조회/쓰기·리소스 삭제 승인이 아닙니다.
후속 변경은 증분 계획/what-if 검토 → 명시적 비용·변경 승인 → 게임 namespace보다
정책 선행 → Agones·워크로드 → 실제 검증 → 승인된 정리 순서입니다.
what-if는 별도 실제 계획 단계이며 오프라인 검증이 아닙니다.

## 결과 / 정리

로컬 종료 코드·남은 자리표시자를 기록합니다. 클라우드 리소스를 만들지 않았으므로
클라우드 정리 명령도 없습니다. 기존 리소스를 “실습 정리”로 삭제하지 않습니다.
[다음: Lab 07](operations.html).

공식 자료, **2026-12-15**:
[Bicep build](https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/bicep-cli#build),
[AKS 빠른 시작](https://learn.microsoft.com/en-us/azure/aks/learn/quick-kubernetes-deploy-cli)
(참고만 하고 배포 실행 금지),
[Agones 예제](https://agones.dev/site/docs/getting-started/create-gameserver/)
(해당 UDP 예제는 이 TCP WebSocket 게임이 아님).

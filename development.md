---
layout: default
title: "lab-v1 전체 과정"
lang: ko
---

[English](development.en.html) · [시작](index.html)

# lab-v1 전체 과정

**목표:** 소스 검사·로컬 실행·실제 인프라 검증을 구분하며 게임부터 배포 준비까지
진행합니다. 준비물은 Windows/PowerShell, Node **>=22.15.0**, 실행 실습을 위한
게임 소스 접근 권한입니다. 공개 문서만으로 그림·설계 연습은 가능합니다.

## 번호순 실습

1. **00** [로컬 개발](local-development.html): 설치·타입 검사·테스트.
2. **01** [게임 서버](game-server.html)·[게임 설계](game-design.html):
   클라이언트 변경 전에 서버 판정을 확인합니다.
3. **02** [브라우저](browser-client.html)·[게임 통신](game-networking.html):
   직접 플레이하고 메시지를 관찰합니다.
4. **03** [Godot](godot-client.html)·[로비 API](lobby-api.html):
   네이티브 토큰 접속과 HTTP 상태 경로를 구분합니다.
5. **04** [아키텍처](architecture.html)·[그림 연습](architecture-diagrams.html):
   현재·계획 경로를 나눕니다.
6. **05** [배포 산출물](delivery.html): 로컬 Docker 구성·빌드·실행.
7. **06** [Azure](azure.html): 오프라인 IaC·렌더 후 승인 관문.
   - **06-T** [Terraform](terraform.html): 신규 환경용 대안, 별도 소스 준비·mock 검사.
     기존 Bicep 환경에 두 도구를 함께 적용하지 않습니다.
8. **07** [운영](operations.html)·[보안](security.html):
   생존·준비·접속·경기 보호를 확인합니다.
9. **08** [CI/CD](cicd.html)·[문서 발행](publishing.html):
   자동화를 확인하고 두 판의 내용을 섞지 않고 검증합니다.

## 설계·참고 연습

- [인증](identity.html): 계정·세션·티켓 계약 — **미구현**.
- [매치메이킹](matchmaking.html): 할당·재시도 계약 — **미구현**.
- [영속화](persistence.html): 멱등 결과 저장 계약 — **미구현**.
- [문제 해결](troubleshooting.html): 프로세스·TCP·DNS·TLS·권한 분리.
- [AI 협업](ai-collaboration.html): 증거에 근거한 변경 검토.
- [WBS](wbs.html): 공개 작업 이력과 발행 완료 기준.

## 증거 확인점

공개 문서 체크아웃이 아닌 권한 있는 **게임 소스 루트**에서 실행합니다.

```powershell
git branch --show-current
node --version
npm run typecheck
npm test
```

`lab-v1`, 지원 Node, 검사 통과를 확인합니다. 과거 결과를 빌리지 말고 실제 실패를
기록하세요. Godot·Docker·원격 WSS·AKS는 각각 별도 검증입니다.
Terraform 추가분은 소스 `lab-v1`에 아직 없으므로 Lab 06-T에서 별도 소스 준비를 확인합니다.
정리: 자신이 실행한 실습 프로세스만 중지하고 각 실습의 정리 절차를 따릅니다.
[Lab 00 시작](local-development.html).

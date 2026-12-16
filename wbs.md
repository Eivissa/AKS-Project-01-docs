---
layout: default
title: 공개 문서 WBS
lang: ko
---

[English](wbs.en.html) · [프로젝트 소개](index.html)

# 공개 문서 WBS

문서 작성·보완·검증은 [공개 문서 Project](https://github.com/users/Eivissa/projects/6)와
[이슈 목록](https://github.com/Eivissa/AKS-Project-01-docs/issues)에서 관리합니다.
비공개 게임 개발 WBS와 별개이며 내부 작업·운영 로그를 복사하지 않습니다.
이 페이지는 관리 방법과 작업 목록이고, **최신 상태는 Project와 각 이슈가 기준**입니다.

## 문서 작업 목록

| WBS | 문서 작업 |
| --- | --- |
| DOC-01 | [문서 WBS·갱신 절차 구성](https://github.com/Eivissa/AKS-Project-01-docs/issues/1) |
| DOC-02 | [프로젝트 소개·아키텍처 상세화](https://github.com/Eivissa/AKS-Project-01-docs/issues/2) |
| DOC-03 | [서버 판정·WebSocket·Godot 개발 과정](https://github.com/Eivissa/AKS-Project-01-docs/issues/3) |
| DOC-04 | [Windows 로컬 실행·검증](https://github.com/Eivissa/AKS-Project-01-docs/issues/4) |
| DOC-05 | [Azure·AKS·Agones 단계별 구성](https://github.com/Eivissa/AKS-Project-01-docs/issues/5) |
| DOC-06 | [VPN·DNS·NRPT 문제 해결](https://github.com/Eivissa/AKS-Project-01-docs/issues/6) |
| DOC-07 | [배포·운영·비용 관리](https://github.com/Eivissa/AKS-Project-01-docs/issues/7) |
| DOC-08 | [문서 작성·자동 게시 가이드](https://github.com/Eivissa/AKS-Project-01-docs/issues/8) |
| DOC-09 | [AI 협업 사례·구성요소별 상세 가이드](https://github.com/Eivissa/AKS-Project-01-docs/issues/10) |
| DOC-10 | [자연스러운 개발 기록 문체로 개정](https://github.com/Eivissa/AKS-Project-01-docs/issues/11) |
| DOC-11 | [웹에서 확대할 수 있는 아키텍처 그림](https://github.com/Eivissa/AKS-Project-01-docs/issues/12) |
| DOC-12 | [Azure 공식 아이콘·네트워크·접근 권한 상세 그림](https://github.com/Eivissa/AKS-Project-01-docs/issues/13) |
| DOC-13 | [게임 통신 프로토콜·동기화 알고리즘과 네트워크 그림](https://github.com/Eivissa/AKS-Project-01-docs/issues/14) |
| DOC-14 | [게임·인프라 CI/CD 현재 상태와 승인형 도입 가이드](https://github.com/Eivissa/AKS-Project-01-docs/issues/15) |
| DOC-15 | [lab-v1 단계별 실습 문서와 버전별 게시](https://github.com/Eivissa/AKS-Project-01-docs/issues/16) |
| DOC-16 | [Terraform 배포 경로의 공개 메인 문서 반영](https://github.com/Eivissa/AKS-Project-01-docs/issues/17) |

[전체 가이드](development.html)와 [AI 협업 사례](ai-collaboration.html)가 각 주제를 연결합니다.
표의 존재만으로 완료를 뜻하지 않으며, 실제 검토·게시 증거와 최신 상태는 이슈에서 확인합니다.

## 새 작업 등록

1. [문서 작업 양식](https://github.com/Eivissa/AKS-Project-01-docs/issues/new?template=documentation.yml)으로
   대상 페이지·독자에게 필요한 내용·범위·완료 기준·검증 계획·의존성을 작성합니다.
2. 관리자가 중복을 확인하고 다음 미사용 `DOC-NN` ID를 이슈 제목과 Project의 `WBS ID`에 지정합니다.
3. 담당자·우선순위·완료 기준을 지정하고 상태를 `Todo`로 둡니다. 확정하지 않은 일정은 만들지 않습니다.
4. Project 쓰기 권한이 있는 사람이 양식으로 생성하면 Project에 자동 추가됩니다.
   외부 기여자나 CLI로 만든 이슈는 관리자가 Project 포함 여부를 확인하고 수동 추가합니다.

## 진행과 완료

- **Todo**: 범위와 완료 기준을 정한 미착수 작업.
- **In Progress**: 작성·검토·게시 중인 작업. 단계마다 확인 시각·변경·실제 검증·남은 제약을 댓글에 기록합니다.
- **blocked 라벨**: 근거·검증·선행 작업을 기다리는 경우 이유와 해제 조건을 기록합니다.
  Project에는 별도 Blocked 상태가 없으므로 현재 상태를 유지하고 라벨로 표시합니다.
- **Done**: 아래 완료 기준을 모두 확인한 뒤 Project를 Done으로 바꾸고 이슈를 닫습니다.

완료하려면 한영 문서와 링크가 일치하고, 공식 근거·확인일·실행한 결과·미확인 사항이 구분되어야 합니다.
본문·이미지·메타데이터의 공개 범위를 검토하고 자동 게시 성공과 **실제 HTTPS 페이지**를 확인해
URL·검증 시각을 이슈에 남깁니다. 준비만 한 작업이나 미실행 테스트를 성공으로 기록하지 않습니다.

## 문서 원본과 공개 경계

사이트 파일과 이슈 양식은 작성자가 관리하는 게시 원본의 `public-docs`에서 수정합니다.
공개 저장소 파일을 직접 바꾸면 다음 게시가 덮어씁니다. 반면 **이슈·댓글·Project 상태는
파일 동기화 대상이 아니므로 유지**됩니다.

비밀·실제 계정 정보·민감한 운영 자료·비공개 개발 이슈의 본문이나 로그는 게시하지 않습니다.
공개 문서는 검토한 예시·자리표시자와 공개 가능한 검증 결과만 사용합니다.
문서 작업 Done은 게임 서비스·클러스터 배포 완료나 보안 인증을 뜻하지 않습니다.

## 공식 근거

확인일: **2026-12-13**.

- [Project 생성](https://docs.github.com/en/issues/planning-and-tracking-with-projects/creating-projects/creating-a-project)
- [저장소에 Project 연결](https://docs.github.com/en/issues/planning-and-tracking-with-projects/managing-your-project/adding-your-project-to-a-repository)
- [Issue 양식과 Project 자동 추가 조건](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms)

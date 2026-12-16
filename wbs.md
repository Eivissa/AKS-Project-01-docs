---
layout: default
title: "참고 연습 — 공개 WBS"
lang: ko
---

[English](wbs.en.html) · [전체 과정](development.html)

# 참고 연습 — 공개 WBS

**목표:** 문서 작성과 배포 완료를 혼동하지 않고 증거를 기록합니다.
**준비물:** [공개 Project 6](https://github.com/users/Eivissa/projects/6),
[이슈](https://github.com/Eivissa/AKS-Project-01-docs/issues).
현재 상태의 기준은 이들이며 비공개 개발 로그를 복사하지 않습니다.

## 현재 판 완료 조건

**DOC-15 — [짧은 한·영 lab-v1](https://github.com/Eivissa/AKS-Project-01-docs/issues/16)**:
언어 쌍 실습 재작성, main 보존, `/lab-v1` 발행, 브랜치별 발행·링크·Copy·
대화형 그림 검증입니다. **최신 상태와 실제 게시 증거는 연결된 이슈에서 확인합니다.**

추가 **DOC-17 — [Terraform 실습](https://github.com/Eivissa/AKS-Project-01-docs/issues/18)**:
한영 Lab 06-T·메뉴/과정 연결, 공개 경계·mock 결과 확인, lab-v1 실제 게시와
main 보존을 검증합니다. 실제 Azure 배포는 범위 밖입니다.

1. 독자 결과·범위·완료 조건을 이슈에 정의합니다.
2. 언어 쌍과 공개 경계를 확인합니다.
3. 실제 검사에 시각·결과·남은 한계를 기록합니다.

```text
Time: <ISO-8601 with timezone>
Change: <public-safe summary>
Checks executed: <command/build/live URL and actual result>
Not verified / blocked: <remaining evidence>
Next: <owner and action>
```

4. 담당자가 성공한 빌드·실제 HTTPS의 두 판·언어·탐색·코드·그림 조작을 확인한 후
   Done·종료합니다. 문서 Done은 게임·AKS·보안 완료 인증이 아닙니다.

## 기존 공개 문서 작업

| WBS | 작업 |
| --- | --- |
| DOC-01 | [WBS 절차](https://github.com/Eivissa/AKS-Project-01-docs/issues/1) |
| DOC-02 | [개요·아키텍처](https://github.com/Eivissa/AKS-Project-01-docs/issues/2) |
| DOC-03 | [서버·WebSocket·Godot](https://github.com/Eivissa/AKS-Project-01-docs/issues/3) |
| DOC-04 | [Windows 준비](https://github.com/Eivissa/AKS-Project-01-docs/issues/4) |
| DOC-05 | [Azure·AKS·Agones](https://github.com/Eivissa/AKS-Project-01-docs/issues/5) |
| DOC-06 | [VPN·DNS·NRPT](https://github.com/Eivissa/AKS-Project-01-docs/issues/6) |
| DOC-07 | [운영·비용](https://github.com/Eivissa/AKS-Project-01-docs/issues/7) |
| DOC-08 | [발행](https://github.com/Eivissa/AKS-Project-01-docs/issues/8) |
| DOC-09 | [AI·구성요소 가이드](https://github.com/Eivissa/AKS-Project-01-docs/issues/10) |
| DOC-10 | [개발 기록 판](https://github.com/Eivissa/AKS-Project-01-docs/issues/11) |
| DOC-11 | [확대 그림](https://github.com/Eivissa/AKS-Project-01-docs/issues/12) |
| DOC-12 | [Azure 아이콘·접근](https://github.com/Eivissa/AKS-Project-01-docs/issues/13) |
| DOC-13 | [프로토콜·동기화](https://github.com/Eivissa/AKS-Project-01-docs/issues/14) |
| DOC-14 | [CI/CD 관문](https://github.com/Eivissa/AKS-Project-01-docs/issues/15) |
| DOC-16 | [main Terraform 안내](https://github.com/Eivissa/AKS-Project-01-docs/issues/17) |
| DOC-17 | [lab-v1 Terraform 실습](https://github.com/Eivissa/AKS-Project-01-docs/issues/18) |

## 결과 / 정리

Todo → In Progress → Done은 증거가 있을 때만 전환합니다.
막히면 현재 상태를 유지하고 조건·label을 기록하며 완료일을 만들지 않습니다.
파일 동기화는 이슈·댓글·Project 메타데이터를 보존합니다.
읽기 연습에 리소스 정리·이슈 변경은 필요 없습니다.
[발행 완료 확인](publishing.html).

---
layout: default
title: "Lab 08 연습 — 두 문서 판 발행"
lang: ko
---

[English](publishing.en.html) · [Lab 08](cicd.html)

# Lab 08 연습 — 두 문서 판 발행

**목표:** `main`·`lab-v1`이 서로 섞이지 않고 Pages 사이트 하나에서 제공되는지 확인합니다.
**준비물:** 읽기는 공개 문서, 저작 검사는 권한 있는 소스.
생성된 공개 파일을 원본처럼 직접 수정하지 않습니다.

## 발행 계약

```text
Authorized source: reviewed public-docs only
  main   -> public main   -> site root
  lab-v1 -> public lab-v1 -> /lab-v1
Public push to either supported branch
  -> build both editions -> one Pages artifact -> one website
```

GitHub는 저장소당 Pages 사이트 하나를 제공합니다. 브랜치가 두 번째 독립 사이트가
아닙니다. 발행 지원 브랜치는 `main`, `lab-v1`뿐입니다.
발행 결과는 두 빌드와 실제 주소로 확인합니다. 아래 로컬 검사만으로 게시 성공을 뜻하지 않습니다.

## 순서

1. 권한 있는 **소스 루트 PowerShell**에서 브랜치·발행 경계를 검사합니다.

```powershell
git branch --show-current
node --test tests\publish-docs.test.mjs
node scripts\publish-docs.mjs --check
```

`lab-v1`과 검사 통과를 확인합니다. push·배포는 하지 않습니다.
2. 영문·한국어 쌍, 상호 `.html` 링크, `diagrams: true`, Mermaid를 함께 검토합니다.
   소스 트리·비밀·실제 리소스 식별자·비공개 운영 로그를 공개하지 않습니다.
3. 실습 설정 `baseurl: /AKS-Project-01-docs/lab-v1`,
   `lab_version: lab-v1`을 확인하고 main 내용·설정은 분리합니다.
4. 발행 담당자가 두 판을 빌드·배포한 후 다음 실제 주소를 확인합니다.
   열어 보기 전에 성공으로 기록하지 않습니다.

```text
https://eivissa.github.io/AKS-Project-01-docs/
https://eivissa.github.io/AKS-Project-01-docs/lab-v1/
https://eivissa.github.io/AKS-Project-01-docs/lab-v1/index.en.html
```

버전·언어 전환, 실습 내부 탐색, 코드 Copy, 그림 확대·맞춤·드래그,
키보드·터치·좁은 화면을 확인합니다. 어느 브랜치 push든 다른 판을 유지해야 합니다.
문서 발행은 게임 HTTPS/WSS 제공이 아닙니다.

## 결과 / 정리

[DOC-15](wbs.html)에 빌드·실제 URL·시각·확인 결과를 기록합니다.
담당자 검증 전 Done으로 주장하지 않습니다. 정리할 클라우드 리소스는 없습니다.
생성 목적지만 고치지 말고 저작 브랜치에서 수정·되돌립니다.
이슈·Project 메타데이터는 파일 동기화 대상이 아닙니다.

공식 [Pages 제한](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages),
확인일 **2026-12-15**.

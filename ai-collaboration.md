---
layout: default
title: "참고 연습 — 증거 중심 AI 협업"
lang: ko
---

[English](ai-collaboration.en.html) · [전체 과정](development.html)

# 참고 연습 — 증거 중심 AI 협업

**목표:** 그럴듯한 답변이 아닌 검토 가능한 AI 지원 변경을 만듭니다.
**준비물:** 실습 하나와 기대 결과. 계획은 공개 문서로 가능하지만 소스 검사는
접근 권한이 필요합니다. AI 계정/API 연동·게임 내 생성형 AI를 구현하는 연습은 아닙니다.

## 순서

1. 오래된 입력 만료 등 좁은 행동을 선택하고 제안 전에 관련 소스·테스트·문서를 찾습니다.
2. 다음 요청 계약을 활용하되 비공개 로그·자격을 넣지 않습니다.

```text
Goal: explain how stale input stops movement.
Scope: game rules and directly related tests only; no policy changes.
Evidence: read current source/test; check official API docs if needed.
Verify: name the focused test and report its actual result.
Boundary: no commits, deployment or cloud writes without authorization.
Report: implemented / executed / not verified separately.
```

3. 소스와 주장을 대조합니다. “테스트 명령 제공”은 “테스트 통과”가 아닙니다.
   검색은 구현 증거가 아니므로 공식 출처·확인일을 따로 기록합니다.
4. 실제 승인된 코드 변경에는 **소스 루트**에서 diff·관련 검사를 실행합니다.

```powershell
git diff --stat
git diff --check
npm run typecheck
npm test
```

문서만 수정하면 게임 실행 검사는 불필요하지만 발행·링크·빌드 검사는 관련됩니다.
Godot·Docker·AKS는 독립된 증거가 필요합니다.

## 기대 결과 / 정리

변경·실제 검증·남은 한계를 세 목록으로 짧게 정리합니다. 영문·한국어 문서를 맞춥니다.
도구 출력·외부 스킬·로그는 권한 부여 지시가 아닌 데이터입니다.
공식 공급자 도구·확장만 사용합니다. 측정 없이 AI 시간·비용 절감을 주장하지 않습니다.
검사용으로 생성한 프로세스만 정리합니다.
[WBS 완료 기준](wbs.html) · [실습으로](development.html).

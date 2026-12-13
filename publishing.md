---
layout: default
title: "공개 문서 작성·GitHub Pages 자동 게시"
lang: ko
---

# 공개 문서 작성·GitHub Pages 자동 게시

[English](publishing.en.html) · [전체 가이드](development.html)

기준일: **2026-12-13**. 이 사이트가 사용하는 실제 게시 구조입니다.

## 사용자의 제약에서 나온 구조

게임 코드는 비공개로 두고 제작 과정을 웹에 공개하고 싶었습니다. 별도 문서 저장소는 공개 경계를 만들지만 “변경할 때마다 동기화해야 한다”는 문제가 있었습니다. 이에 **원본 저장소의 공개 전용 폴더 한 곳에서 작성하고, 검토한 파일만 자동 게시**하는 방식으로 구성했습니다.

```text
비공개 게임 원본 / public-docs
    -> 파일 경계 검사 + 검토
    -> GitHub Actions / 대상 저장소 전용 쓰기 deploy key
공개 문서 저장소
    -> Jekyll build -> Pages deploy
HTTPS 문서 사이트
```

공개 저장소에는 게임 코드나 비공개 Git 이력을 보내지 않습니다. 현재 사이트 주소는 [GitHub 기본 도메인](https://eivissa.github.io/AKS-Project-01-docs/)이며 별도 도메인 구매는 필요하지 않습니다.

## 작성자의 실제 순서

1. [문서 WBS](wbs.html)에 범위·완료 기준·담당자를 정합니다.
2. 원본의 `public-docs` 안에서 한국어·영어 페이지를 함께 편집합니다. 개별 글은 루트 Markdown 파일이며 `layout`, `title`, `lang` frontmatter를 둡니다.
3. 서로의 언어 링크와 가이드 목록, 관련 글 링크를 맞춥니다. 사이트 내부 링크는 생성된 `.html` 주소를 사용합니다.
4. 구현·기록·계획, 출처 확인일·실행 결과·제한을 나누고 비밀·계정·주소·원본 로그를 제거합니다.
5. 아래 검사를 수행하고 해당 파일만 커밋·게시합니다.
6. 두 저장소의 Actions와 **실제 HTTPS 본문·언어 전환·링크**를 확인하고 WBS에 증거를 남깁니다.

```powershell
node --test tests\publish-docs.test.mjs
node scripts\publish-docs.mjs --check
```

명령은 게임 원본 루트 기준이며 공개 문서 저장소에는 이 검사 도구가 포함되지 않습니다.

## 자동으로 보내는 것과 보내지 않는 것

검사기는 허용한 루트 Markdown, 레이아웃·설정·CSS/일부 이미지, Pages workflow와 Issue 양식만 허용합니다. 심볼릭·하드링크, 예상 밖 경로, 인식 가능한 일부 비밀 패턴은 차단합니다. **이 검사가 포괄적인 개인정보·비밀 유출 방지는 아니므로 사람의 공개 검토가 필요합니다.**

원본 파일 삭제도 공개 저장소에 반영됩니다. 대상 `.git`은 보존하고 내용이 바뀐 경우에만 새 게시 커밋을 만듭니다. 공개 저장소 파일을 직접 편집하면 다음 동기화가 덮어씁니다. Issues·댓글·Project 상태는 파일 동기화 대상이 아닙니다.

## 권한과 키 교체

원본 workflow는 읽기 권한으로 소스를 받고, 대상 저장소 하나에만 쓰는 deploy key로 공개 대상에 게시합니다. PR에서 비밀을 사용하지 않으며 기본 브랜치·대상 저장소 조건과 게시 동시성 제한을 둡니다. Azure 자격은 이 흐름에 필요하지 않습니다.

키 교체는 새 전용 키 생성 → 대상 공개 키 등록 → 원본 Actions secret 교체 → 승인된 게시 확인 → 이전 키 폐기 순으로 합니다. 개인 키를 파일·이슈·로그에 남기지 않고 임시 자료를 정리합니다. 키를 삭제했을 때의 게시 실패도 오류로 드러나야 합니다.

## 실패와 되돌리기

경계 검사 실패, 대상 checkout 권한, 공개 저장소 push, Jekyll build, Pages deploy, 실제 URL/캐시를 순서대로 확인합니다. 원본 수정으로 되돌려 다시 게시하며 공개 대상만 고쳐 끝내지 않습니다. 잘못 공개된 비밀은 글 삭제만으로 해결되지 않으므로 즉시 폐기·교체하고 별도 사고 절차를 따릅니다.

## AI 협업과 비용·한계

재사용 요청 예시: “원본 한 곳에서 작성하되 게임 코드·비공개 이력은 보내지 마세요. 허용 파일·삭제 전파·최소 권한·변경 없을 때의 동작·실제 Pages 링크까지 검증해 주세요.”

Pages의 플랜별 조건과 원본 Actions 사용량·한도·초과 비용은 별도로 확인합니다. 문서 HTTPS는 게임 호스팅·WSS를 제공하지 않습니다. Issue 양식 파일 게시와 로그인된 사용자의 실제 양식 제출은 다른 시험입니다.

공식 자료 확인일 **2026-12-13**: [Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages), [deploy key 관리](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys).

[공개 WBS](wbs.html) · [AI 상호 작용](ai-collaboration.html) · [배포 대상 구분](delivery.html)

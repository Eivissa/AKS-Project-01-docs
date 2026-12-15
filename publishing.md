---
layout: default
title: "공개 문서 작성·GitHub Pages 자동 게시"
lang: ko
---

# 공개 문서 작성·GitHub Pages 자동 게시

[English](publishing.en.html) · [전체 가이드](development.html)

게임 코드는 비공개로 두되 만드는 과정은 웹에 남기고 싶었다. GitHub Pages를 쓰기 위해 문서 저장소를 따로 만들었지만, 글을 고칠 때마다 두 곳을 맞추는 일은 피하고 싶었다.

그래서 작성하는 곳은 하나로 정했다. 게임 원본의 `public-docs`에 글을 쓰고, 공개할 파일만 Actions가 문서 저장소로 보낸다. 그 뒤 Jekyll로 사이트를 빌드해 Pages에 올리는 구조다.

```text
비공개 게임 원본 / public-docs
    -> 파일 경계 검사 + 검토
    -> GitHub Actions / 대상 저장소 전용 쓰기 deploy key
공개 문서 저장소
    -> Mermaid SVG 생성 -> Jekyll build -> Pages deploy
HTTPS 문서 사이트
```

게임 코드나 비공개 Git 이력은 이 경로로 보내지 않는다. 주소는 [GitHub 기본 도메인](https://eivissa.github.io/AKS-Project-01-docs/)을 사용하므로 별도 도메인을 살 필요도 없었다.

## main과 lab-v1

기존 글은 [main](https://eivissa.github.io/AKS-Project-01-docs/)에 유지하고,
간결한 [lab-v1 실습판](https://eivissa.github.io/AKS-Project-01-docs/lab-v1/)을 별도로 제공합니다.
버전별 원본 브랜치의 `public-docs`를 수정하면 공개 파일만 동명 공개 브랜치로 동기화합니다.
Pages는 매번 두 브랜치를 함께 빌드해 `lab-v1`을 `/lab-v1/`에 담은 하나의 사이트로 배포합니다.
두 공개 브랜치가 모두 있어야 하며 Pages 환경에서 양쪽 배포를 허용해야 합니다.

코드 블록에는 복사 버튼을 제공합니다. 그림은 확대·축소, 손바닥 커서로 끌기,
터치 스와이프와 키보드 스크롤을 지원합니다. 클립보드 복사 실패는 안내로 표시합니다.

## 글 한 편을 고칠 때

1. [문서 WBS](wbs.html)에 범위와 완료 기준, 담당자를 적는다.
2. `public-docs`에서 한국어와 영어 글을 함께 고친다. 글은 루트 Markdown 파일에 두고 `layout`, `title`, `lang` frontmatter를 넣는다.
3. 언어 전환, 목차와 관련 글 링크를 맞춘다. 내부 링크에는 생성될 `.html` 주소를 쓴다.
4. 구현과 계획, 출처 확인일과 실행 결과를 확인하고 비밀·계정·주소·원본 로그를 뺀다.
5. 아래 검사를 실행한 뒤 해당 파일만 커밋해 게시한다.
6. 두 저장소의 Actions와 실제 본문·언어 전환·링크를 보고 WBS에 결과를 남긴다.

```powershell
node --test tests\publish-docs.test.mjs
node scripts\publish-docs.mjs --check
```

명령은 게임 원본 루트에서 실행한다. 공개 문서 저장소에는 이 검사 도구가 없다.

## 자동으로 보내는 것과 보내지 않는 것

검사기는 허용한 Markdown, 레이아웃·설정·CSS와 일부 이미지, Pages workflow와 Issue 양식을 받는다. 다이어그램 빌드 스크립트·뷰어와 의존성 manifest/lock도 지정한 경로만 받는다. 임의 JavaScript·SVG 업로드는 허용하지 않는다. 심볼릭·하드링크, 예상 밖 경로와 일부 알려진 비밀 패턴은 차단한다. 모든 민감 정보를 찾아내는 도구는 아니므로 본문과 메타데이터는 사람이 함께 살펴야 한다.

Azure 상세 그림용 공식 아이콘 10개만 예외로 둔다. `assets/azure-icons`의 지정한 파일명과 검토한 Microsoft 원본의 SHA-256을 함께 검사한다(줄바꿈만 정규화). 다른 SVG나 이름만 같은 변조 파일은 게시하지 않는다. 아이콘 교체·추가는 공식 출처와 이용 조건을 다시 확인한 뒤 원본·허용 목록·해시·시험을 함께 고치는 작업이다.

## 아키텍처 그림은 코드로 수정한다

[아키텍처 그림](architecture-diagrams.html)의 한영 Markdown에는 `diagrams: true`와 Mermaid 블록이 있다. 노드와 연결을 수정해 커밋하면 공개 저장소의 표준 Linux 러너가 lockfile대로 공식 Mermaid CLI를 설치하고 SVG를 생성한다. 렌더링 오류가 있으면 배포 전에 실패한다.

Azure 제품 노드는 Mermaid의 `img: "assets/azure-icons/aks.svg"`, `h: 48`, `constraint: "on"` 형식을 쓴다. 빌드할 때만 로컬 공식 SVG를 data URI로 넣으므로 완성된 그림은 외부 아이콘 서버나 상대 이미지 경로에 의존하지 않는다. 아이콘 비율은 유지하고 제품명은 옆에 적는다. 출처와 허용된 문서용 사용 범위는 [그림 페이지](architecture-diagrams.html#icon-sources)에 기록했다.

두 Azure 상세도는 중첩 경계가 겹쳐 보였던 기본 배치 대신 블록 안에 `layout: dagre`와 줄 너비를 명시했다. 레이아웃을 바꿀 때는 렌더 성공만 보지 말고, 서브넷/namespace가 부모 경계 안에 들어가는지와 관리형 종단점이 VNet 밖에 남는지를 실제 SVG에서 확인한다.

상세도가 큰 만큼 작은 화면의 너비 맞춤은 10% 아래로도 내려간다. 축소 하한은 10%와 현재 너비 맞춤 배율 중 더 작은 값이며 최대 확대는 400%다. 일반 그림의 기존 범위는 유지하고, 맞춤 상태의 창 크기가 바뀌면 다시 계산한다.

빌드는 원본을 고치지 않고 `_rendered`에 페이지와 그림을 만든다. 이 폴더와 `node_modules`는 게시 원본이 아니며 동기화하지 않는다. Jekyll은 생성된 폴더만 읽고 웹에는 그림과 작은 확대 도구를 올린다. 별도 유료 다이어그램 서비스나 외부 렌더링 API는 쓰지 않는다. 공개 러너 실행과 별개로 기존 비공개 원본의 동기화 사용량, artifact·캐시의 비용 조건은 남는다.

Ubuntu의 AppArmor와 충돌하는 다운로드 Chrome 대신 Ubuntu 24.04 러너에 설치된 Chrome을 지정하고 버전을 로그에 남긴다. 샌드박스를 끄거나 호스트 보안 정책을 완화하지 않는다. 러너의 Chrome이 없거나 실행되지 않으면 빌드도 실패한다.

그림 주소에는 생성된 SVG의 내용 해시를, CSS·뷰어 주소에는 빌드 시각을 붙인다. 같은 파일명을 유지하면서도 수정 뒤 브라우저가 예전 그림이나 스타일을 계속 쓰는 일을 피하기 위해서다.

원본에서 지운 파일은 공개 저장소에서도 지워진다. 대상의 `.git`은 보존하고 내용이 달라졌을 때만 게시 커밋을 만든다. 공개 파일을 직접 고치면 다음 동기화가 덮어쓰지만, Issues·댓글·Project 상태는 파일 동기화 대상이 아니라 유지된다.

## 권한과 키 교체

원본은 읽기 권한으로 받아오고 공개 대상에는 저장소 하나에만 쓰는 deploy key를 사용한다. PR에서 비밀을 쓰지 않으며 `main`/`lab-v1` 브랜치와 저장소 조건을 확인하고 게시 실행도 직렬화한다. 이 흐름에는 Azure 자격이 필요 없다.

키를 바꿀 때는 새 전용 키를 만들고 대상에 공개 키를 등록한 뒤 원본 Actions secret을 교체한다. 게시가 되는 것을 확인하고 이전 키를 폐기한다. 개인 키를 이슈나 로그에 남기지 않고 임시 자료도 정리해야 한다. 키가 없어서 게시하지 못했을 때도 성공한 것처럼 끝나서는 안 된다.

## 실패와 되돌리기

게시가 막히면 경계 검사, 대상 checkout 권한, push, Jekyll 빌드, Pages 배포와 실제 URL·캐시 순으로 본다. 되돌릴 때도 원본을 고쳐 다시 게시한다. 공개 대상만 수정하면 다음에 다시 덮어쓰기 때문이다. 비밀이 노출됐다면 글만 지우는 것으로 끝내지 않고 즉시 폐기·교체하는 사고 절차가 필요하다.

## 사이트가 올라온 뒤에도

Pages의 플랜별 조건과 원본 Actions의 사용량·한도·초과 비용은 따로 봐야 한다. 이곳의 HTTPS는 문서용이며 게임 서버나 WSS를 제공하지 않는다. Issue 양식 파일을 게시한 것과 로그인한 사용자가 실제로 제출해 본 것도 별도 확인이다.

공식 자료 확인일 **2026-12-15**: [Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages), [deploy key 관리](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys), [Mermaid CLI](https://github.com/mermaid-js/mermaid-cli).

[공개 WBS](wbs.html) · [AI 상호 작용](ai-collaboration.html) · [배포 대상 구분](delivery.html)

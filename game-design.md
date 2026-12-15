---
layout: default
title: "Lab 01 연습 — 게임 규칙"
lang: ko
---

[English](game-design.en.html) · [Lab 01](game-server.html)

# Lab 01 연습 — 게임 규칙

**목표:** 게임을 바꾸지 않고 규칙을 관찰 가능한 검사로 만듭니다.
**준비물:** 권한 있는 소스와 Lab 00 빌드. 수동 플레이에는
[브라우저 클라이언트](browser-client.html) 2개가 필요합니다.

## 순서

1. `apps\game-server\src\game.ts`의 `Game.start`, `tick`, `leave`,
   `snapshot`을 추적하고 검사 전에 결과를 예상합니다.

| 행동 | 기대 결과 |
| --- | --- |
| 혼자 시작 | 오류, 경기 미시작 |
| 2–8명으로 시작 | 점수 초기화, 코인 12개, 60초 타이머 |
| 대각선 이동 | 대각선 속도 이득 없음 |
| 입력 전송 중단 | 오래된 입력 만료 후 이동 중단 |
| 코인 도착 | 서버 점수 증가·코인 교체 |
| 60초 도달 | 결과 고정, 최고점 동점자 모두 승자 |
| 전원 이탈 | 방 초기화 |

2. **소스 루트 PowerShell**에서 경계를 검사합니다.

```powershell
npm run build --workspace @aks-game/game-server
node --test --test-name-pattern="match lasts exactly|server bounds movement" tests\smoke.test.mjs
```

3. 같은 셸에서 아래 코드를 복사해 서버의 `Game`을 직접 실행합니다.
   가상 시각만 진행하므로 60초를 기다리거나 서버 정책을 바꾸지 않습니다.

```powershell
@'
import assert from "node:assert/strict";
import { Game } from "./apps/game-server/dist/game.js";

const game = new Game();
game.join("lab-a");
assert.match(game.start(0), /At least two/);
game.join("lab-b");
assert.equal(game.start(0), undefined);
assert.equal(game.input("lab-a", 1, 0, 0), undefined);
const moved = game.snapshot(100);
assert.equal(moved.players[0].x, 78);
assert.equal(game.input("lab-a", 2, 0, 100), "Movement axes must be finite numbers between -1 and 1.");
assert.equal(game.snapshot(59999).phase, "playing");
const result = game.snapshot(60000);
assert.equal(result.phase, "results");
assert.equal(result.remainingMs, 0);
console.log({ xAfter100ms: moved.players[0].x, phaseAt60000ms: result.phase });
'@ | node --input-type=module
```

기대 출력: `xAfter100ms: 78`, `phaseAt60000ms: 'results'`.
잘못된 입력을 거절하고 서버 시각 60,000ms에서만 결과로 바뀝니다.
실제 소켓·Godot·클러스터 검증은 아닙니다.

4. 한 경기를 진행하고 양쪽 결과 화면을 비교한 뒤 **Play again**을 누릅니다.
   점수·시간 초기화를 확인합니다. 연습 단축을 위해 경기 시간·정원·이탈 정책을
   바꾸지 않습니다.

## 결과 / 정리

행동·예상·실제 결과 표를 남깁니다. UI 시간 차이는 규칙 변경 전에 서버 상태를
확인하세요. 패킷 도착 시각은 서버 시계가 아닙니다.
탭과 자신이 실행한 서버를 종료합니다. 결과 영속화·재접속 복구를 보장하지 않습니다.
[다음: Lab 02](browser-client.html) · [영속화 설계](persistence.html).

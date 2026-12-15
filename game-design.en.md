---
layout: default
title: "Lab 01 exercise — game rules"
lang: en
---

[한국어](game-design.html) · [Lab 01](game-server.en.html)

# Lab 01 exercise — game rules

**Goal:** turn rules into observable checks without changing the game.
**Prerequisites:** authorized source, Lab 00 build; for manual play, two
[browser clients](browser-client.en.html).

## Steps

1. Trace `Game.start`, `tick`, `leave`, `snapshot` in
   `apps\game-server\src\game.ts`. Predict each result before testing:

| Action | Expected result |
| --- | --- |
| Start with one connected player | Error; no match |
| Start with 2–8 players | Fresh scores, 12 coins, 60-second timer |
| Move diagonally | No diagonal speed bonus |
| Stop sending input | Movement stops after stale-input expiry |
| Reach a coin | Server increments score and replaces the coin |
| Reach 60 seconds | Frozen results, all tied highest scorers win |
| Everyone leaves | Room resets |

2. In the **source-root PowerShell**, check the boundary cases:

```powershell
npm run build --workspace @aks-game/game-server
node --test --test-name-pattern="match lasts exactly|server bounds movement" tests\smoke.test.mjs
```

3. Copy this into the same shell to run the server's `Game` directly.
   Advance a virtual clock without waiting a minute or changing server policy.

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

Expect `xAfter100ms: 78` and `phaseAt60000ms: 'results'`.
Invalid input is rejected; results begin at server time 60,000ms, not earlier.
This does not validate real sockets, Godot or a cluster.

4. Play once, compare both result screens, then choose **Play again**. Confirm
fresh scores/time. Do not edit match duration, capacity or disconnection policy
just to shorten the exercise.

## Result / cleanup

Write a small observation table: action, expected, actual. If UI timing differs,
inspect server snapshots before changing rules; packet arrival is not the server
clock. Close your tabs and stop your own servers. No durable results or reconnect
recovery are promised.
[Next: Lab 02](browser-client.en.html) · [Persistence design](persistence.en.html).

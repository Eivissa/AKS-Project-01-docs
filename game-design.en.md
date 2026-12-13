---
layout: default
title: "Game design, rules, UI and assets"
lang: en
---

# Game design, rules, UI and assets

[한국어](game-design.html) · [Handbook](development.en.html)

Baseline: **2026-12-13**. The implemented coin game is separate from future content production.

## Start with one playable loop

The loop is **wait → start → move and collect → results after 60 seconds → replay**. A room supports 2–8 players; ties can produce multiple winners. First establish a consistent loop on two screens, before prioritizing login screens or polished assets.

Write observable rules instead of “fun multiplayer”: who may start, capacity, mid-match admission and disconnected-player scoring. These become a shared contract for server, UI and tests.

## Rules meet presentation

| State/rule | Player needs | Observable result |
| --- | --- | --- |
| Waiting | Connection, own identity, capacity | Matching membership on both screens |
| Start | At least two; no mid-match joins | UI state agrees with server rejection |
| Movement/coins | WASD/arrows; server authority | No diagonal speed boost or out-of-bounds movement |
| Results | Clock, scores, winners/tie | Identical final results |
| Disconnect/replay | Disconnect notice; fresh game | Departed scores retained; replay scores reset |

These values describe current code; documentation authoring does not rebalance the game.

## Prototype presentation is not finished content

Simple shapes and UI demonstrate networking and adjudication. This is not a claim of completed characters, animation, sound effects, music, story or monetization.

For each new asset, track original source, creator, license, modification/redistribution terms, attribution and target platforms. AI-generated material still needs rights and distribution review. No images, music or third-party assets were introduced by this documentation task.

## UI, accessibility and localization

Check names, borders and text alongside color when identifying a player or winner. Review window sizes, fonts, contrast, keyboard focus and movement while typing. Both clients must explain connection, error, waiting and result states.

Bilingual website documentation does not establish localized game UI. Game translation, remappable controls, assistive-technology support and target-specific accessibility evaluation remain separate work.

## Collaborating with AI

Suggested prompt: “Map user actions and authoritative decisions for each state of the 60-second coin game. Distinguish existing behavior from planned presentation. Preserve rules and produce a two-player acceptance scenario.”

AI can expose ambiguous rules and missing states. Fun, feel and readability still need human play feedback.

## Acceptance

Check matching waiting/play/results/replay states, focus-loss stopping, recovery from errors, and score/tie presentation. Headless checks establish state behavior—not layout, music or play feel. Before distribution, verify asset rights, target performance, exported binaries and installation/update paths.

Official references checked **2026-12-13**: [Godot asset import](https://docs.godotengine.org/en/4.7/tutorials/assets_pipeline/import_process.html), [project export](https://docs.godotengine.org/en/4.7/tutorials/export/exporting_projects.html).

[Server rules](game-server.en.html) · [Godot input/UI](godot-client.en.html) · [Client delivery](delivery.en.html)

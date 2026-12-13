---
layout: default
title: "Game design, rules, UI and assets"
lang: en
---

# Game design, rules, UI and assets

[한국어](game-design.html) · [Handbook](development.en.html)

The game is deliberately simple: join a room, collect coins and compare scores after 60 seconds. It supports 2–8 players, with shared winners in a tie.

## Start with one playable loop

Waiting, starting, collecting, results and replay form the backbone. That loop needs to agree on two screens before login screens or polished assets become useful.

Even a small game needs answers about who can start, capacity, mid-match joins and departed players' scores. Writing those down keeps server, UI and tests from describing different games.

## Rules meet presentation

| State/rule | Player needs | Observable result |
| --- | --- | --- |
| Waiting | Connection, own identity, capacity | Matching membership on both screens |
| Start | At least two; no mid-match joins | UI state agrees with server rejection |
| Movement/coins | WASD/arrows; server authority | No diagonal speed boost or out-of-bounds movement |
| Results | Clock, scores, winners/tie | Identical final results |
| Disconnect/replay | Disconnect notice; fresh game | Departed scores retained; replay scores reset |

These rules and values describe the current code.

## Prototype presentation is not finished content

The current presentation uses simple shapes and UI to expose networking and scoring. Characters, animation, sound effects, music, story and monetization are not a finished content set.

Adding assets means tracking source, creator, license, modification/redistribution terms, attribution and target platforms. AI-generated images or music need rights review too. No new assets were added while editing these articles.

## UI, accessibility and localization

Check names, borders and text alongside color when identifying a player or winner. Review window sizes, fonts, contrast, keyboard focus and movement while typing. Both clients must explain connection, error, waiting and result states.

Bilingual website documentation does not establish localized game UI. Game translation, remappable controls, assistive-technology support and target-specific accessibility evaluation remain separate work.

## Correct rules are not the same as good play

AI can help find ambiguous rules or missing screen states, but readability and feel need play feedback. Headless checks can establish scores and state without saying whether layout or music works.

Start with matching waiting/play/results/replay states, stopping on focus loss, recovery from errors and score/tie presentation. Distribution adds asset rights, target performance, exported binaries and installation/update paths.

Official references checked **2026-12-13**: [Godot asset import](https://docs.godotengine.org/en/4.7/tutorials/assets_pipeline/import_process.html), [project export](https://docs.godotengine.org/en/4.7/tutorials/export/exporting_projects.html).

[Server rules](game-server.en.html) · [Godot input/UI](godot-client.en.html) · [Client delivery](delivery.en.html)

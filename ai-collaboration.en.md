---
layout: default
title: "Building a game and configuring Azure with AI"
lang: en
---

# Building a game and configuring Azure with AI

[한국어](ai-collaboration.html) · [Component handbook](development.en.html)

Baseline: **2026-12-13**. AI here means a **conversational development assistant**, not an implemented generative NPC or in-game AI service.

## The user directs; AI helps connect the pieces

Even a small multiplayer game connects rules, clients, networking, servers, identity, delivery and operations. This project used conversations with an AI assistant in VS Code to work through those connections. The user set goals and boundaries; AI helped investigate the repository and official documentation, implement changes, prepare commands, test and document.

This was not a single “build and deploy my game” prompt. It was a repeated cycle of **question → alternatives → constraints → approved change → evidence → next question**. Deciding how success would be demonstrated mattered as much as generating a proposed solution.

## Interactions that changed the design

These are **sanitized summaries** of project requests and work records, not a published transcript or raw operational logs.

| User contribution | AI assistance | Effect |
| --- | --- | --- |
| Chose Godot clients and an Azure/AKS operating direction | Investigated compatibility with the existing Node.js server | Used WebSocket + JSON instead of assuming Godot high-level RPC compatibility |
| Asked what NRPT was and why it was needed | Separated VPN routing from DNS and checked documentation/settings | Investigated public DNS answers rather than treating every failure as authentication |
| Personally imported the VPN profile and signed in through the GUI | Helped prepare settings and verify subsequent DNS/TLS behavior | Did not misrepresent user GUI work or VPN Client NRPT registration as direct AI execution |
| Requested GitHub-integrated documentation hosting | Checked Pages requirements and public/private boundaries | Kept game code private while publishing a separate documentation repository |
| Pointed out the inconvenience of synchronizing two repositories | Implemented and checked a curated-folder mirroring pipeline | Replaced duplicate editing with one authoring source |
| Requested public documentation WBS tracking | Connected Issues, Projects, progress records and acceptance criteria | Tracked actual publication rather than just drafted text |

Follow-up questions were **requirements**, not merely confirmations. Without the synchronization concern, a second repository could have left the user with a manual copying workflow.

## Applying AI to game development

1. **Start small:** one 2–8-player room and a 60-second coin game. Do not describe accounts, persistence or large-scale matching as completed features.
2. **Establish authority:** clients submit directions; the server decides positions, scores and winners. Ask AI to preserve that boundary.
3. **Connect implementation and presentation:** align messages so Godot and the browser test client display the same authoritative state.
4. **Test rejection as well as success:** malformed input, disallowed Origins, invalid tokens and excessive traffic matter alongside normal movement.
5. **Keep future work explicit:** accounts, tickets, automated allocation, stored results and distributable clients each need implementation and separate verification.

See [server](game-server.en.html), [Godot](godot-client.en.html), [browser](browser-client.en.html) and [testing](local-development.en.html).

## Applying AI to Azure configuration

AI helped connect infrastructure decomposition, declarative configuration, change previews, image builds, networking, DNS and permissions. The user checked subscription, region, costs and scope before approving writes. A conversational “next step” was not blanket authorization for every resource change.

The VPN investigation illustrates the method: **does the name resolve privately → is there a route → does TLS validate → does the identity have permission?** A connected indicator alone was insufficient. AI helped narrow hypotheses and prepare checks; the user performed required GUI interactions. [Network troubleshooting](troubleshooting.en.html) explains the reasoning.

This article reviews repository code and approved execution records; authoring it did not redeploy Azure or rerun the game. Recorded infrastructure, VPN/DNS, image and Agones stages do not establish public Internet connectivity or production readiness.

## Responsibilities the user retained

- Define goals, priorities, engine choice, disclosure boundaries, security and cost constraints.
- Complete sign-in, consent and approvals, and assess real on-screen usability.
- Understand command targets and consequences; stop changes outside the approved scope.
- Read evidence and limitations before deciding to proceed.
- Review rights and publication suitability for assets, code and AI outputs.

AI does not replace the account owner or approver. A user's visual observation must not be relabeled as independent instrumentation.

## Reusable request patterns

These are **suggested prompts**, not historical quotations.

> Build toward a two-player Godot coin game while retaining the Node.js WebSocket server. Inspect relevant code and official references first. Preserve server authority, implement the necessary change and verification, and distinguish checks you could not run.

> Do not change Azure resources yet. Review the current configuration, cost categories, what-if, approval gates and failure evidence. Apply only after subscription, region, permissions and execution scope are confirmed.

> Separate explanations from actual execution results. Verify rejection of invalid credentials and disallowed requests, not only successful responses. Never print secrets.

Useful requests specify **current state, invariants, acceptance criteria and permission scope**, rather than relying on role-playing alone.

## What became easier—and what is not promised

AI helped reduce the repetitive coordination involved in finding concepts, writing commands, interpreting results and updating documentation across game development and cloud operations. Questions about unfamiliar terms could be answered in the context of the next practical check.

No time-saving percentage or cost reduction was measured, so none is claimed. AI can supply outdated support information or incorrect assumptions. Official documentation, current code and real responses, screens or logs remain necessary.

## Evidence and further reading

The narrative was newly authored against code, tests and approval records, not copied from private source material. External references checked **2026-12-13**:

- [Godot 4.7 WebSocket](https://docs.godotengine.org/en/4.7/tutorials/networking/websocket.html)
- [Bicep what-if and its limitations](https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/deploy-what-if)
- [About GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages)
- [Reading order](development.en.html) · [Architecture and status](architecture.en.html) · [Public WBS](wbs.en.html)

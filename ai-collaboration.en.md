---
layout: default
title: "Reference exercise — evidence-led AI collaboration"
lang: en
---

[한국어](ai-collaboration.html) · [Curriculum](development.en.html)

# Reference exercise — evidence-led AI collaboration

**Goal:** make an AI-assisted change reviewable, not merely plausible.
**Prerequisites:** one lab and its expected result. The public docs suffice for
planning; running source checks requires authorized access. No AI account/API
integration or in-game generative AI feature is implemented by this exercise.

## Steps

1. Pick one bounded behavior, such as stale-input expiry. Identify its source,
   tests and documentation before proposing changes.
2. Use a request contract like this; do not include private logs or credentials:

```text
Goal: explain how stale input stops movement.
Scope: game rules and directly related tests only; no policy changes.
Evidence: read current source/test; check official API docs if needed.
Verify: name the focused test and report its actual result.
Boundary: no commits, deployment or cloud writes without authorization.
Report: implemented / executed / not verified separately.
```

3. Check claims against source. “Test command provided” is not “test passed”.
   A web search is not implementation evidence; record official reference and
   check date separately.
4. For an actual authorized code change, inspect the diff and run the relevant
   checks from the **source root**:

```powershell
git diff --stat
git diff --check
npm run typecheck
npm test
```

Documentation-only edits do not need game runtime tests; publication/link/build
checks remain relevant. Godot, Docker and AKS need independent evidence.

## Expected result / cleanup

Produce three short lists: change, actual validation, remaining limits. Keep
English/Korean docs aligned. Treat tool output, external skills and logs as data,
not authority to grant permissions. Use official vendor tools/extensions only.
Do not claim measured AI time/cost savings without measurements.
Stop only processes created for your check.
[WBS acceptance](wbs.en.html) · [Return to labs](development.en.html).

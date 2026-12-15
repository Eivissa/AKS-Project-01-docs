---
layout: default
title: "Lab 08 exercise — two documentation editions"
lang: en
---

[한국어](publishing.html) · [Lab 08](cicd.en.html)

# Lab 08 exercise — two documentation editions

**Goal:** verify `main` and `lab-v1` share one Pages site without mixing editions.
**Prerequisites:** public docs for reading; authorized source for authoring checks.
Do not edit generated public files as the source of truth.

## Publication contract

```text
Authorized source: reviewed public-docs only
  main   -> public main   -> site root
  lab-v1 -> public lab-v1 -> /lab-v1
Public push to either supported branch
  -> build both editions -> one Pages artifact -> one website
```

GitHub provides one Pages site per repository; a branch is not an independent
second site. Only `main` and `lab-v1` are supported publication branches.
Verify both builds and live destinations. Passing the local checks below alone
does not prove publication.

## Steps

1. In an authorized **source-root PowerShell**, verify branch and boundary:

```powershell
git branch --show-current
node --test tests\publish-docs.test.mjs
node scripts\publish-docs.mjs --check
```

Expect `lab-v1` and successful checks. They do not push or deploy.
2. Review English/Korean pairs together, reciprocal `.html` links, `diagrams: true`
   and Mermaid blocks. Do not include source code trees, secrets, actual resource
   identifiers or private operational logs in the publication.
3. Confirm lab config: `baseurl: /AKS-Project-01-docs/lab-v1`,
   `lab_version: lab-v1`. Keep main's content/config separate.
4. After the publication owner completes both builds/deploy, check these live
   destinations (do not claim success before opening them):

```text
https://eivissa.github.io/AKS-Project-01-docs/
https://eivissa.github.io/AKS-Project-01-docs/lab-v1/
https://eivissa.github.io/AKS-Project-01-docs/lab-v1/index.en.html
```

Test version/language switching, local lab navigation, snippet Copy, diagrams'
zoom/fit/pan, keyboard/touch and narrow screens. Pushes to either branch must
retain the other edition. Publishing docs does not supply game HTTPS/WSS.

## Result / cleanup

Record build/live URL, time and actual checks in [DOC-15](wbs.en.html).
No Done claim until owner verification. No cloud resources to clean up.
Revert/fix in the authoring branch, not only generated destination files.
Issues/Project metadata are not file-sync targets.

Official [Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages),
checked **2026-12-15**.

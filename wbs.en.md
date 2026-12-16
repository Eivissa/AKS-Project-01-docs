---
layout: default
title: Public documentation WBS
lang: en
---

[한국어](wbs.html) · [Overview](index.en.html)

# Public documentation WBS

Use the [public documentation Project](https://github.com/users/Eivissa/projects/6)
and [issues](https://github.com/Eivissa/AKS-Project-01-docs/issues) to plan writing,
updates and verification. This is separate from the private game-development WBS;
internal tasks and operational logs are not copied.
This page describes the workflow and tasks; **the Project and issues are
the source of truth for current status**.

## Documentation work breakdown

| WBS | Documentation task |
| --- | --- |
| DOC-01 | [WBS and update workflow](https://github.com/Eivissa/AKS-Project-01-docs/issues/1) |
| DOC-02 | [Detailed overview and architecture](https://github.com/Eivissa/AKS-Project-01-docs/issues/2) |
| DOC-03 | [Server authority, WebSocket and Godot development](https://github.com/Eivissa/AKS-Project-01-docs/issues/3) |
| DOC-04 | [Windows local setup and verification](https://github.com/Eivissa/AKS-Project-01-docs/issues/4) |
| DOC-05 | [Step-by-step Azure, AKS and Agones setup](https://github.com/Eivissa/AKS-Project-01-docs/issues/5) |
| DOC-06 | [VPN, DNS and NRPT troubleshooting](https://github.com/Eivissa/AKS-Project-01-docs/issues/6) |
| DOC-07 | [Deployment, operations and cost management](https://github.com/Eivissa/AKS-Project-01-docs/issues/7) |
| DOC-08 | [Documentation authoring and automated publication](https://github.com/Eivissa/AKS-Project-01-docs/issues/8) |
| DOC-09 | [AI collaboration and detailed component handbook](https://github.com/Eivissa/AKS-Project-01-docs/issues/10) |
| DOC-10 | [Revise the prose as a development journal](https://github.com/Eivissa/AKS-Project-01-docs/issues/11) |
| DOC-11 | [Zoomable architecture diagrams for the website](https://github.com/Eivissa/AKS-Project-01-docs/issues/12) |
| DOC-12 | [Official Azure icons, network and access details](https://github.com/Eivissa/AKS-Project-01-docs/issues/13) |
| DOC-13 | [Game protocols, synchronization algorithms and network diagrams](https://github.com/Eivissa/AKS-Project-01-docs/issues/14) |
| DOC-14 | [Current game/infrastructure CI/CD and approval-gated adoption](https://github.com/Eivissa/AKS-Project-01-docs/issues/15) |
| DOC-15 | [lab-v1 hands-on curriculum and versioned publication](https://github.com/Eivissa/AKS-Project-01-docs/issues/16) |
| DOC-16 | [Publish the Terraform deployment path in the main documentation](https://github.com/Eivissa/AKS-Project-01-docs/issues/17) |

The [handbook](development.en.html) and [AI collaboration story](ai-collaboration.en.html)
connect these topics. Listing a task does not complete it; consult issues for
review/publication evidence and current status.

## Registering a task

1. Use the [documentation form](https://github.com/Eivissa/AKS-Project-01-docs/issues/new?template=documentation.yml)
   to specify the target page, reader outcome, scope, acceptance criteria,
   verification plan and dependencies.
2. A maintainer checks duplicates and assigns the next unused `DOC-NN` ID to the
   issue title and Project `WBS ID` field.
3. Set an assignee, priority, acceptance criteria and `Todo` status. Do not invent
   unconfirmed dates.
4. Issues opened through the form by someone with Project write access are
   automatically added. Maintainers must check and manually add issues opened
   by external contributors or through the CLI if necessary.

## Progress and completion

- **Todo**: scoped work with acceptance criteria that has not started.
- **In Progress**: drafting, reviewing or publishing. Add timestamped comments
  with changes, actual checks and remaining limitations at each stage.
- **blocked label**: record missing evidence, checks or dependencies and the
  unblock conditions. The Project has no separate Blocked status; retain the
  current status and apply the label.
- **Done**: satisfy the criteria below, set the Project item to Done and close
  the issue.

Completion requires aligned English/Korean content and links, official sources,
verification dates and a clear separation of actual results from unverified
claims. Review text, images and metadata for public disclosure; check successful
publication and the **live HTTPS page**, then record its URL and check time in
the issue. Preparation and unexecuted tests are not successful execution.

## Source of truth and public boundary

Edit site files and issue templates in the author's publication source under
`public-docs`. Direct edits to generated public files are overwritten on the next
publication. **Issues, comments and Project status are not file-sync targets and
are preserved**.

Do not publish credentials, actual account information, sensitive operations
material or private development issue bodies/logs. Use reviewed public-safe
examples, placeholders and evidence only. A Done documentation task does not
certify a game service, cluster deployment or security posture.

## Official references

Checked **2026-12-13**:

- [Creating a Project](https://docs.github.com/en/issues/planning-and-tracking-with-projects/creating-projects/creating-a-project)
- [Linking a Project to a repository](https://docs.github.com/en/issues/planning-and-tracking-with-projects/managing-your-project/adding-your-project-to-a-repository)
- [Issue forms and Project auto-add conditions](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms)

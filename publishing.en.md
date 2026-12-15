---
layout: default
title: "Public authoring and automated GitHub Pages publication"
lang: en
---

# Public authoring and automated GitHub Pages publication

[한국어](publishing.html) · [Handbook](development.en.html)

I wanted to publish the development process without publishing the game code. A separate repository made Pages possible, but maintaining every article in two places would have been tedious.

The answer was to keep one authoring location: `public-docs` in the game source. Actions sends only reviewed public files to the documentation repository, where Jekyll builds the Pages site.

```text
Private game source / public-docs
    -> boundary validation + review
    -> Actions / destination-only write deploy key
Public documentation repository
    -> Mermaid SVG generation -> Jekyll build -> Pages deploy
HTTPS documentation website
```

Game source and private Git history stay out of that path. The [GitHub-provided address](https://eivissa.github.io/AKS-Project-01-docs/) also meant there was no need to buy a domain.

## main and lab-v1

The original articles stay on [main](https://eivissa.github.io/AKS-Project-01-docs/).
The concise [lab-v1 edition](https://eivissa.github.io/AKS-Project-01-docs/lab-v1/index.en.html)
adds a step-by-step learning path. Edit each source branch's `public-docs`;
publication synchronizes only those public files to its matching public branch.
Every Pages run builds both branches and publishes one combined site, with
`lab-v1` under `/lab-v1/`. Both branches must exist and permit Pages deployment.

Code blocks have copy buttons. Diagrams support zoom, mouse grab-to-pan,
touch swipes and keyboard scrolling. Clipboard failures are shown explicitly.

## Editing an article

1. Define scope, acceptance and ownership in the [WBS](wbs.en.html).
2. Edit Korean/English pages together in source `public-docs`. Articles are root Markdown files with `layout`, `title`, `lang` frontmatter.
3. Align reciprocal language links, handbook entries and related pages. Site links target generated `.html`.
4. Separate implementation, records, plans, reference dates, results and limits; remove secrets, account/address details and raw logs.
5. Run checks below, then commit/publish only the intended files.
6. Verify both Actions pipelines and **live HTTPS text, language switching and links**; record evidence in WBS.

```powershell
node --test tests\publish-docs.test.mjs
node scripts\publish-docs.mjs --check
```

Commands require the game source root; these tools are not shipped in the public documentation repository.

## Publication boundary

Validation permits approved root Markdown, layout/configuration, CSS/some images, the Pages workflow and issue forms. Diagram build/viewer scripts and dependency manifest/lock are permitted only at exact reviewed paths, not as arbitrary JavaScript or SVG uploads. It rejects symbolic/hard links, unexpected paths and some recognizable credential patterns. **It is not comprehensive DLP; human disclosure review remains required.**

The only SVG-source exception is ten official icons for the Azure details. Each exact `assets/azure-icons` filename must match the reviewed Microsoft original's SHA-256 (normalizing line endings only). Other SVGs and altered files with approved names are rejected. Adding/updating an icon requires reviewing its official source/terms and updating the original, allowlist, hash and tests together.

## Editing architecture drawings as code

The bilingual [architecture drawings](architecture-diagrams.en.html) have `diagrams: true` and Mermaid blocks in Markdown. Commit changes to nodes/connections; the public repository's standard Linux runner installs the official Mermaid CLI from the lockfile and generates SVGs. Rendering errors fail before deployment.

Azure product nodes use Mermaid's `img: "assets/azure-icons/aks.svg"`, `h: 48`, `constraint: "on"` syntax. Only during the build, local official SVGs are embedded as data URIs, making completed drawings independent of icon servers or relative image URLs. Preserve aspect ratio and show the product name beside its icon. Sources and permitted documentation use are recorded on the [diagram page](architecture-diagrams.en.html#icon-sources).

Both Azure details explicitly set `layout: dagre` and wrapping width inside their blocks because the default layout let nested boundaries overlap. Before changing layout, verify actual SVG subnet/namespace containment and that managed endpoints remain outside the VNet; successful rendering alone is insufficient.

Large details can fit narrow screens below 10%. The zoom-out floor is the smaller of 10% and the current fit-width scale; maximum zoom remains 400%. Ordinary diagrams retain their previous range, and fitted drawings recalculate on window resize.

The build leaves sources unchanged and writes pages/images to `_rendered`. That directory and `node_modules` are not authoring inputs and are not synchronized. Jekyll reads only the generated directory; the website receives drawings and a small zoom viewer. No paid diagram service or external rendering API is used. Existing private-source sync usage and artifact/cache billing conditions remain separate from public runner execution.

To avoid Ubuntu AppArmor conflicts with downloaded Chrome, the build explicitly uses Chrome installed on the Ubuntu 24.04 runner and logs its version. It does not disable the sandbox or weaken host policy. Missing or unusable runner Chrome fails the build.

Image URLs carry a hash of the generated SVG; stylesheet/viewer URLs carry the build time. Filenames stay stable while updates request fresh content instead of reusing an old browser cache entry.

Source deletions propagate. Destination `.git` is retained; unchanged content creates no extra publication commit. Direct public file edits are overwritten next sync. Issues, comments and Project state are not file-sync targets.

## Permissions and key rotation

The workflow reads source and uses a write deploy key restricted to one destination. Secrets are not used in PR runs; repository and `main`/`lab-v1` branch guards and serialized publishing constrain execution. Azure credentials are unnecessary.

Rotate through a new scoped key → destination public-key registration → source Actions secret replacement → approved verified publication → old-key revocation. Keep private keys out of files/issues/logs and clean temporary material. Missing-key failures must surface.

## Failure and rollback

Check boundary validation, destination checkout, push, Jekyll, Pages and actual URLs/cache in sequence. Fix/revert in the authoring source and republish, not only in the generated destination. Deleting a leaked secret from text is insufficient: revoke/rotate and follow incident handling.

## After the site is live

Pages eligibility and private-source Actions quotas/overages still need separate checks. Documentation HTTPS does not host the game or provide WSS. Likewise, publishing an issue form is different from testing an actual signed-in submission.

References checked **2026-12-15**: [Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages), [deploy keys](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys), [Mermaid CLI](https://github.com/mermaid-js/mermaid-cli).

[WBS](wbs.en.html) · [AI interactions](ai-collaboration.en.html) · [Delivery targets](delivery.en.html)

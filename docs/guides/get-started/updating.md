---
title: Update Docly
description: Get the newest version, and see what changed.
icon: refresh
order: 8
---

Update when you want a new feature or a fix. The [changelog](/changelog) lists what changed.

:::tabs
@tab npm
```bash
npm install @damurka/docly@latest
npx docly --version
```
@tab ASP.NET Core
```bash
dotnet add package Docly.AspNetCore
dotnet list package
```
@tab R
```r
install.packages("docly", repos = c(
  "https://damurka.r-universe.dev",
  "https://cloud.r-project.org"
))
docly::install_docly(force = TRUE)
docly::docly_version()
```
:::

The last line shows the version you have.

## After you update

1. **Build a static site again.** For an app, start it again.
2. **Look at a few pages**, in light and dark.
3. **Check your links** with `docly build --strict`.

Your files stay as they are.

## What a version number tells you

| Change | Expect |
|---|---|
| `0.6.1` to `0.6.2` | Fixes and additions |
| `0.6` to `0.7` | Some things may look or work differently. Read the changelog first |

## Stay on one version

A workflow with `npx --yes @damurka/docly` uses the newest version each time it runs. To choose when it changes, name the version:

```yaml
- run: npx --yes @damurka/docly@0.8.5 build --config docs/docly.config.json --out _site
```

:::warning Security fixes
If your docs are on a server, update soon when the changelog says a version has security fixes.
:::

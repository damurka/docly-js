---
title: Docly
description: Documentation sites for OpenAPI documents, Markdown guides and R packages.
---

:::hero Documentation that reads well, from the files you already have
Point Docly at an OpenAPI document, a folder of Markdown or an R package. You get a searchable site, with every page rendered ahead for readers, search engines and AI tools.

[See an example API reference](/example/)

```mermaid
flowchart LR
  A[OpenAPI] --> D[Docly]
  B[Markdown] --> D
  C[R package] --> D
  D --> E[Static site]
  D --> F[Your own server]
```
:::

:::buttons
- [Get started](get-started/index.md)
- [All options](configure/options.md)
:::

## What you can document

:::cards
- [APIs](api/index.md): Code samples, a try-it console and sign-in, from an OpenAPI document.
- [Guides](writing/index.md): Markdown pages with tabs, steps, diagrams and maths.
- [R packages](get-started/r-packages.md): Help pages, vignettes and NEWS.
:::

## Choose how to run it

:::cards
- [Static site](get-started/static-site.md): Build plain files for GitHub Pages, Netlify, S3 or any web server.
- [Next.js](get-started/nextjs.md): Serve the docs from one App Router route.
- [Express](get-started/express.md): Mount the docs on an app you already have.
- [Any Fetch runtime](get-started/fetch.md): Hono, Bun, Deno and Cloudflare Workers.
- [ASP.NET Core](get-started/aspnet-core.md): Add one line to your app, no Node needed.
- [GitHub Pages](get-started/github-pages.md): Publish from a workflow on every push.
:::

This site is built with Docly. [See how it's published](get-started/github-pages.md).

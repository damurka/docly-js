---
title: Get started
description: Install Docly and build your first site.
order: 1
---

Using .NET? Start with [ASP.NET Core](aspnet-core.md). Documenting an R package? See [R packages](r-packages.md).

Docly runs on Node.js 18 or later and has no dependencies. This builds a static site from an OpenAPI document:

:::steps
### Install Docly

```bash
npm install --save-dev @damurka/docly
```

### Build the site

```bash
npx docly build --spec openapi.yaml --title "Acme API"
```

The site is written to `dist`.

### Look at it

```bash
npx serve dist
```
:::

:::tip
To try Docly without installing it, run `npx @damurka/docly build` with the same options.
:::

## Next steps

:::cards
- [Static site](static-site.md): Every command-line option.
- [Write guides](../writing/index.md): Add Markdown pages next to your API reference.
- [Document an API](../api/index.md): What Docly builds from OpenAPI.
- [Options](../configure/index.md): Colours, links, languages and more.
:::

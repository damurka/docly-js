---
title: Get started
description: Install Docly and build your first site.
icon: rocket
order: 1
---

Docly reads the files you have, and makes a website or a route in your app.

```mermaid
flowchart LR
  A[OpenAPI document] --> D(Docly)
  B[Markdown guides] --> D
  C[R package] --> D
  D --> E[Static site]
  D --> F[Page in your app]
```

## Choose how to run it

:::cards
- [Static site](static-site.md): Files you can host anywhere.
- [ASP.NET Core](aspnet-core.md): The NuGet package.
- [R packages](r-packages.md): Help pages and vignettes.
- [Next.js](nextjs.md): An App Router route.
- [Express](express.md): One line of middleware.
- [Any Fetch runtime](fetch.md): Hono, Bun, Deno and Workers.
:::

## Build your first site

You need Node.js 18 or later, and an OpenAPI document.

:::steps
### Install Docly

```bash
npm install --save-dev @damurka/docly
```

### Build the site

```bash
npx docly build --spec openapi.yaml --title "Acme API"
```

The site is now in the `dist` folder.

### Open it

```bash
npx serve dist
```
:::

![The site Docly builds: resources on the left, their description in the middle and code on the right](/images/reference-light.png#light)
![The site Docly builds: resources on the left, their description in the middle and code on the right](/images/reference-dark.png#dark)

:::tip Writing the docs?
Run `npx docly dev` with the same options. The page [reloads each time you save](static-site.md#see-your-changes-as-you-write).
:::

:::tip Just trying it?
Skip the install and run `npx @damurka/docly build` with the same options.
:::

## Next steps

:::cards
- [Write guides](../writing/index.md): Add Markdown pages.
- [Document an API](../api/index.md): See what Docly builds from OpenAPI.
- [Configure Docly](../configure/index.md): Change colours, links and languages.
:::

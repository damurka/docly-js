---
title: Get started
description: Install Docly and build your first site.
icon: rocket
order: 1
---

Docly reads the files you have, and makes a website or a route in your app. New here? See [what Docly is and why](about.md).

```mermaid
flowchart LR
  A[OpenAPI document] --> D(Docly)
  B[Markdown guides] --> D
  C[R package] --> D
  D --> E[Static site]
  D --> F[Page in your app]
```

## Try it now

With Node.js 18 or later, this builds a site from our example API. You don't need any files:

```bash
npx @damurka/docly build --spec https://docly.damurka.com/example/specs/v1.json
npx serve dist
```

## Choose how to run it

:::cards
- [Static site](static-site.md): Files you can host anywhere.
- [One HTML file](one-file.md): A script tag, for any language. Nothing to install.
- [ASP.NET Core](aspnet-core.md): The NuGet package.
- [R packages](r-packages.md): Help pages and vignettes.
- [Next.js](nextjs.md): An App Router route.
- [Express](express.md): One line of middleware.
- [Any Fetch runtime](fetch.md): Hono, Bun, Deno and Workers.
:::

## Build your first site

You need Node.js 18 or later, and an OpenAPI document: a JSON or YAML file that describes your API. Many API frameworks can write one for you.

No API? Start from a [folder of Markdown](static-site.md#build-a-site-without-an-api) or an [R package](r-packages.md).

:::steps
### Install Docly

```bash
npm install --save-dev @damurka/docly
```

### Build the site

```bash
npx docly build --spec openapi.yaml --title "Acme API"
```

Is your file called `openapi.yaml` or `openapi.json`? Then `npx docly build` is enough.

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

## Next steps

:::cards
- [Write guides](../writing/index.md): Add Markdown pages.
- [Document an API](../api/index.md): See what Docly builds from OpenAPI.
- [Configure Docly](../configure/index.md): Change colours, links and languages.
- [Page templates](../writing/templates.md): Pages to copy and fill in.
- [Update Docly](updating.md): Get the newest version.
:::

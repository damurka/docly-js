---
title: Next.js
description: Serve the docs from an App Router route.
icon: layers
order: 3
---

:::steps
### Install the package

```bash
npm install @damurka/docly
```

### Add a route

```js title="app/docs/[[...slug]]/route.js"
import { docly } from "@damurka/docly/next";

export const GET = docly({
  spec: "/api/openapi",
  title: "Acme API",
});
```

### Open the docs

Start your app and go to `/docs`.
:::

`spec` is where your app serves its OpenAPI document. It can also be an OpenAPI object, or an async function that returns one.

:::tip Use another address
Move the route folder, and set `basePath` to match.
:::

## Keep the settings in a file

Put them in `_docly.yml`, in your project's main folder. Paths in it are relative to the file:

```yaml title="_docly.yml"
title: Acme API
spec: openapi.yaml
guides: guides
```

```js title="app/docs/[[...slug]]/route.js"
import { docly } from "@damurka/docly/next";

export const GET = docly("_docly.yml");
```

What you set in code wins: `docly("_docly.yml", { title: "Acme" })`. [`docly build`](static-site.md) reads the same file.

Some hosts copy only the files that your code imports. Name the others:

```js title="next.config.js"
module.exports = {
  outputFileTracingIncludes: {
    "/docs/*": ["./_docly.yml", "./openapi.yaml", "./guides/**/*"],
  },
};
```

It needs Node.js 20.16 or later, and not the Edge runtime.

## Next

:::cards
- [Try-it console](../api/try-it.md): Let readers send requests.
- [Themes](../configure/themes.md): Change the colours and logo.
- [JavaScript options](../configure/options.md): Everything you can set.
:::

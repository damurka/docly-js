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

## Next

:::cards
- [Try-it console](../api/try-it.md): Let readers send requests.
- [Themes](../configure/themes.md): Change the colours and logo.
- [JavaScript options](../configure/options.md): Everything you can set.
:::

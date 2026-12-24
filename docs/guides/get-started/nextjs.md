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

Save this as `app/docs/[[...slug]]/route.js`:

```js
import { docly } from "@damurka/docly/next";

export const GET = docly({
  spec: "/api/openapi",
  title: "Acme API",
});
```

### Open the docs

Start your app and go to `/docs`.
:::

:::tip Use another address
Move the route folder, and set `basePath` to match.
:::

Next, see the [options](../configure/options.md).

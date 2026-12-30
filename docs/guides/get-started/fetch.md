---
title: Any Fetch runtime
sidebar_label: Fetch runtimes
description: Hono, Bun, Deno and Cloudflare Workers.
icon: bolt
order: 5
---

Docly runs anywhere that uses the standard `Request` and `Response`.

:::steps
### Install the package

```bash
npm install @damurka/docly
```

### Create a handler

```js
import { createHandler } from "@damurka/docly";

const docs = createHandler({ basePath: "/docs", spec: openapiObject });
```

`spec` can also be a URL, or an async function that returns the object.

### Connect it

:::tabs
@tab Hono
```js
app.get("/docs", (c) => docs(c.req.raw));
app.get("/docs/*", (c) => docs(c.req.raw));
```
@tab Bun
```js
Bun.serve({ fetch: docs });
```
@tab Deno
```js
Deno.serve((request) => docs(request));
```
@tab Workers
```js
export default { fetch: (request) => docs(request) };
```
:::
:::

:::note No file system?
`guides`, `changelog`, `publicDir` and a [settings file](express.md#keep-the-settings-in-a-file) are read from disk. Without one, pass your settings in code, and `guides` as a list of `{ path, source }`.
:::

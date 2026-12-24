---
title: Any Fetch runtime
sidebar_label: Fetch runtimes
description: Hono, Bun, Deno and Cloudflare Workers.
order: 5
---

`createHandler` returns a function that takes a `Request` and resolves to a `Response`:

```js
import { createHandler } from "@damurka/docly";

const docs = createHandler({ basePath: "/docs", spec: openapiObject });
```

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

:::note
`guides`, `changelog` and `publicDir` paths are read from disk. On a runtime without a file system, pass the guides as a list of `{ path, source }`.
:::

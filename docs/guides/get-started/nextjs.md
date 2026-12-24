---
title: Next.js
description: Serve the docs from an App Router route.
order: 3
---

Install the package, then add one route file:

```bash
npm install @damurka/docly
```

```js
// app/docs/[[...slug]]/route.js
import { docly } from "@damurka/docly/next";

export const GET = docly({
  spec: "/api/openapi",
  title: "Acme API",
});
```

The docs are at `/docs`. To use another address, move the route folder and set `basePath` to match.

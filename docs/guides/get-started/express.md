---
title: Express
description: Mount the docs on an Express app.
order: 4
---

```bash
npm install @damurka/docly
```

```js
import express from "express";
import { docly } from "@damurka/docly/express";

const app = express();
app.use("/docs", docly({ spec: "/openapi.json", title: "Acme API" }));
app.listen(3000);
```

`spec` takes a URL, an OpenAPI object, or an async function that returns one. Docly uses the path you mount it on.

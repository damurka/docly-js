---
title: Express
description: Mount the docs on an Express app.
icon: server
order: 4
---

:::steps
### Install the package

```bash
npm install @damurka/docly
```

### Add it to your app

```js title="server.js"
import express from "express";
import { docly } from "@damurka/docly/express";

const app = express();
app.use("/docs", docly({ spec: "/openapi.json", title: "Acme API" }));
app.listen(3000);
```

### Open the docs

Go to `http://localhost:3000/docs`.
:::

## Where the API comes from

`spec` can be:

- a URL. One that starts with `/` is an address in your own app
- an OpenAPI object
- an async function that returns the object

## Next

:::cards
- [Try-it console](../api/try-it.md): Let readers send requests.
- [Themes](../configure/themes.md): Change the colours and logo.
- [JavaScript options](../configure/options.md): Everything you can set.
:::

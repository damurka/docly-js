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

## Keep the settings in a file

With many settings, put them in a file and keep your code short:

```yaml title="_docly.yml"
title: Acme API
spec: openapi.yaml
guides: guides
themePreset: ocean
```

```js title="server.js"
app.use("/docs", docly("_docly.yml"));
```

- **Paths** are relative to the file. If there is no such file for `spec`, it's an address in your app.
- **Code wins:** add what a file can't have, such as a function: `docly("_docly.yml", { feedback: saveFeedback })`.
- **One file for both:** [`docly build`](static-site.md) reads it too, such as for a [PDF book](../writing/book.md).
- **JSON:** `docly.config.json` works the same way.
- **Changes:** restart the server to use a changed file.

It needs Node.js 20.16 or later.

## Next

:::cards
- [Try-it console](../api/try-it.md): Let readers send requests.
- [Themes](../configure/themes.md): Change the colours and logo.
- [JavaScript options](../configure/options.md): Everything you can set.
:::

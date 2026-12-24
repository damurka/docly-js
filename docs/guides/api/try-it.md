---
title: Try-it console
description: Let readers send real requests from the docs.
icon: play
order: 2
---

Readers can run a code sample, see the real answer, then change the request and send it again.

![A request sent from the docs, with the real answer below it](/images/try-it-right-light.webp#light)
![A request sent from the docs, with the real answer below it](/images/try-it-right-dark.webp#dark)

It's on by default. To turn it off, set `enableTryIt` to `false`.

## Choose where it opens

| `tryItPosition` | Opens |
|---|---|
| `right` | In a drawer over the page. This is the default |
| `bottom` | In the Workbench, a panel under the page that readers can resize |

:::tabs
@tab JavaScript
```js
docly({ spec: "/openapi.json", tryItPosition: "bottom" });
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithTryItPosition("bottom"));
```
:::

![The Workbench under a page, with the API Explorer open](/images/try-it-bottom-light.webp#light)
![The Workbench under a page, with the API Explorer open](/images/try-it-bottom-dark.webp#dark)

The Workbench has two tabs:

- **API Explorer** edits the parameters and body of any operation.
- **Inspector** lists the last 50 requests, with their answers and timing. Reloading the page clears it.

## Let the browser reach your API

Requests go straight from the reader's browser to your API.

:::warning Docs on a different origin?
Your API must allow requests from the docs with CORS.
:::

## Choose the server

- Requests go to the first of your document's `servers`.
- If there are several, or one has variables, readers get a picker.
- To use another address, such as a sandbox, set `serverUrl`.

## Body types

- JSON
- Forms
- File uploads: a field with `format: binary` becomes a file picker

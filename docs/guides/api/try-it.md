---
title: Try-it console
description: Let readers send real requests from the docs.
order: 2
---

Readers can run a code sample, see the live response, and change the request before sending it again.

`tryItPosition` sets where the console opens:

| Value | Shows |
|---|---|
| `right` | A drawer over the page. This is the default |
| `bottom` | The Workbench, a panel under the page that readers can resize |

The Workbench has two tabs. **API Explorer** edits the parameters and body of any operation. **Inspector** lists the last 50 requests, with their responses and timing, until the page is reloaded.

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

Set `enableTryIt` to `false` to turn it off.

## Let the browser reach your API

Requests go straight from the reader's browser to your API. If the docs are on a different origin, your API must allow it with CORS.

Requests go to the first of the document's `servers`. If there are several, or a server has variables, readers get a picker. Use `serverUrl` to send them somewhere else, such as a sandbox.

## Body types

JSON, form and file-upload bodies are supported. A field with `format: binary` becomes a file picker.

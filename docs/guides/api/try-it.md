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

The Workbench opens on the request being read. It has two tabs:

- **API Explorer** edits the parameters and body of any operation. What you typed stays when you close the panel, until you load another page.
- **Inspector** lists the last 50 requests, with their answers and timing. Reloading the page clears it.

## Let the browser reach your API

Requests go straight from the reader's browser to your API.

If both have the same address, such as `https://acme.dev/docs` and `https://acme.dev/orders`, there's nothing to set up.

### Allow requests from the docs

If the addresses differ, the browser blocks the request until your API allows it. This is called CORS. Give the address of your docs, without a path:

:::tabs
@tab Express
```js title="server.js"
import cors from "cors";   // npm install cors

app.use(cors({ origin: "https://docs.acme.dev" }));
```
@tab ASP.NET Core
```csharp title="Program.cs"
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .WithOrigins("https://docs.acme.dev")
    .AllowAnyHeader()
    .AllowAnyMethod()));

var app = builder.Build();
app.UseCors();
```
:::

### Send requests through your app

Can't change the API? Let your own app pass the requests on:

:::tabs
@tab Express
```js
app.use("/docs", docly({ spec: "/openapi.json", tryItProxy: true }));
```
@tab Next.js
```js title="app/docs/[[...slug]]/route.js"
const handler = docly({ spec: "/api/openapi", tryItProxy: true });

export { handler as GET, handler as POST };
```
@tab ASP.NET Core
```csharp
app.MapDocly("/docs", o => o.WithTryItProxy());
```
:::

```mermaid
flowchart LR
  A[Reader's browser] --> B[Your app]
  B --> C[Your API]
```

Readers' keys go through your app only, never through another company.

It's made so that strangers can't misuse it:

- **It reaches only the `servers` in your OpenAPI document**, and the addresses where OAuth gets its tokens.
- **Only pages of your docs can use it.** Other websites can't.
- **It doesn't pass on cookies** or your readers' IP addresses.
- **It reaches `localhost` in development only.**

:::note On a public server, name your host
If Docly gets your document from an address such as `/openapi.json`, also [allow only your own hosts](../configure/hosting.md#allow-only-your-own-hosts). In .NET, documents from `MapOpenApi()` don't need it, but Swashbuckle's do.
:::

- Requests and answers can be up to 10 MB, and take up to 30 seconds.
- If your docs need a sign-in, the proxy does too.
- A static site has no server, so there it's off.

## Choose the server

- Requests go to the first of your document's `servers`.
- If there are several, or one has variables, readers get a picker.
- To use another address, such as a sandbox, set `serverUrl`.

## Lists in the address

A list is sent as `?tags=a&tags=b`. If your API expects another form, say so in your OpenAPI document:

| In the document | Sent |
|---|---|
| Nothing, or `explode: true` | `?tags=a&tags=b` |
| `explode: false` | `?tags=a,b` |
| `style: pipeDelimited` | `?tags=a\|b` |
| `style: deepObject`, for an object | `?filter[colour]=red` |

Readers can type a list with commas, or as JSON.

## Answers that come in pieces

Some APIs, such as those with AI, send their answer bit by bit. Readers see it grow, and can choose **Stop**. What came so far stays on the page.

It works when the answer's type is `text/event-stream`, `application/x-ndjson` or `application/jsonl`, also with `tryItProxy`.

## Answers that are files

When an answer is a file, such as a PDF or a picture, readers get a **Download** button. The file has the name your API gives it in `Content-Disposition`.

If your docs and your API have different addresses, the browser hides that name until your API exposes the header, with `Access-Control-Expose-Headers: Content-Disposition`. Until then, the file is named after its address, such as `invoice.pdf`.

## Body types

- JSON
- Forms
- File uploads: a field with `format: binary` becomes a file picker

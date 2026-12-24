---
title: Docly
description: Documentation sites for OpenAPI documents, Markdown guides and R packages.
---

:::hero Beautiful docs from the files you **already have**
Turn an OpenAPI document, Markdown or an R package into a fast, searchable site.

:::buttons
- [Get started](get-started/index.md)
- [See a live API](/example/)
:::

![An OpenAPI file, a Markdown guide and an R help page, and the website Docly makes of them](/images/hero.svg)
:::

## Start in a minute

:::tabs
@tab Command line
```bash
npx @damurka/docly build --spec openapi.yaml --title "Acme API"
```
@tab Express
```js
import express from "express";
import { docly } from "@damurka/docly/express";

const app = express();
app.use("/docs", docly({ spec: "/openapi.json", title: "Acme API" }));
app.listen(3000);
```
@tab ASP.NET Core
```csharp
builder.Services.AddOpenApi();

var app = builder.Build();
app.MapOpenApi();
app.MapDocly("/docs", o => o.WithTitle("Acme API"));
app.Run();
```
@tab R package
```bash
npx @damurka/docly build --r-package path/to/package
```
:::

## You write this, readers get that

Write the Markdown on the left. Get the page on the right.

:::result
```markdown
:::steps
### Create a key
Open the [dashboard](get-started/index.md).

### Send a request
Use the key as a bearer token.
:::

> [!WARNING]
> Never put your key in client code.
```
@result
:::steps
### Create a key
Open the [dashboard](get-started/index.md).

### Send a request
Use the key as a bearer token.
:::

> [!WARNING]
> Never put your key in client code.
:::

For an API, your OpenAPI document is enough. [See this one live](/example/books/list-books).

:::result
```yaml
paths:
  /books:
    get:
      summary: List books
      tags: [Books]
      parameters:
        - name: author
          in: query
      responses:
        "200":
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Books"
```
@result
![The Books page of an API reference, in the light theme](/images/reference-light.png#light)
![The Books page of an API reference, in the dark theme](/images/reference-dark.png#dark)
:::

## What you can document

:::cards
- [APIs](api/index.md): Code samples in eight languages, a try-it console and sign-in, from an OpenAPI document.
- [Guides](writing/index.md): Markdown with tabs, steps, diagrams, maths and code walkthroughs.
- [R packages](get-started/r-packages.md): Help pages, vignettes and NEWS, without running R.
:::

## Good to read, for people and AI

:::facts
- :icon[search] **Found in one key** Press `/` to search every page, operation and object.
- :icon[play] **Try it on the page** Run a sample against your API and see the real answer.
- :icon[sparkle] **Ready for AI tools** Every page is also Markdown, listed in `llms.txt`.
- :icon[palette] **Yours to style** Seven themes in light and dark, or your own fonts and colours.
- :icon[language] **In their language** Translated pages, with menus in six languages.
- :icon[book] **To keep offline** Save one page as a PDF, or every guide as a book.
:::

## Choose how to run it

:::cards
- [Static site](get-started/static-site.md): Plain files for Netlify, S3 or any web server.
- [GitHub Pages](get-started/github-pages.md): Publish from a workflow on every push.
- [Next.js](get-started/nextjs.md): One App Router route.
- [Express](get-started/express.md): One line on an app you already have.
- [ASP.NET Core](get-started/aspnet-core.md): One line, no Node needed.
- [Any Fetch runtime](get-started/fetch.md): Hono, Bun, Deno and Cloudflare Workers.
:::

:::tip
This site is built with Docly. [See every block you can use](writing/markdown.md).
:::

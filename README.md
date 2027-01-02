# Docly

[![npm](https://img.shields.io/npm/v/@damurka/docly)](https://www.npmjs.com/package/@damurka/docly)
[![license](https://img.shields.io/badge/license-Elastic--2.0-blue)](https://github.com/damurka/docly-js/blob/main/LICENSE)

Docly is a free tool that turns an OpenAPI document, Markdown files or an R package into a documentation website.

**[Documentation](https://docly.damurka.com)** · **[Example](https://docly.damurka.com/example)**

- API reference with code samples in twelve languages and a try-it console
- Markdown guides with tabs, steps, diagrams and maths
- GraphQL and AsyncAPI documents too
- Search, themes, translations, versions, a blog and a changelog
- **Ready for AI tools:** every page as Markdown, `llms.txt`, and an [MCP server](https://docly.damurka.com/configure/mcp) that lets assistants search your docs

## Why Docly

Your docs come from the files you already keep, so there's no second copy to go out of date. The reference, guides and changelog are on one site, with one search. There's no account and no service: you host the site.

[More about Docly, and when to choose something else](https://docly.damurka.com/get-started/about)

## Install

```bash
npm install @damurka/docly
```

Docly needs Node.js 18 or later, or any runtime with `Request` and `Response`. It has no dependencies.

## Use

**Static site**

```bash
npx docly build --spec openapi.yaml
```

**R package**

```bash
npx docly build --r-package path/to/mypackage
```

**One HTML file**

```html
<script src="https://cdn.jsdelivr.net/npm/@damurka/docly"></script>
<script>Docly.create({ spec: "openapi.json", guides: ["guides/index.md"] })</script>
```

It works with any language. See [what else it can do](https://docly.damurka.com/get-started/one-file).

**Next.js**

```js
// app/docs/[[...slug]]/route.js
import { docly } from "@damurka/docly/next";

export const GET = docly({ spec: "/api/openapi", title: "Acme API" });
```

**Express**

```js
import { docly } from "@damurka/docly/express";

app.use("/docs", docly({ spec: "/openapi.json", title: "Acme API" }));
```

## Learn more

- [Get started](https://docly.damurka.com/get-started)
- [Publish on GitHub Pages](https://docly.damurka.com/get-started/github-pages)
- [Hono, Bun, Deno and Cloudflare Workers](https://docly.damurka.com/get-started/fetch)
- [R packages](https://docly.damurka.com/get-started/r-packages)
- [Document an API](https://docly.damurka.com/api)
- [Write guides](https://docly.damurka.com/writing)
- [All options](https://docly.damurka.com/configure/options)
- [Changelog](https://docly.damurka.com/changelog)

## All Docly packages

| Package | For | Code and issues |
|---|---|---|
| [`@damurka/docly`](https://www.npmjs.com/package/@damurka/docly) | The command line, Node.js and static sites | [docly-js](https://github.com/damurka/docly-js) |
| [`Docly.AspNetCore`](https://www.nuget.org/packages/Docly.AspNetCore) | ASP.NET Core | [docly-dotnet](https://github.com/damurka/docly-dotnet) |
| [Docly for R](https://docly-r.damurka.com) | R packages | [docly-r](https://github.com/damurka/docly-r) |

## Who makes it

David Kariuki ([damurka](https://github.com/damurka)). Report a problem or suggest a change in [issues](https://github.com/damurka/docly-js/issues).

## License

Free to use, at work too, under the [Elastic License 2.0](https://github.com/damurka/docly-js/blob/main/LICENSE). You can't offer Docly itself as a hosted service.

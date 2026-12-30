---
title: Hosting and caching
description: Addresses, caching and search engines.
icon: cloud
order: 10
---

Get your docs ready for search engines, shared links and a new address. Not online yet? See [how to publish them](../get-started/static-site.md#put-it-online).

## Set the public address

:::tabs
@tab Config file
```json title="docly.config.json"
{ "siteUrl": "https://docs.acme.dev" }
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithSiteUrl("https://docs.acme.dev"));
```
:::

Set it when:

- you build a static site, or it gets no `sitemap.xml`
- your app is behind a proxy, so it sees a different address

Docly uses it for canonical links, `sitemap.xml`, `llms.txt` and link previews.

Docs in one HTML file don't have this setting. [Give each page an address](../get-started/one-file.md#let-google-find-each-page) instead.

## Keep old addresses working

When you rename or move a page, send its old address to the new one. There are two ways:

:::tabs
@tab On the page
```markdown title="guides/get-started/install.md"
---
title: Install
redirect_from:
  - /guides/setup
  - /guides/install
---
```
@tab Config file
```json title="docly.config.json"
{
  "redirects": {
    "/guides/setup": "/guides/get-started/install",
    "/blog": "https://blog.acme.dev"
  }
}
```
@tab C#
```csharp
app.MapDocly("/docs", o => o
    .AddRedirect("/guides/setup", "/guides/get-started/install")
    .AddRedirect("/blog", "https://blog.acme.dev"));
```
:::

- Addresses start from your docs, so leave out `/docs`.
- On a server, readers get a permanent redirect (301). On a static site, a small page sends them on.
- If a page exists at the old address, it's shown instead.
- If the new address has no page, the server's log says so, with a line for each. A site of guides only checks them when it starts, and one with an API at the first visit. `docly build` lists it with the broken links.

```text title="Your app's log"
Docly: the redirect from "guides/setup" leads to "guides/instal", which doesn't exist.
```

## Show a picture when a page is shared

Chat apps and social networks show it with your link:

![A link preview: the name of the site, a headline and a picture of it](/images/social.png)

:::tabs
@tab Config file
```json title="docly.config.json"
{
  "siteUrl": "https://docs.acme.dev",
  "socialImage": "/images/social.png"
}
```
@tab C#
```csharp
app.MapDocly("/docs", o => o
    .WithSiteUrl("https://docs.acme.dev")
    .WithSocialImage("/docs/images/social.png"));
```
:::

- Use a PNG or JPG, 1200 × 630.
- Write its path as you do in a guide, with `/docs` if that's where your docs are.
- For another picture on one guide, add `image: /images/other.png` to its settings.

## Update the docs

| Docs on | To show changes |
|---|---|
| A server | Wait a minute. Docly reuses documents, guides and pages until then |
| Your computer | Reload the page |
| A static site | Build it again |

To change the minute, set `cacheSeconds` in JavaScript or `CacheDuration` in .NET.

:::note How does Docly know it's your computer?
- **.NET:** the app's environment is `Development`.
- **JavaScript:** `NODE_ENV` isn't `production`. For an OpenAPI document, it must be `development`.
:::

A document from a function can be [different for each reader](../api/index.md#a-document-for-each-reader).

:::note Scripts and styles
Their addresses include a version, so browsers can keep them.
:::

## Search engines

These are ready without any setup:

:::facts
- :icon[file] **Complete pages** Each has a title, description and canonical link.
- :icon[alert] **Real 404s** For addresses that don't exist, with links to the pages the reader may have meant.
- :icon[search] **`robots.txt`** When the docs are at the root of the site.
- :icon[list] **Facts about each page** As JSON-LD, which search engines can use to show the pages above it.
:::

The facts come from what you already wrote. For this guide:

```markdown title="refunds.md"
---
title: Refunds
description: Give money back.
author: Ada Mwangi
date: 2026-01-02
updated: 2026-03-04
---
```

the page has, among others:

```json
{
  "@type": "TechArticle",
  "headline": "Refunds",
  "description": "Give money back.",
  "url": "https://docs.acme.dev/refunds",
  "datePublished": "2026-01-02",
  "dateModified": "2026-03-04",
  "author": [{ "@type": "Person", "name": "Ada Mwangi" }]
}
```

On a static site, [set `siteUrl`](../get-started/static-site.md) to get them: they need complete addresses.

## Which address Docly loads your document from

| `spec` is | The server gets it from | Your readers' cookies |
|---|---|---|
| A path, `/openapi.json` | The host each reader asked for | Sent along, so protected documents work |
| A full address on your own site (the same host) | That address | Sent along |
| A full address on another site | That address, once for everyone | Never sent |
| An object or a function | Your own code | Yours to read, in a function |

A redirect from a path is followed on the same host only.

### Allow only your own hosts

Do this if `spec` is a path and your docs are on a server. A request can name any host, and Docly asks that host for the document. A stranger could use this to reach a private server through yours.

:::tabs
@tab JavaScript
```js
docly({
  spec: "/openapi.json",
  allowedHosts: ["docs.acme.dev", "localhost:3000"],
});
```
@tab ASP.NET Core
This setting is part of ASP.NET Core:

```json title="appsettings.json"
{ "AllowedHosts": "docs.acme.dev;localhost" }
```
You don't need it for Docly if your document comes from `MapOpenApi()` in the same app.
:::

In JavaScript:

| Write | To allow |
|---|---|
| `docs.acme.dev` | That host, on the usual port |
| `localhost:3000` | That host and port |
| `*.preview.acme.dev` | Every name below `preview.acme.dev` |
| `*` | Any host. Only if your proxy checks them already |

- **Other hosts** get a page that says the document couldn't load. Your server's log names the host.
- **Behind a proxy**, use the host your app sees. That can be the proxy's name for it, such as `app:3000`.
- **The host of `siteUrl`** is always allowed, once you set `allowedHosts`.
- **Without `allowedHosts`**, any host works, and the log has a warning.

You don't need this if `spec` is a full address, an object or a function.

## Outside services

Scripts and styles load from your own site, with two exceptions:

| Loads | When | To change it |
|---|---|---|
| Mermaid, from jsDelivr | On pages with a diagram | Set `mermaidUrl` to your own copy, or to `""` to show the source |
| [Analytics](analytics.md) | If you turn it on | Choose another tool |

## The Docly link

Each page ends with a small "Powered by Docly" link to this site. It helps other people find Docly, which is [free](../get-started/about.md#what-it-costs).

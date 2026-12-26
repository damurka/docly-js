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
| A static site | Build it again |

To change the minute, set `cacheSeconds` in JavaScript or `CacheDuration` in .NET.

A document from a function can be [different for each reader](../api/index.md#a-document-for-each-reader).

:::note Scripts and styles
Their addresses include a version, so browsers can keep them.
:::

## Search engines

These are ready without any setup:

:::facts
- :icon[file] **Complete pages** Each has a title, description and canonical link.
- :icon[alert] **Real 404s** For addresses that don't exist.
- :icon[search] **`robots.txt`** When the docs are at the root of the site.
:::

## Which address Docly loads your document from

| `spec` is | The server gets it from | Your readers' cookies |
|---|---|---|
| A path, `/openapi.json` | The host each reader asked for | Sent along, so protected documents work |
| A full address on your own site (the same host) | That address | Sent along |
| A full address on another site | That address, once for everyone | Never sent |
| An object or a function | Your own code | Yours to read, in a function |

:::tip Using a path?
A request can name any host, and Docly asks that host for the document. So do one of these:

- Let your web server or proxy accept only your own host names. In ASP.NET Core, set `AllowedHosts`.
- In JavaScript, set `spec` to the full address, such as `https://docs.acme.dev/openapi.json`.

A redirect to another host isn't followed.
:::

## Outside services

Scripts and styles load from your own site, with two exceptions:

| Loads | When | To change it |
|---|---|---|
| Mermaid, from jsDelivr | On pages with a diagram | Set `mermaidUrl` to your own copy, or to `""` to show the source |
| [Analytics](analytics.md) | If you turn it on | Choose another tool |

## The Docly link

Each page ends with a small "Powered by Docly" link to this site. It helps other people find Docly, which is [free](../get-started/about.md#what-it-costs).

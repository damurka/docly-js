---
title: Hosting and caching
description: Addresses, caching and search engines.
icon: cloud
order: 10
---

## Set the public address

```json
{ "siteUrl": "https://docs.acme.dev" }
```

Set it when:

- you build a static site, or it gets no `sitemap.xml`
- your app is behind a proxy, so it sees a different address

Docly uses it for canonical links, `sitemap.xml` and `llms.txt`.

## Update the docs

| Docs on | To show changes |
|---|---|
| A server | Wait a minute. Docly reuses documents, guides and pages until then |
| A static site | Build it again |

To change the minute, set `cacheSeconds` in JavaScript or `CacheDuration` in .NET.

:::note Scripts and styles
Their addresses include a version, so browsers can keep them.
:::

## Search engines

These are ready without any setup:

- Complete HTML pages, each with a title, description and canonical link
- A 404 for addresses that don't exist
- `robots.txt`, when the docs are at the root of the site

## Outside services

Scripts and styles load from your own site, with two exceptions:

| Loads | When | To change it |
|---|---|---|
| Mermaid, from jsDelivr | On pages with a diagram | Set `mermaidUrl` to your own copy, or to `""` to show the source |
| [Analytics](analytics.md) | If you turn it on | Choose another tool |

## The Docly link

Each page ends with a small "Powered by Docly" link to this site.

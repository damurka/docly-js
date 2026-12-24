---
title: Hosting and caching
description: Addresses, caching and search engines.
order: 10
---

## Set the public address

Set `siteUrl` when the docs' public address isn't the one your app sees, such as behind a proxy. Docly uses it for canonical links, `sitemap.xml` and `llms.txt`. A static site has no sitemap without it.

## Caching

On a server, Docly reuses OpenAPI documents, guides and pages for one minute. Change this with `cacheSeconds` in JavaScript or `CacheDuration` in .NET. Scripts and styles have a version in their address, so browsers can keep them.

A static site has nothing to refresh. Build it again to update it.

## Search engines

Pages are complete HTML with their own title, description and canonical link. Addresses that don't exist return a 404. When the docs are at the root of the site, there's also a `robots.txt`.

## Outside services

Docly's pages load their scripts and styles from your own site. There are two exceptions:

- Mermaid loads from jsDelivr on pages with a diagram. Set `mermaidUrl` to host it yourself, or to `""` to show the source instead.
- [Analytics](analytics.md) scripts load from the service you choose.

## The Docly link

Each page ends with a small "Powered by Docly" link to this site.

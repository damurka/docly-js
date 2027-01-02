---
title: What is Docly?
sidebar_label: About Docly
description: What Docly is, why it exists, who makes it and what it costs.
icon: info
order: 0
---

Docly is a tool that turns files you already have into a documentation website. It reads a description of your API (OpenAPI, GraphQL or AsyncAPI), Markdown files or an R package, and builds the pages, menus and search for you.

It's a package you install, not a service you sign up for. The site it makes is yours to host where you like.

## Why it exists

The facts about your project are already in its files. Copying them into a separate docs tool means writing them twice, and the copy goes out of date.

| The problem | What Docly does |
|---|---|
| The reference no longer matches the API | Builds it from your OpenAPI document, so a new build brings it up to date |
| The reference, guides and changelog are on separate sites | Puts them on one site, with one search |
| A docs tool means another framework to look after | Runs from one command, or one line in an app you already have |
| AI tools struggle to read a web page | Gives every page a Markdown copy, lists them in `llms.txt`, and lets assistants [search them](../configure/mcp.md) |

## Who it's for

- **API teams** who have an OpenAPI document and want a reference that people can try.
- **.NET and Node.js developers** who want docs inside their own app.
- **R package authors** who want help pages, articles and news on one site.
- **Anyone with a folder of Markdown** who wants a handbook or a guide.

## When to choose something else

Docly isn't the right tool if you need:

- to write pages in a web editor. Docly's pages are files.
- your own React or Vue components inside pages
- someone else to host the site for you

## Who makes it

Docly is made by David Kariuki, who is [damurka on GitHub](https://github.com/damurka). The first version came out in December 2026.

It's still below version 1.0, so some things can change between versions. The [changelog](/changelog) says what.

## What it costs

Nothing. You can use it at work and for public docs, under the [Elastic License 2.0](license.md). The main limit is that you can't sell or offer Docly itself as a hosted service.

## What happens to your data

Docly has no account, and doesn't send your files or your readers' details to its maker. Pages load from your own site, apart from [two outside services](../configure/hosting.md#outside-services) that you control.

## Where to find it

| Package | For | Code and issues |
|---|---|---|
| [`@damurka/docly`](https://www.npmjs.com/package/@damurka/docly) on npm | The command line and Node.js | [docly-js](https://github.com/damurka/docly-js) |
| [`Docly.AspNetCore`](https://www.nuget.org/packages/Docly.AspNetCore) on NuGet | ASP.NET Core | [docly-dotnet](https://github.com/damurka/docly-dotnet) |
| [`docly`](https://docly-r.damurka.com) for R, on GitHub | R packages | [docly-r](https://github.com/damurka/docly-r) |

:::buttons
- [Get started](index.md)
- [See a live API](/example/)
:::

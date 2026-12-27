---
title: Edit links and dates
description: Let readers suggest a change, and see when a page last changed.
icon: pencil
order: 11
---

Add both to the end of each guide:

![The end of a guide: “Edit this page” on the left and “Last updated 18 December 2026” on the right](/images/guide-end-light.webp#light)
![The end of a guide: “Edit this page” on the left and “Last updated 18 December 2026” on the right](/images/guide-end-dark.webp#dark)

## Edit this page

Give the address where you edit a file, with `{path}` for the file's path in your guides folder:

:::tabs
@tab Config file
```json title="docly.config.json"
{ "editUrl": "https://github.com/acme/docs/edit/main/guides/{path}" }
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithEditUrl("https://github.com/acme/docs/edit/main/guides/{path}"));
```
:::

To leave it off one page, add `edit: false` to its settings.

## Last updated

:::tabs
@tab Static site
Docly takes the date of each file's last commit from Git:

```json title="docly.config.json"
{ "lastUpdated": true }
```

:::note In GitHub Actions
Set `fetch-depth: 0` for `actions/checkout`, so that the whole history is there.
:::
@tab Server or .NET
Write the date in the guide's settings:

```markdown title="guides/install.md"
---
title: Install
updated: 2026-12-18
---
```
:::

A date in the settings always wins. It also goes in `sitemap.xml`, on a site in one language.

Making a site for an R package? [Its pages get dates too](../get-started/r-packages.md#when-each-page-changed).

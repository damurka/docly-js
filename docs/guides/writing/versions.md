---
title: Versions of your guides
description: Keep the guides of an older version beside the newest.
icon: layers
order: 4.5
---

Some of your readers still use an older version of your product. Give them the guides that match it.

:::note Is it only your API that has versions?
Use [several OpenAPI documents](../api/index.md#show-several-versions) instead. Your guides then stay as they are.
:::

## Set it up

:::steps
### Put each version in a folder

```text title="Your files"
guides/
  index.md
  v2/
    install.md
    payments.md
  v1/
    install.md
```

### Name them, the newest first

:::tabs
@tab Config file
```json title="docly.config.json"
{ "guideVersions": ["v2", "v1"] }
```
@tab appsettings.json
```json title="appsettings.json"
{ "Docly": { "GuideVersions": ["v2", "v1"] } }
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithGuideVersions("v2", "v1"));
```
:::
:::

## What readers get

| | Address |
|---|---|
| The newest | `/install` |
| An older one | `/v1/install` |

- **A menu of versions** leads to the same page in another version, or to that version's first page.
- **A note on older pages** says which version it is, with a link to the newest.
- **The menu, search and `llms.txt`** of a version have only its own pages.

Search engines are told that the newest version of a page is the one to show. Ask AI and the [MCP server](../configure/mcp.md) answer from the newest.

## Good to know

- **Pages outside the folders** are in every version. That suits a home page or a [blog](blog.md).
- **When you release a new version,** copy the newest folder, and put the new name first in the list. The addresses of the newest stay the same.
- **Translations** go in the language's folder first: `fr/v1/install.md`.
- **Not in [one HTML file](../get-started/one-file.md)**, which has one list of pages.

---
title: Changelog
description: Publish release notes and API changes.
icon: history
order: 5
---

Give Docly a Markdown file to add a changelog page:

:::tabs
@tab Config file
```json
{ "changelog": "CHANGELOG.md" }
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithChangelog("docs/CHANGELOG.md"));
```
:::

See it live: [Docly's changelog](/changelog).

## List API changes automatically

Add two or more versions of your API:

:::tabs
@tab Config file
```json
{
  "changelog": "CHANGELOG.md",
  "documents": [
    { "name": "v1", "spec": "openapi-v1.json" },
    { "name": "v2", "spec": "openapi-v2.json" }
  ]
}
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithDocuments("v1", "v2").WithChangelog("docs/CHANGELOG.md"));
```
:::

The page then lists new and removed:

- endpoints
- parameters
- fields
- responses

Readers can also switch versions in the header.

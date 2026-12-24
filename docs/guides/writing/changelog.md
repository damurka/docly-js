---
title: Changelog
description: Publish release notes and API changes.
order: 4
---

Set `changelog` to a Markdown file to add a changelog page.

With two or more versions of an API, the page also lists what changed between them: new and removed endpoints, parameters, fields and responses.

```json
{
  "changelog": "CHANGELOG.md",
  "documents": [
    { "name": "v1", "spec": "openapi-v1.json" },
    { "name": "v2", "spec": "openapi-v2.json" }
  ]
}
```

In .NET:

```csharp
app.MapDocly("/docs", o => o.WithDocuments("v1", "v2").WithChangelog("docs/CHANGELOG.md"));
```

Readers can also switch between the versions in the header.

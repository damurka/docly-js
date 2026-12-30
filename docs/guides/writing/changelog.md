---
title: Publish a changelog
description: Publish release notes and API changes.
icon: history
order: 5
---

Give Docly a Markdown file to add a changelog page:

:::tabs
@tab Config file
```json title="docly.config.json"
{ "changelog": "CHANGELOG.md" }
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithChangelog("docs/CHANGELOG.md"));
```
:::

See it live: [Docly's changelog](/changelog).

## Write the file

Any Markdown works. Give each version a `##` heading, with the newest first:

```markdown title="CHANGELOG.md"
## 2.1 (1 June 2026)

- [Refunds](api:createRefund) can be partial
- Fixed: orders with no items returned a 500

## 2.0 (3 March 2026)

- Removed `/v1/charges`. Use `/v2/payments`
```

Each heading gets a link and a place in "On this page". Leave out a `#` title, because the page already has one.

Several versions in one day? Give them one heading, such as `## 2.1 to 2.3 (1 June 2026)`, and each version a `###` heading below it.

## List API changes automatically

Add two or more versions of your API:

:::tabs
@tab Config file
```json title="docly.config.json"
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

![A changelog with the new endpoints and the changed parameters of version 2](/images/changelog-light.webp#light)
![A changelog with the new endpoints and the changed parameters of version 2](/images/changelog-dark.webp#dark)

The page then lists new and removed:

- endpoints and webhooks
- parameters
- fields
- responses

Readers can also switch versions in the header.

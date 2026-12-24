---
title: Feedback
description: Ask readers if a guide was helpful.
icon: thumbsup
order: 9
---

Ask "Was this page helpful?" at the end of each guide.

:::steps
### Turn it on

:::tabs
@tab JavaScript
```js
docly({ guides: "guides", feedbackEndpoint: "/docs-feedback" });
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithGuides("guides").WithFeedback("/docs-feedback"));
```
:::

### Save the answers

Docly sends each one to your endpoint as a `POST` request:

```json
{
  "page": "get-started/install",
  "url": "https://docs.acme.dev/get-started/install",
  "helpful": true,
  "locale": "en"
}
```
:::

:::note
`locale` is `null` when the site has one language.
:::

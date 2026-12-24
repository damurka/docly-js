---
title: Feedback
description: Ask readers if a guide was helpful.
order: 9
---

Set `feedbackEndpoint` to show "Was this page helpful?" at the end of each guide:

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

Each answer is sent to your endpoint as a `POST` request:

```json
{
  "page": "get-started/install",
  "url": "https://docs.acme.dev/get-started/install",
  "helpful": true,
  "locale": "en"
}
```

`locale` is `null` when the site has one language.

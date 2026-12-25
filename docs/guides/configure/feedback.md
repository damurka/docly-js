---
title: Feedback
description: Ask readers if a guide was helpful.
icon: thumbsup
order: 9
---

Ask "Was this page helpful?" at the end of each guide.

![The end of a guide: “Was this page helpful?” with Yes and No](/images/guide-end-light.webp#light)
![The end of a guide: “Was this page helpful?” with Yes and No](/images/guide-end-dark.webp#dark)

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

## A small endpoint

:::tabs
@tab Express
This adds a line to a file for each answer:

```js title="server.js"
import { appendFile } from "node:fs/promises";

app.post("/docs-feedback", express.json(), async (req, res) => {
  const { page, helpful } = req.body;
  await appendFile("feedback.csv", `${new Date().toISOString()},${JSON.stringify(page)},${helpful === true}\n`);
  res.sendStatus(204);
});
```
@tab ASP.NET Core
This writes each answer to your app's log:

```csharp title="Program.cs"
app.MapPost("/docs-feedback", (Feedback feedback, ILogger<Program> logger) =>
{
    logger.LogInformation("{Page} helpful: {Helpful}", feedback.Page, feedback.Helpful);
    return Results.NoContent();
});

app.Run();

record Feedback(string Page, string Url, bool Helpful, string? Locale);
```
:::

- **Anyone can send an answer**, so limit how often, and don't trust what's in it.
- **On a static site**, put the endpoint on a server of your own and give its full address. It must [allow requests from the docs](../api/try-it.md#allow-requests-from-the-docs).

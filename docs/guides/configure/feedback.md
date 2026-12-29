---
title: Feedback
description: Ask readers if a guide was helpful.
icon: thumbsup
order: 9
---

Ask "Was this page helpful?" at the end of each guide.

![The end of a guide: “Was this page helpful?” with Yes and No](/images/guide-end-light.webp#light)
![The end of a guide: “Was this page helpful?” with Yes and No](/images/guide-end-dark.webp#dark)

## Choose a way

| | Good for | Set |
|---|---|---|
| [A file](#save-to-a-file) | An app on one server | `feedback`, or `FeedbackFile` in .NET |
| [Your function](#save-to-your-database) | A database | `feedback`, or `WithFeedback` in .NET |
| [Your own endpoint](#use-your-own-endpoint) | Static sites | `feedbackEndpoint` |

## Save to a file

:::tabs
@tab JavaScript
```js
docly({ spec: false, guides: "guides", feedback: "feedback.jsonl" });
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithGuides("guides").WithFeedbackFile("feedback.jsonl"));
```
@tab appsettings.json
```json
{ "Docly": { "FeedbackFile": "feedback.jsonl" } }
```
:::

In JavaScript, `spec: false` means the site has only guides. If you have an API, give its address there.

Each answer is a line in the file:

```json
{"page":"get-started/install","helpful":true,"locale":"en","at":"2026-12-29T10:00:00.000Z"}
```

:::warning Keep the file private
Don't put it in a folder that your site shows to everyone, such as `public` or `wwwroot`. Some hosts also empty the disk when they restart your app. Use a database there.
:::

## Save to your database

:::tabs
@tab JavaScript
```js
docly({
  spec: false,
  guides: "guides",
  feedback: async ({ page, helpful, locale, at }) => {
    await db.query("INSERT INTO feedback VALUES ($1, $2, $3, $4)", [page, helpful, locale, at]);
  },
});
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithGuides("guides").WithFeedback(async (feedback, stop) =>
{
    var db = feedback.HttpContext.RequestServices.GetRequiredService<ShopDbContext>();
    db.Feedback.Add(new Feedback(feedback.Page, feedback.Helpful, feedback.Locale, feedback.At));
    await db.SaveChangesAsync(stop);
}));
```
:::

`locale` is `null` when the site has one language.

With a file or a function, Docly checks each answer first:

- The page must exist.
- One reader can send 60 answers an hour.
- Nothing about the reader is saved.

## Use your own endpoint

:::tabs
@tab JavaScript
```js
docly({ spec: false, guides: "guides", feedbackEndpoint: "/docs-feedback" });
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithGuides("guides").WithFeedback("/docs-feedback"));
```
:::

Docly sends each answer to your endpoint as a `POST` request:

```json
{
  "page": "get-started/install",
  "url": "https://docs.acme.dev/get-started/install",
  "helpful": true,
  "locale": "en"
}
```

### A small endpoint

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

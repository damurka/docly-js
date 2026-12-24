---
title: Ask AI
description: Answer readers' questions with a model you choose.
order: 8
---

Set `askAiEndpoint` to add an **Ask AI** button. Questions go to your own endpoint, so you choose the model and pay for its use.

:::tabs
@tab JavaScript
```js
docly({ spec: "/openapi.json", askAiEndpoint: "/ai/ask" });
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithAskAi("/ai/ask"));
```
:::

## Write the endpoint

Docly sends a `POST` request:

```json
{
  "question": "How do I list customers?",
  "context": { "label": "List customers", "markdown": "## List customers …" },
  "history": [
    { "role": "user", "content": "…" },
    { "role": "assistant", "content": "…" }
  ],
  "api": { "title": "Acme API", "document": "v1" }
}
```

`context` is the section the reader asked about, or `null`. Reply with streamed `text/plain`, which is shown as it arrives, or with JSON: `{ "answer": "…" }`. Answers are shown as Markdown.

In these examples, `askYourModel` stands for your own code:

:::tabs
@tab JavaScript
```js
app.post("/ai/ask", express.json(), async (req, res) => {
  const { question, context, history } = req.body;
  res.json({ answer: await askYourModel(question, context?.markdown, history) });
});
```
@tab C#
```csharp
app.MapPost("/ai/ask", async (AskRequest request) =>
    Results.Ok(new { answer = await AskYourModel(request) }));

record AskRequest(string Question, AskContext? Context, List<AskTurn> History);
record AskContext(string Label, string Markdown);
record AskTurn(string Role, string Content);
```
:::

:::warning
Limit how often each reader can ask. Every question uses your AI credit.
:::

## Let readers use their own model

Set `askAiOwnModel` to `true`. Readers enter a key for Anthropic, OpenAI or a compatible service. The key stays in their browser and is sent only to that service. This works on a static site, with no endpoint.

---
title: Ask AI
description: Answer readers' questions with a model you choose.
icon: chat
order: 8
---

Add an **Ask AI** button to your docs.

![A question about placing an order, answered beside the page](/images/ask-ai-light.webp#light)
![A question about placing an order, answered beside the page](/images/ask-ai-dark.webp#dark)

There are two ways:

| | Your own endpoint | The reader's own key |
|---|---|---|
| Who pays | You | The reader |
| Works on a static site | If you host the endpoint | Yes |
| Set | `askAiEndpoint` | `askAiOwnModel` |

## Use your own endpoint

```mermaid
sequenceDiagram
  participant R as Reader
  participant D as Your docs
  participant E as Your endpoint
  participant M as AI model
  R->>D: Asks a question
  D->>E: The question and the page
  E->>M: Your prompt
  M-->>E: An answer
  E-->>D: Markdown
  D-->>R: Shows the answer
```

:::steps
### Turn it on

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

### Answer the questions

Replace `askYourModel` with your own code:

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
:::

:::warning Limit how often each reader can ask
Every question uses your AI credit.
:::

### What Docly sends

A `POST` request with this body:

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

`context` is the section the reader asked about, or `null`.

### What to send back

Either of these, written in Markdown:

- **JSON:** `{ "answer": "…" }`
- **Streamed `text/plain`:** shown as it arrives

## Use the reader's own key

```json
{ "askAiOwnModel": true }
```

- Readers enter a key for Anthropic, OpenAI or a compatible service.
- The key stays in their browser, and is sent only to that service.

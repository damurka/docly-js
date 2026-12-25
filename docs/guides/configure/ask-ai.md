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

This is the shape of an endpoint. Replace `askYourModel` with your own code, or start from the [full example](#a-full-example):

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

### A full example

This one is for Express and uses Claude. Any other model works too: only the middle part changes.

```bash
npm install express @anthropic-ai/sdk express-rate-limit
```

```js title="server.js"
import Anthropic from "@anthropic-ai/sdk";
import express from "express";
import { rateLimit } from "express-rate-limit";

const app = express();
const client = new Anthropic();   // reads the ANTHROPIC_API_KEY variable
const limit = rateLimit({ windowMs: 60_000, limit: 5 });   // five questions a minute

app.post("/ai/ask", limit, express.json({ limit: "1mb" }), async (req, res) => {
  const { question, context, history } = req.body;

  const message = await client.messages.create({
    model: "claude-opus-5-6",
    max_tokens: 16000,
    output_config: { effort: "low" },
    system: `Answer questions about the Acme API. Say so if you don't know.\n\n${context?.markdown ?? ""}`,
    messages: [...history, { role: "user", content: question }],
  });

  const answer = message.content.filter((part) => part.type === "text").map((part) => part.text).join("");
  res.json({ answer: answer || "Sorry, I can't answer that." });
});

app.listen(3000);
```

:::note It knows only what you give it
`context` is one section of your docs. To answer wider questions, add more text to `system`, such as your [`llms-full.txt`](ai-tools.md).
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

:::tabs
@tab Config file
```json title="docly.config.json"
{ "askAiOwnModel": true }
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.AskAiOwnModel = true);
```
:::

- Readers enter a key for Anthropic, OpenAI or a compatible service.
- The key stays in their browser, and is sent only to that service.

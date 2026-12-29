---
title: Ask AI
description: Let readers ask questions, and answer them from your docs.
icon: chat
order: 8
---

Add an **Ask AI** button to your docs. Readers type a question and get an answer beside the page.

![A question about placing an order, answered beside the page](/images/ask-ai-light.webp#light)
![A question about placing an order, answered beside the page](/images/ask-ai-dark.webp#dark)

Docly makes the button and the chat. The answers come from an AI model, such as Claude or GPT, that you or your readers pay for.

## Choose a way

| | [The reader's own key](#use-the-readers-own-key) | [Docly on your server](#answer-from-your-server) | [Your own endpoint](#use-your-own-endpoint) |
|---|---|---|---|
| Good for | Developers who already have a key | Docs that run in your app | Static sites, or full control |
| Who pays for answers | The reader | You | You |
| Who finds the right pages | Docly | Docly | You |
| Set | `askAiOwnModel` | `askAi` | `askAiEndpoint` |

New to this? Start with the reader's own key. It's one line. You can add it to one of the others, and readers then choose.

## Words you'll meet

| Word | What it means |
|---|---|
| Model | The AI that writes the answer |
| API key | A password for using a model from code. Each use is charged to its owner |
| Endpoint | An address on your server that takes a question and sends back an answer |
| Token | A piece of a word. Models charge for the tokens they read and write |
| System prompt | Your instructions to the model, such as "answer from these docs only" |

## Use the reader's own key

:::steps
### Turn it on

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

### Try it as a reader

1. Open your docs and choose **Ask AI**.
2. Pick Anthropic, OpenAI or a compatible service.
3. Enter the model's name and your API key, then ask a question.
:::

- **Where the key goes:** it stays in the reader's browser, and is sent only to the service they picked.
- **What the model sees:** the pages of your docs that best match the question.

:::note Where readers get a key
From their own account: [Anthropic](https://platform.claude.com) or [OpenAI](https://platform.openai.com). A paid chat subscription is usually separate from API credit.
:::

## Answer from your server

For docs that run in your app: Express, Next.js, another JavaScript server or ASP.NET Core.

Docly finds the pages that match the question and writes the instructions. You write one small function that sends them to your model. The answer appears as it's written.

```mermaid
sequenceDiagram
  participant R as Reader
  participant D as Docly, in your app
  participant F as Your function
  participant M as AI model
  R->>D: Asks a question
  D->>D: Finds the best pages
  D->>F: Instructions, pages and question
  F->>M: The same
  M-->>R: The answer, as it's written
```

:::tabs
@tab JavaScript
```bash
npm install @anthropic-ai/sdk
```

```js title="server.js"
import Anthropic from "@anthropic-ai/sdk";
import { docly } from "@damurka/docly/express";

const client = new Anthropic();   // reads ANTHROPIC_API_KEY

async function* answer({ system, messages, signal }) {
  const stream = client.messages.stream({
    model: "claude-opus-5-6",
    max_tokens: 4000,
    output_config: { effort: "low" },
    system,
    messages,
  }, { signal });
  for await (const event of stream)
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") yield event.delta.text;
}

app.use("/docs", docly({ spec: "/openapi.json", guides: "guides", askAi: { answer } }));
```
@tab C#
`IChatClient` comes from the `Microsoft.Extensions.AI` package. Most AI providers have a library for it.

```csharp title="Program.cs"
using System.Runtime.CompilerServices;
using Docly.AspNetCore;
using Microsoft.Extensions.AI;

app.MapDocly("/docs", o => o.WithGuides("guides").WithAskAi(Answer));

static async IAsyncEnumerable<string> Answer(DoclyQuestion question, [EnumeratorCancellation] CancellationToken stop)
{
    var model = question.HttpContext.RequestServices.GetRequiredService<IChatClient>();
    List<ChatMessage> messages = [new(ChatRole.System, question.System)];
    foreach (var m in question.Messages) messages.Add(new(new ChatRole(m.Role), m.Content));

    await foreach (var piece in model.GetStreamingResponseAsync(messages, cancellationToken: stop))
        yield return piece.Text;
}
```
:::

Any model works. Your function can also return the whole answer at once, as text.

:::warning Add a limit before you publish
Every question costs you money. See [public docs](public-ask-ai.md#limit-docly-on-your-server).
:::

### What your function gets

| JavaScript | C# | What it is |
|---|---|---|
| `system` | `System` | The instructions, with the pages to answer from |
| `messages` | `Messages` | The last few messages, ending with the question |
| `question` | `Question` | What the reader typed |
| `language` | `Language` | The language of the page they're on, such as `fr` |
| `sources` | `Sources` | The pages in the instructions: `title` and `url` |
| `request` | `HttpContext` | The reader's request |
| `signal` | the second value | Stops when the reader leaves, so you don't pay for the rest |

### Add your own rules

:::tabs
@tab JavaScript
```js
askAi: {
  answer,
  instructions: "For billing questions, send readers to support@acme.dev.",
  contextCharacters: 24000,
}
```
@tab C#
```csharp
o.WithAskAi(Answer, ai =>
{
    ai.Instructions = "For billing questions, send readers to support@acme.dev.";
    ai.ContextCharacters = 24_000;
});
```
:::

`contextCharacters` is how much of your docs goes with each question. 24,000 characters is about 6,000 tokens. Less costs less, and more can answer harder questions.

### Tell the assistant more about a page

Add `ai` to a guide's settings. Readers don't see it on the page:

```markdown title="guides/refunds.md"
---
title: Refunds
ai:
  summary: How to give a customer their money back.
  rules:
    - Never promise a date.
  notCovered:
    - Refunds in cash
---
```

The names of the lists are up to you. With `status: draft`, the assistant doesn't get it yet.

### Search your docs from code

The same search, for an assistant or a bot of your own:

:::tabs
@tab JavaScript
```js
import { createSearch } from "@damurka/docly";

const search = createSearch({ spec: false, guides: "guides" });   // the same options as your docs
const pages = await search("How do I get a refund?", { language: "en", budget: 8000 });

console.log(pages[0].title, pages[0].sections[0].text);
```
@tab C#
```csharp
builder.Services.AddDocly();

app.MapGet("/find", async (string q, DoclySearch search, HttpContext http) =>
    await search.SearchAsync(q, http, language: "en", budget: 8_000));
```
:::

It looks for the words of the question, and gives the best parts of your pages. `budget` is the most characters to bring.

## Use your own endpoint

```mermaid
sequenceDiagram
  participant R as Reader
  participant D as Your docs
  participant E as Your endpoint
  participant M as AI model
  R->>D: Asks a question
  D->>E: The question
  E->>M: Your prompt, your docs and the question
  M-->>E: An answer
  E-->>D: Markdown
  D-->>R: Shows the answer
```

The endpoint is there to keep your API key secret. Code in a web page can be read by anyone, so the key can't go there.

This example uses Node.js and Claude. Any other model works too: only the middle part changes.

:::steps
### Get an API key

Create one in the [Claude Console](https://platform.claude.com), and set a monthly spending limit there.

### Save your docs in one file

Docly makes this file for you. It's what the assistant will know:

```bash
curl -o llms-full.txt http://localhost:3000/docs/llms-full.txt
```

On a static site, copy `llms-full.txt` from the folder you built. Save it again when your docs change.

### Write the endpoint

```bash
npm install express @anthropic-ai/sdk
```

```js title="server.js"
import Anthropic from "@anthropic-ai/sdk";
import express from "express";
import { readFileSync } from "node:fs";

const docs = readFileSync("llms-full.txt", "utf8");   // everything the assistant knows
const client = new Anthropic();   // reads ANTHROPIC_API_KEY
const app = express();

app.post("/ai/ask", express.json({ limit: "1mb" }), async (req, res) => {
  const message = await client.messages.create({
    model: "claude-opus-5-6",
    max_tokens: 4000,
    output_config: { effort: "low" },
    system: `Answer questions about Acme from this documentation only. Say so if it isn't there.\n\n${docs}`,
    messages: [{ role: "user", content: String(req.body.question).slice(0, 500) }],
  });
  const answer = message.content.filter((part) => part.type === "text").map((part) => part.text).join("");
  res.json({ answer: answer || "Sorry, I can't help with that." });
});

app.listen(3000);
```

`max_tokens` is the most the model may write. It includes its thinking, so a very low number can leave no room for the answer.

### Give it your key and start it

:::tabs
@tab macOS and Linux
```bash
export ANTHROPIC_API_KEY="your key"
node server.js
```
@tab Windows
```powershell
$env:ANTHROPIC_API_KEY = "your key"
node server.js
```
:::

### Tell Docly where it is

:::tabs
@tab JavaScript
```js
docly({ spec: "/openapi.json", askAiEndpoint: "/ai/ask" });
```
@tab Config file
```json title="docly.config.json"
{ "askAiEndpoint": "https://api.acme.dev/ai/ask" }
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithAskAi("/ai/ask"));
```
:::
:::

:::warning This example is for your own computer
It has no limits, so anyone who finds it can spend your credit. Before others can reach it, use [the version for public docs](public-ask-ai.md).
:::

:::warning Keep the key out of your files
Never put it in `docly.config.json`, in a guide or in Git. If it gets out, delete it in the Console and make another.
:::

### On a static site

GitHub Pages and similar hosts can't run an endpoint. Run it on a host for Node.js or .NET apps, and give Docly its full address. It must also [allow requests from the docs](../api/try-it.md#allow-requests-from-the-docs).

## What Docly sends

A `POST` request with this body:

```json
{
  "question": "How do I list customers?",
  "context": { "label": "Refunds", "url": "/docs/guides/refunds", "markdown": "# Refunds …" },
  "history": [
    { "role": "user", "content": "…" },
    { "role": "assistant", "content": "…" }
  ],
  "api": { "title": "Acme API", "document": "v1" },
  "locale": "en"
}
```

| Field | What it is |
|---|---|
| `question` | What the reader typed |
| `context` | The page or section they asked about, or `null`. A section of the API reference has no `url` |
| `history` | Earlier messages in this chat |
| `api` | The API they're reading about, and its version |
| `locale` | The language they're reading, or `null` when your docs have one |

:::warning Anyone can send anything
All of this comes from the reader's browser, and can be changed on the way. Never put `context` or `history` in the system prompt.
:::

## What to send back

| | Send |
|---|---|
| An answer | JSON `{ "answer": "…" }`, in Markdown |
| An answer as it's written | Streamed `text/plain`, in Markdown |
| A problem | An error status, such as 429, with JSON `{ "error": "Try again in an hour." }`. Readers see your text |

## If it doesn't work

| You see | Check |
|---|---|
| No **Ask AI** button | `askAi`, `askAiEndpoint` or `askAiOwnModel` is set, and the docs were started or built again |
| "404" | The address in `askAiEndpoint` is the one your endpoint uses |
| "Failed to fetch" | The endpoint is running, and [allows requests from the docs](../api/try-it.md#allow-requests-from-the-docs) |
| "401" | The API key is right, and is set where the endpoint runs |
| "500" | The endpoint's log. It says why |
| "The assistant isn't available right now" | Your app's log. It says why your function failed |
| Wrong or old answers | `llms-full.txt` is up to date |

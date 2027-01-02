---
title: AI tools
description: Help ChatGPT, Claude and coding assistants give right answers about your product.
icon: sparkle
order: 7
---

People ask ChatGPT, Claude or their code editor about your product. These tools read your docs to answer. Web pages are full of menus and scripts, so Docly also gives them plain text.

## What do you want?

| I want | Use | Setup |
|---|---|---|
| AI tools to read my docs well | Markdown pages and `llms.txt` | None |
| Readers to ask ChatGPT or Claude about a page | [`openInAi`](#open-pages-in-chatgpt-or-claude) | One line |
| AI tools to stop giving old advice | [`llmsInstructions`](#guide-ai-agents) | One line |
| Coding assistants to do a task the right way | [Skills](#publish-skills) | One line in a guide |
| To say how AI companies may use my docs | [`contentSignal`](#set-terms-for-ai-use) | One line |
| Coding assistants to search my docs while they work | [MCP server](mcp.md) | One line, or none |
| Readers to ask questions inside my docs | [Ask AI](ask-ai.md) | A few steps |
| My own assistant to use my docs | [One file for AI](#give-your-own-assistant-one-file) | One line |

## Ready without any setup

:::facts
- :icon[file] **Any page with `.md` added** The page as Markdown.
- :icon[list] **`llms.txt`** An index for AI tools.
- :icon[book] **`llms-full.txt`** Everything in one file.
- :icon[search] **Facts on each page** Its title, dates and authors, [as JSON-LD](hosting.md#search-engines).
:::

Each page also links to its Markdown and to `llms.txt`, so tools find them without guessing.

See them for this site: [this page as Markdown](/configure/ai-tools.md), [`llms.txt`](/llms.txt) and [`llms-full.txt`](/llms-full.txt).

`llms.txt` is a list of your pages, with what each is about:

```markdown title="llms.txt"
# Acme

> Payments for small shops.

## Get started

- [Install](https://docs.acme.dev/install.md): Add Acme to your app.
- [First payment](https://docs.acme.dev/first-payment.md): Take a test payment.
```

The text after each link is the page's `description`. A good one helps the tool pick the right page.

### Try it yourself

1. Open a guide and choose **Copy for LLM**.
2. Paste it into ChatGPT or Claude.
3. Ask a question about it.

**View as Markdown** shows the same text. An "LLM" is a large language model: the AI behind these tools.

:::tip On a server
A request with `Accept: text/markdown` gets Markdown at the page's usual address.
:::

## Open pages in ChatGPT or Claude

This adds an **Open in…** menu to guides, like the one at the top of this page:

:::tabs
@tab Config file
```json title="docly.config.json"
{ "openInAi": true }
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.OpenInAi = true);
```
:::

It opens the tool with a question about the page already written. Readers use their own account, so it costs you nothing. The tool must be able to reach the page, so it works for public docs only.

## Guide AI agents

AI tools often learned about your product long ago. Tell them what changed, at the top of `llms.txt`:

:::tabs
@tab Config file
```json title="docly.config.json"
{ "llmsInstructions": "Use `POST /v2/payments`. `/v1/charges` is deprecated." }
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithLlmsInstructions("Use `POST /v2/payments`. `/v1/charges` is deprecated."));
```
:::

Good advice is short and exact:

- Which version to use, and which to avoid
- The package to install, by its exact name
- A mistake people often make

## Publish skills

A skill is a guide that an AI agent, such as a coding assistant, follows to do a task. Say when to use it, in the guide's settings:

```markdown title="guides/take-a-payment.md"
---
title: Take a payment
skill: Use when adding payments to an app.
---

1. Install the package …
```

Docly then publishes the guide as a skill. The best skills are steps with complete code.

All your skills are listed at `.well-known/agent-skills/index.json`, as the [Agent Skills discovery draft](https://github.com/cloudflare/agent-skills-discovery-rfc) says:

```json title=".well-known/agent-skills/index.json"
{
  "$schema": "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
  "skills": [
    {
      "name": "take-a-payment",
      "type": "skill-md",
      "description": "Use when adding payments to an app.",
      "url": "https://docs.acme.dev/.well-known/agent-skills/take-a-payment/SKILL.md",
      "digest": "sha256:9f86d081…"
    }
  ]
}
```

:::note Docs in a folder, such as `/docs`
The list is then at `/docs/.well-known/agent-skills/index.json`. Agents look at the start of your domain, so redirect `/.well-known/agent-skills/index.json` to it.
:::

The older address, `.well-known/skills/index.json`, works too.

## Give your own assistant one file

`ai/corpus.json` has every page, in every language, split at its headings. Use it when you build an assistant or a search of your own:

:::tabs
@tab Config file
```json title="docly.config.json"
{ "corpus": { "fields": ["topics"] } }
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithCorpus("topics"));
```
:::

```json title="ai/corpus.json"
{
  "version": "5445ab87c2e8147d",
  "site": "https://docs.acme.dev",
  "defaultLang": "en",
  "pages": [
    {
      "url": "https://docs.acme.dev/refunds",
      "lang": "en",
      "title": "Refunds",
      "slug": "refunds",
      "kind": "guide",
      "frontmatter": { "topics": ["money"] },
      "sections": [
        { "anchor": "ask-for-a-refund", "heading": "Ask for a refund", "text": "…" }
      ]
    }
  ]
}
```

- **A link to a section** is `url`, then `#` and `anchor`.
- **`version`** changes when a page does.
- **`fields`** are the guide settings to include. Leave it out, with `"corpus": true`, to include none.
- **[`ai` notes](ask-ai.md#tell-the-assistant-more-about-a-page)** are included too. A translation without its own gets those of the page it translates.
- **`translationOf`** is the address of the page that a translation comes from.
- **Hidden pages** aren't in it.

:::warning Anyone who can open your docs can get this file
Don't put anything private in `ai` notes or in the fields you name.
:::

You don't need this file for [Ask AI on your server](ask-ai.md#answer-from-your-server). Docly searches the same text by itself.

## Set terms for AI use

Add a line to `robots.txt`, the file that tells robots what they may do:

:::tabs
@tab Config file
```json title="docly.config.json"
{ "contentSignal": "ai-train=no, search=yes, ai-input=yes" }
```
@tab C#
```csharp
app.MapDocly("/", o => o.WithContentSignal("ai-train=no, search=yes, ai-input=yes"));
```
:::

| Signal | `yes` lets them |
|---|---|
| `ai-train` | Train AI models on your docs |
| `search` | Show your docs in search results |
| `ai-input` | Use your docs to answer a question |

- It's a request, not a lock. Keep private pages behind a sign-in.
- It works when the docs are at the root of the site.

---
title: AI tools
description: Make your documentation easy for AI tools to read.
icon: sparkle
order: 7
---

## Ready without any setup

:::facts
- :icon[file] **Any page with `.md` added** The page as Markdown.
- :icon[list] **`llms.txt`** An index for AI tools.
- :icon[book] **`llms-full.txt`** Everything in one file.
:::

Try it: [this page as Markdown](/configure/ai-tools.md) and [this site's `llms.txt`](/llms.txt).

Readers also get **Copy for LLM** and **View as Markdown** buttons.

:::tip On a server
A request with `Accept: text/markdown` gets Markdown at the page's usual address.
:::

## Open pages in ChatGPT or Claude

Set `openInAi` to `true`. Guides then get an **Open in…** menu, like the one at the top of this page.

## Guide AI agents

Add your own advice to `llms.txt`:

```json
{ "llmsInstructions": "Use `POST /v2/payments`. `/v1/charges` is deprecated." }
```

## Publish skills

Turn a guide into an agent skill by saying when to use it:

```markdown
---
title: Take a payment
skill: Use when adding payments to an app.
---
```

Skills are listed at `.well-known/skills/index.json`.

## Set terms for AI use

Add a line to `robots.txt`:

```json
{ "contentSignal": "ai-train=no, search=yes, ai-input=yes" }
```

This works when the docs are at the root of the site.

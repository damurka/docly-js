---
title: AI tools
description: Make your documentation easy for AI tools to read.
order: 7
---

These work without any setup:

| Address | Content |
|---|---|
| Any page with `.md` added | The page as Markdown |
| `llms.txt` | An index for AI tools |
| `llms-full.txt` | Everything in one file |

Pages also have **Copy for LLM** and **View as Markdown** buttons. When Docly runs on a server, a request with `Accept: text/markdown` gets Markdown at the page's usual address.

## Guide AI agents

`llmsInstructions` adds your guidance to `llms.txt`:

```json
{ "llmsInstructions": "Use `POST /v2/payments`. `/v1/charges` is deprecated." }
```

## Publish skills

Add `skill` to a guide's front matter to publish it as an agent skill. Say when to use it:

```markdown
---
title: Take a payment
skill: Use when adding payments to an app.
---
```

Skills are listed at `.well-known/skills/index.json`.

## Set terms for AI use

`contentSignal` adds a line to `robots.txt`, when the docs are at the root of the site:

```json
{ "contentSignal": "ai-train=no, search=yes, ai-input=yes" }
```

## Open in ChatGPT or Claude

Set `openInAi` to `true` to add these links to guide pages. This site uses them.

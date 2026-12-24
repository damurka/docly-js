---
title: Glossary, walkthroughs and landing pages
sidebar_label: More page features
description: Definitions on hover, code walkthroughs, banners and section cards.
icon: layout
order: 2
---

Go further with definitions, code tours, banners and automatic cards.

## Glossary

Explain a term once, and show it on hover everywhere.

:::steps
### Write the definitions

Set `glossary: true` on one guide. Each `##` heading is a term:

```markdown
---
title: Glossary
glossary: true
---

## Webhook
A request your server receives when something happens.
```

### Use a term

Write `[[webhook]]` in any guide. To show other words, write `[[webhook|webhooks]]`.
:::

## Walkthroughs

Explain code step by step. The lines for each step are highlighted as the reader scrolls.

:::example
:::walkthrough
@file server.js
```js
import express from "express";
const app = express();
app.get("/", (req, res) => res.send("Hello"));
app.listen(3000);
```
@step Create the app {server.js:1-2}
Import Express and create an app.
@step Answer a request {server.js:3}
Send some text back.
:::
:::

## Banners

Put text on the left, and a picture or diagram on the right:

:::example
:::hero Explore the Bookshop API
See what Docly makes from an OpenAPI document.

[Open the example](/example/)

![The Bookshop API's reference](/images/reference-light.png#light)
![The Bookshop API's reference](/images/reference-dark.png#dark)
:::
:::

## Facts

Short statements side by side, each with an optional [icon](icons.md):

:::example
:::facts
- :icon[bolt] **Fast** Every page is rendered ahead.
- :icon[lock] **Private** Nothing is sent anywhere.
- :icon[globe] **Anywhere** Host the files where you like.
:::
:::

## Section cards

Add a card for every tab. The words come from each tab's first page:

:::example
:::sections
:::
:::

## See also

List related pages at the top of a guide:

```markdown
---
title: Webhooks
related:
  - events.md
  - "[Status page](https://status.acme.dev)"
---
```

## Heading links

Every heading has an address, following GitHub's rules. To choose your own, add it at the end:

```markdown
## Set up [#setup]
```

## Images

:::steps
### Choose a folder

Set `publicDir` to it (`PublicPath` in .NET).

### Add the picture

For example, save it as `images/checkout.png` in that folder.

### Show it

```markdown
![The checkout page](/images/checkout.png)
```
:::

## HTML

HTML in guides is shown as text. To use HTML blocks, set `allowHtml` to `true`.

- **Your own title:** on a `landing` page, a `<h1>` in your HTML replaces Docly's title.
- **Search and AI tools:** they get your HTML as plain Markdown.

:::warning
Only do this for guides you trust.
:::

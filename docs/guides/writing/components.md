---
title: Glossary, walkthroughs and landing pages
sidebar_label: More page features
description: Definitions on hover, code walkthroughs, banners and section cards.
order: 2
---

## Glossary

Set `glossary: true` in one guide's front matter. Each `##` heading is a term, and the paragraph under it is the definition:

```markdown
---
title: Glossary
glossary: true
---

## Webhook
A request your server receives when something happens.
```

Write `[[webhook]]` in any guide to show the definition on hover. To change the words shown, use `[[webhook|webhooks]]`.

## Walkthroughs

A walkthrough puts steps on the left and files on the right. The lines for each step are highlighted as the reader scrolls.

````markdown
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
````

## Banners

`hero` makes a banner with text on the left and an image or diagram on the right:

```markdown
:::hero Accept payments
Take one-off and recurring payments.

[Learn more](payments/index.md)

![The checkout page](/images/checkout.png)
:::
```

## Section cards

`sections` adds a card for every tab, using its title and description:

```markdown
:::sections
:::
```

## See also

List related pages in front matter:

```markdown
---
title: Webhooks
related:
  - events.md
  - "[Status page](https://status.acme.dev)"
---
```

## Heading links

Heading addresses follow GitHub's rules. To choose one, add it after the heading: `## Set up [#setup]`.

## Images and HTML

Put images in a folder and set `publicDir` (`PublicPath` in .NET) to it. A file at `images/checkout.png` in that folder is served at `/images/checkout.png` below the docs.

HTML in guides is shown as text. Set `allowHtml` to `true` to use HTML blocks, but only for guides you trust.

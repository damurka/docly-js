---
title: Page templates
description: Pages to copy and fill in, for when you don't know what to write.
icon: file
order: 0.5
---

Not sure where to begin? Most projects need these four pages. Copy one, and replace the words with your own.

| A reader thinks | Give them |
|---|---|
| "What is this, and is it for me?" | [A home page](#home-page) |
| "How do I start?" | [A first steps page](#first-steps) |
| "How do I do this one thing?" | [A how-to page](#how-to) |
| "Why doesn't it work?" | [A problems page](#problems) |

## Home page

Say what it is in one sentence, then show it.

````markdown title="guides/index.md"
---
title: Acme
description: Acme sends invoices from your own app.
---

:::hero Send invoices from **your own app**
Acme makes the invoice, sends it, and tells you when it's paid.

:::buttons
- [Get started](get-started/index.md)
:::
:::

:::facts
- :icon[bolt] **Quick** Your first invoice in five minutes.
- :icon[globe] **Anywhere** Works in 40 countries.
- :icon[heart] **Free to try** 50 invoices a month.
:::
````

## First steps

Take the reader to one result they can see. Leave the choices for later.

````markdown title="guides/get-started/index.md"
---
title: Get started
description: Send your first invoice in five minutes.
---

You need an Acme account and Node.js 20.

::::steps
### Install it

```bash
npm install acme
```

### Send an invoice

```js title="invoice.js"
await acme.invoices.send({ to: "ada@example.com", amount: 20 });
```

### Check that it worked

Open your dashboard. The invoice is at the top of the list.
::::

## Next

- [Send a reminder](../how-to/reminders.md)
````

## How-to

Name the page after the task. Give the steps, and nothing else.

````markdown title="guides/how-to/reminders.md"
---
title: Send a reminder
description: Remind a customer about an invoice that isn't paid.
---

Reminders go out at 9 in the morning, in the customer's own time.

```js
await acme.reminders.create({ invoice: "inv_123", days: 7 });
```

| Setting | What it does |
|---|---|
| `invoice` | The invoice to remind about |
| `days` | How many days after it was due |

:::tip
To stop reminders, set `days` to `0`.
:::
````

## Problems

Use the words of the error as headings, so search finds them.

````markdown title="guides/get-started/problems.md"
---
title: When something goes wrong
description: Answers to the problems people meet most.
---

## "Invalid key"

The key is for the other mode. Test keys start with `test_`.

## The invoice didn't arrive

1. Check the address in the dashboard.
2. Ask the customer to look in their spam folder.

## Still stuck?

[Ask us](https://acme.example/help). Include what you ran, and what you saw.
````

## Write it well

- **Start with what the reader gets**, not with how it works inside.
- **Show, then explain.** Put the sample first, and its details after it.
- **Use short sentences**, and one idea in each.
- **Run every sample** before you publish it.
- **Give each page a `description`.** It's on cards, in search engines and in `llms.txt`.

## Next

:::cards
- [Markdown features](markdown.md): The blocks used on these pages.
- [Write guides](index.md): Folders, tabs and page settings.
:::

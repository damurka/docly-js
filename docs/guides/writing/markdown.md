---
title: Markdown features
description: Callouts, steps, tabs, cards, diagrams and maths.
icon: file
order: 1
---

Docly follows [CommonMark](https://commonmark.org), the Markdown standard, with GitHub's tables, task lists and ~~strikethrough~~. Pages you wrote for another tool should look the same here.

Add any of the blocks below. The examples show the result first, with the Markdown under it.

## Callouts

:::example
:::tip
Use a test key while you build.
:::

:::warning Keep your key secret
Never put your secret key in client code.
:::

:::danger This can't be undone
Deleting a project also deletes its data.
:::
:::

The title is optional. The kinds are:

- `note`, `info` and `tip`
- `important`, `warning` and `caution`
- `danger`

### GitHub's form

This works too, so a README reads well in both places. A title is optional, as in Obsidian:

:::example
> [!TIP]
> Use a test key while you build.

> [!NOTE] Where keys live
> In the dashboard, under Developers.
:::

## Steps

:::example
:::steps
### Create a key
Open the dashboard.
### Send a request
Use the key as a bearer token.
:::
:::

## Tabs

:::example
:::tabs
@tab npm
```bash
npm install @damurka/docly
```
@tab pnpm
```bash
pnpm add @damurka/docly
```
:::
:::

- Tabs with the same label switch together.
- The reader's choice is remembered.
- To open another tab first, write `@tab:active`.

## Cards and buttons

:::example
:::cards
- [Install](../get-started/index.md): Add Docly to your project.
- :icon[heart] [Themes](../configure/themes.md): Make it yours.
:::

:::buttons
- [Get started](../get-started/index.md)
- [Options](../configure/options.md)
:::
:::

A card shows the [icon](icons.md) of the guide it links to. To choose another, write `:icon[name]` before the link.

## Code and its result

Put `@result` between the code and what it gives:

:::example
:::result
```r
heights <- c(162, 171, 168, 180, 175)
mean(heights)
```
@result
```
[1] 171.2
```
:::
:::

## What a command prints

Mark it as `output`. Straight after the code, the two become one block:

:::example
```r
mean(c(4, 6, 8))
```

```output
[1] 6
```
:::

It has no line numbers and no copy button, so readers copy only the code.

For a picture or a table, use an `:::output` block:

:::example
```r
table(mtcars$cyl)
```

:::output
| 4 | 6 | 8 |
|---|---|---|
| 11 | 7 | 14 |
:::
:::

In R packages, Docly does this for you, for text, plots and tables.

## File names on code

Put the name after the language, as `title`:

:::example
```js title="server.js"
app.listen(3000);
```
:::

## Collapsible sections

:::example
:::details Why is my key refused?
Test keys only work with the test address.
:::
:::details Can I use two keys at once?
Yes. Delete the old one when nothing uses it.
:::
:::

## Videos

Give a title, then the video's address. A picture to show first is optional:

```markdown
:::video How to take a payment
https://www.youtube.com/watch?v=aqz-KE-bpKQ
![The first screen](/images/payment.png)
:::
```

- **YouTube and Vimeo:** the player loads only when the reader starts it. Until then, those sites learn nothing about your readers.
- **Your own file**, such as `/videos/payment.mp4`, plays in the page.
- **In the PDF book and for AI tools**, it's a link.

## Diagrams

Write [Mermaid](https://mermaid.js.org) in a `mermaid` code block:

:::example
```mermaid
flowchart LR
  A[Write] --> B[Build] --> C[Publish]
```
:::

:::note Where Mermaid comes from
It loads from jsDelivr, and only on pages with a diagram. To use your own copy, set `mermaidUrl`.
:::

## Maths

Write TeX between dollar signs. Use two for a formula on its own line.

:::example
The mean of $n$ values:

$$\bar{x} = \frac{1}{n} \sum_{i=1}^{n} x_i$$
:::

## Footnotes

:::example
Webhooks are retried for three days.[^retries]

[^retries]: With a longer wait each time.
:::

The notes are listed at the end of the page, wherever you write them.

## Badges

:::example
Webhooks :badge[Beta] replace polling :badge[Deprecated] from version 2 :badge[New].
:::

## Pictures for light and dark

End an image's address with `#light` or `#dark` to show it in that theme only:

```markdown
![The dashboard](/images/dashboard-light.png#light)
![The dashboard](/images/dashboard-dark.png#dark)
```

## Blocks inside blocks

Give the outer block more colons, so it's clear which one ends where:

```markdown
::::steps
### Create a key
:::tip
Use a test key while you build.
:::
### Send a request
::::
```

The same number of colons works too, when each block has its own closing line.

## Coming from another tool

These spellings work as they are:

| Tool | Works in Docly |
|---|---|
| GitHub | `> [!TIP]`, task lists, footnotes |
| VitePress | `::: tip Title`, `::: details Title`, `<!--@include: ./file.md-->` |
| VuePress | `:::tabs` with `@tab` |
| Docusaurus | `:::note[Title]`, `## Heading {#id}` |

:::note One difference
`[[word]]` shows a [glossary](components.md#glossary) definition. In a wiki it links to a page.
:::

## Live examples

Show a block and its Markdown together, as this page does:

````markdown
:::example
:::tip
Use a test key while you build.
:::
:::
````

## Links

| Write | Links to |
|---|---|
| `[Install](../get-started/index.md)` | Another guide |
| `[Create a customer](api:createCustomer)` | An API operation, by its `operationId` |
| `[The Customer object](schema:Customer)` | An object in the API reference |

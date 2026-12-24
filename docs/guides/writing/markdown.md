---
title: Markdown features
description: Callouts, steps, tabs, cards, diagrams and maths.
icon: file
order: 1
---

Write in GitHub-style Markdown, then add any of the blocks below. The examples show the result first, with the Markdown under it.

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

This works too, so a README reads well in both places:

:::example
> [!TIP]
> Use a test key while you build.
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

## Collapsible sections

:::example
:::details Why is my key refused?
Test keys only work with the test address.
:::
:::details Can I use two keys at once?
Yes. Delete the old one when nothing uses it.
:::
:::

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

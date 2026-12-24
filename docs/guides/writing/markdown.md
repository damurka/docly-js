---
title: Markdown features
description: Callouts, steps, tabs, cards, diagrams and maths.
order: 1
---

Guides use GitHub-style Markdown, with tables and task lists, plus the blocks below.

## Callouts

```markdown
:::warning Keep your key secret
Never put your secret key in client code.
:::
```

:::warning Keep your key secret
Never put your secret key in client code.
:::

The kinds are `note`, `info`, `tip`, `important`, `warning`, `caution` and `danger`. The title is optional.

## Steps

```markdown
:::steps
### Create a key
Open the dashboard.
### Send a request
Use the key as a bearer token.
:::
```

:::steps
### Create a key
Open the dashboard.
### Send a request
Use the key as a bearer token.
:::

## Tabs

````markdown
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
````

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

Tabs with the same label switch together, and the reader's choice is remembered.

## Cards and buttons

```markdown
:::cards
- [Install](../get-started/index.md): Add Docly to your project.
- [Options](../configure/options.md): Everything you can change.
:::

:::buttons
- [Get started](../get-started/index.md)
- [Options](../configure/options.md)
:::
```

:::cards
- [Install](../get-started/index.md): Add Docly to your project.
- [Options](../configure/options.md): Everything you can change.
:::

## Diagrams

A `mermaid` code block is drawn as a diagram:

```mermaid
flowchart LR
  A[Write] --> B[Build] --> C[Publish]
```

Mermaid loads from jsDelivr, only on pages that have a diagram. Set `mermaidUrl` to use your own copy.

## Maths

Write TeX between dollar signs: `$E = mc^2$` gives $E = mc^2$. Use `$$` for a formula on its own line:

$$\bar{x} = \frac{1}{n} \sum_{i=1}^{n} x_i$$

## Badges

`:badge[Beta]` gives :badge[Beta] and `:badge[Deprecated]` gives :badge[Deprecated].

## Links

| Write | Links to |
|---|---|
| `[Install](../get-started/index.md)` | Another guide |
| `[Create a customer](api:createCustomer)` | An API operation, by its `operationId` |
| `[The Customer object](schema:Customer)` | An object in the API reference |

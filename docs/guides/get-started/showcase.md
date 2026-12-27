---
title: Showcase
description: Real sites made with Docly, and how each one got its look.
icon: palette
order: 7
---

These sites use Docly for their pages, menus and search. The look is their own.

## Jovian

[Jovian](https://jovian.damurka.com) is a library that runs R, Python and Stata inside an app. Its colours are the bands of the planet Jupiter.

![The home page of Jovian, with a drawing of Jupiter and its moons on a dark banner](/images/jovian-home-light.webp#light)
![The home page of Jovian, with a drawing of Jupiter and its moons on a dark banner](/images/jovian-home-dark.webp#dark)

:::facts
- **What it's made from** Markdown files, and a changelog
- **How it's built** Plain files, on GitHub Pages
- **Its own look** One CSS file, four fonts and a drawing
:::

Guides have the same colours and fonts as the home page, diagrams too:

![A Jovian guide, with the menu on the left and a diagram in the site's own colours](/images/jovian-guide-light.webp#light)
![A Jovian guide, with the menu on the left and a diagram in the site's own colours](/images/jovian-guide-dark.webp#dark)

### How it got its look

Most of it comes from a few variables. This is a short part of Jovian's CSS:

```css title="theme.css"
:root {
  /* fonts */
  --font: Source, "Segoe UI", system-ui, sans-serif;
  --display: Bricolage, Source, "Segoe UI", sans-serif;

  /* colours */
  --accent: #ad3f19;
  --bg-subtle: #f9f6f3;
  --text: #241d2d;

  /* the banner on the home page */
  --hero-bg: #171120;
  --hero-text: #f3ecf4;
}

:root[data-theme="dark"] {
  --accent: #f4a56c;
  --bg: #131019;
  --text: #eee8f0;
}
```

To do the same on your site, [change the colours and fonts](../configure/themes.md).

[Visit Jovian's site](https://jovian.damurka.com) · [See its code on GitHub](https://github.com/damurka/jovian/tree/main/site)

## R packages

Four R packages have a look of their own too, each with its CSS. [See the showcase of Docly for R](https://docly-r.damurka.com/showcase/)

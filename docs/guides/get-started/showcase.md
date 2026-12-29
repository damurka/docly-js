---
title: Showcase
description: Real sites made with Docly, and how each one got its look.
icon: palette
order: 7
---

These sites use Docly for their pages, menus and search.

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

## Nuncio

[Nuncio](https://nuncio.damurka.com) is a library that sends messages inside a .NET app, and saves them until they're delivered. Its site has no CSS of its own.

![The home page of Nuncio, with a drawing of how a message travels](/images/nuncio-home-light.webp#light)
![The home page of Nuncio, with a drawing of how a message travels](/images/nuncio-home-dark.webp#dark)

:::facts
- **What it's made from** Markdown files
- **How it's built** Plain files, on GitHub Pages
- **Its own look** A theme that comes with Docly, a logo and a drawing
:::

![A Nuncio guide, with the menu on the left](/images/nuncio-guide-light.webp#light)
![A Nuncio guide, with the menu on the left](/images/nuncio-guide-dark.webp#dark)

### All of its settings

```json title="docly.config.json"
{
  "title": "Nuncio",
  "spec": false,
  "guides": "guides",
  "guidesRoute": "",
  "publicDir": "public",
  "logoUrl": "/logo.svg",
  "faviconUrl": "/favicon.svg",
  "themePreset": "ocean",
  "headerLinks": [
    { "text": "GitHub", "url": "https://github.com/damurka/nuncio", "icon": "github" },
    { "text": "NuGet", "url": "https://www.nuget.org/profiles/damurka", "icon": "nuget" }
  ]
}
```

For a site like this, [start with Markdown files](static-site.md).

[Visit Nuncio's site](https://nuncio.damurka.com) · [See its code on GitHub](https://github.com/damurka/nuncio/tree/main/docs)

## R packages

Four R packages have a look of their own too, each with its CSS. [See the showcase of Docly for R](https://docly-r.damurka.com/showcase/)

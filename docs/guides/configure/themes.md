---
title: Themes
description: Change the colours, logo and styles.
icon: palette
order: 3
---

Start with one of seven themes, then make it your own. Each has a light and a dark version.

:::tabs
@tab default
![The default theme: white with indigo](/images/theme-default-light.png#light)
![The default theme: white with indigo](/images/theme-default-dark.png#dark)
@tab purple
![The purple theme: lavender and violet](/images/theme-purple-light.png#light)
![The purple theme: lavender and violet](/images/theme-purple-dark.png#dark)
@tab ocean
![The ocean theme: cool blues](/images/theme-ocean-light.png#light)
![The ocean theme: cool blues](/images/theme-ocean-dark.png#dark)
@tab forest
![The forest theme: soft greens](/images/theme-forest-light.png#light)
![The forest theme: soft greens](/images/theme-forest-dark.png#dark)
@tab solarized
![The solarized theme: the solarized colours](/images/theme-solarized-light.png#light)
![The solarized theme: the solarized colours](/images/theme-solarized-dark.png#dark)
@tab sunset
![The sunset theme: warm oranges](/images/theme-sunset-light.png#light)
![The sunset theme: warm oranges](/images/theme-sunset-dark.png#dark)
@tab mono
![The mono theme: black and white](/images/theme-mono-light.png#light)
![The mono theme: black and white](/images/theme-mono-dark.png#dark)
:::

:::tip
Use the light and dark switch to see them both ways. On small screens, it is in the menu.
:::

## Choose one

:::tabs
@tab Config file
```json title="docly.config.json"
{
  "themePreset": "ocean",
  "accentColor": "#0f766e",
  "logoUrl": "/logo.svg"
}
```
@tab C#
```csharp
app.MapDocly("/docs", o =>
{
    o.WithThemePreset("ocean").WithAccentColor("#0f766e");
    o.LogoUrl = "/logo.svg";
});
```
:::

- **Light or dark first:** set `theme` to `light`, `dark` or `system`.
- **Browser tab:** it shows your logo. Set `faviconUrl` for another picture.

## Make it your own

This site's look comes from one CSS file. Here's how to write yours.

:::steps
### Point Docly at the file

```json title="docly.config.json"
{
  "logoUrl": "/logo.svg",
  "customCss": "theme.css",
  "publicDir": "public"
}
```

:::note In code
`customCss` (`CustomCss` in .NET) takes the CSS itself, not a file.
:::

### Set your colours and fonts

These are some of the ones this site sets:

```css
@font-face {
  font-family: Hyperlegible;
  src: url(/fonts/hyperlegible.woff2) format("woff2");
  font-weight: 200 800;
}

:root {
  --font: Hyperlegible, sans-serif;
  --accent: #1f3fd6;
  --bg-subtle: #f4f6fc;
  --text: #10162f;
  --text-muted: #4b5472;
  --border: #dde2f0;
}

:root[data-theme="dark"] {
  --accent: #8fa4ff;
  --bg: #0b1020;
  --text: #e9ecf8;
}
```

### Check both themes

Text needs a contrast of at least 4.5 to 1 with what's behind it.
:::

### Variables you can set

| Variable | Sets |
|---|---|
| `--accent`, `--accent-text` | Buttons and highlights, and the text on them |
| `--link` | Links and the current page |
| `--bg`, `--bg-subtle`, `--bg-hover` | The page, panels and hovered items |
| `--band` | The header |
| `--text`, `--text-muted`, `--text-faint` | Text, from strongest to lightest |
| `--border` | Lines and boxes |
| `--code-bg`, `--code-text` | Code blocks |
| `--font`, `--display`, `--mono` | Text, headings and code |

### Set the colours of diagrams

Diagrams follow your theme. To choose their colours yourself, set any of these:

```css
:root {
  --diagram-fill: #fff6ec;
  --diagram-border: #c98a5e;
  --diagram-line: #857c8e;
}
```

| Variable | Sets |
|---|---|
| `--diagram-fill`, `--diagram-border` | Boxes |
| `--diagram-line` | Arrows |
| `--diagram-text`, `--diagram-label` | Text in boxes and on arrows |
| `--diagram-group`, `--diagram-group-border` | The area around a group |
| `--diagram-note`, `--diagram-note-border` | Notes in sequence diagrams |
| `--diagram-green`, `--diagram-green-border` | Boxes marked `:::green`. Also `blue`, `yellow`, `purple`, `red` and `white` |

### Class names you can use

These names stay the same from one version to the next, so your CSS keeps working. Others can change.

| Part | Class names |
|---|---|
| Header | `.header`, `.brand`, `.subnav`, `.subnav-tab` |
| Sidebar | `.sidebar`, `.nav-heading`, `.nav-link` |
| Menu on small screens | `.menu-btn`, `.menu-page` |
| Page | `.main-guide`, `.guide-layout`, `.guide`, `.guide-body`, `.landing`, `.lead` |
| Around the text | `.breadcrumbs`, `.page-actions`, `.toc`, `.toc-title`, `.toc-list`, `.pager`, `.page-footer` |
| Blocks | `.md`, `.hero`, `.cards`, `.card`, `.callout`, `.diagram` |
| Code | `.code-card`, `.code-inline`, `.code-head`, `.code-body` |

### Style the banner

This site's home page adds:

```css
.hero.hero-top::before { inset: 0 -50vw; background: #1f3fd6; }
.hero-top h1 { color: #fff; }
.hero-top h1 strong { background: #ffe14d; color: #10162f; }
```

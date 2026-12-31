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

### Set three colours

```css title="theme.css"
:root {
  --accent: #1f3fd6;
  --bg: #ffffff;
  --text: #10162f;
}
```

That's a whole theme. Docly works out the rest from these: panels, lines, lighter text, code, the text on buttons and the dark theme.

### Look at both themes

Use the light and dark switch. To choose a dark colour yourself, set it here:

```css title="theme.css"
:root[data-theme="dark"] {
  --bg: #0b1020;
}
```
:::

Docly serves your CSS as a file, `_assets/site.css`. Start the addresses in it with `/`, such as `url(/images/back.png)`.

## Use your own font

```css
@font-face {
  font-family: Hyperlegible;
  src: url(/fonts/hyperlegible.woff2) format("woff2");
  font-weight: 200 800;
}

:root {
  --font: Hyperlegible, sans-serif;
}
```

`--display` sets another font for headings, and `--mono` for code.

## Style the banner

These are for a [`:::hero`](/writing/components) that opens a full-width page. This site's home page sets:

```css
:root {
  --hero-bg: #1f3fd6;
  --hero-text: #ffffff;
  --hero-link: #ffffff;
  --hero-button: #ffe14d;
  --hero-button-text: #10162f;
}
```

| Variable | Sets |
|---|---|
| `--hero-bg` | What's behind the banner: a colour, gradient or picture |
| `--hero-text` | Its title and text |
| `--hero-link` | Its links and its other buttons |
| `--hero-button`, `--hero-button-text` | Its main button |
| `--hero-size` | The size of its title |

## Write your own rules

Your rules win over Docly's, however short they are:

```css
.card { border-radius: 0; }
.guide h1 { letter-spacing: 0; }
```

A short rule reaches everything it names. `a { color: green; }` colours the text of buttons too.

## All the settings

### Sizes

| Variable | Sets | Without it |
|---|---|---|
| `--text-size` | The text of guides | `16px` |
| `--h1-size` | A page's title. Smaller on phones | `34px` |
| `--h2-size`, `--h3-size` | Headings in guides | `24px`, `18px` |
| `--home-h2-size` | Headings on the home page and other full-width pages. Smaller on phones | `30px` |
| `--heading-weight` | How bold headings are | `700` |
| `--brand-size` | The site's name in the header | `17px` |

### Colours

Docly works these out. Set one to choose it yourself, once for each theme: a light colour isn't used in the dark one.

| Variable | Sets |
|---|---|
| `--accent-text` | Text on buttons: black or white, whichever can be read |
| `--link` | Links and the current page |
| `--bg-subtle`, `--bg-hover` | Panels and hovered items |
| `--band` | The header |
| `--text-muted`, `--text-faint` | Lighter text |
| `--border` | Lines and boxes |
| `--code-bg`, `--code-text` | Code blocks |

Text needs a contrast of at least 4.5 to 1 with what's behind it.

### Diagrams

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

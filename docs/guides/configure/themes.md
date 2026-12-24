---
title: Themes
description: Change the colours, logo and styles.
order: 3
---

Each preset has a light and a dark version. Readers can switch between them, and `theme` sets which shows first.

| `themePreset` | Look |
|---|---|
| `default` | White with indigo |
| `purple` | Lavender and violet |
| `ocean` | Cool blues |
| `forest` | Soft greens |
| `solarized` | The Solarized colours |
| `sunset` | Warm oranges |
| `mono` | Black and white |

```json
{ "themePreset": "ocean", "accentColor": "#0f766e", "logoUrl": "/logo.svg" }
```

In .NET, use `WithThemePreset`, `WithAccentColor` and `LogoUrl`.

For anything else, `customCss` is added after Docly's own styles:

```css
:root { --font: "Inter", sans-serif; }
:root[data-theme="dark"] { --bg: #000; }
```

---
title: Configure Docly
tab: Configure
description: Options, themes, analytics, accounts and AI features.
icon: sliders
order: 4
---

:::hero Make it yours
Change the colours, add your links and choose what readers can do. Every option is optional.

[Start with a theme](themes.md)

![A reference with the ocean theme](/images/theme-ocean-light.png#light)
![A reference with the ocean theme](/images/theme-ocean-dark.png#dark)
:::

## Set an option

:::tabs
@tab JavaScript
```js
docly({ title: "Acme API", themePreset: "ocean" });
```
@tab Config file
```json title="docly.config.json"
{ "title": "Acme API", "themePreset": "ocean" }
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithTitle("Acme API").WithThemePreset("ocean"));
```
:::

In these pages, samples called `docly.config.json` go in your config file. New to it? [See how to use one](../get-started/static-site.md#use-a-config-file).

## Look up an option

:::cards
- [JavaScript options](options.md): For npm and the command line.
- [.NET options](options-dotnet.md): For ASP.NET Core.
:::

## Change how it looks

:::cards
- [Themes](themes.md): Colours, logo and your own CSS.
- [Header and links](header.md): Buttons, menus and sign-in links.
- [What readers can do](readers.md): Shortcuts, and what you can turn off.
:::

## Learn from your readers

:::cards
- [Analytics](analytics.md): Count visits.
- [Feedback](feedback.md): Ask if a page was helpful.
- [Personalisation](personalisation.md): Show readers their own keys.
- [Edit links and dates](edit-links.md): Let readers suggest a change.
:::

## Add AI features

:::cards
- [AI tools](ai-tools.md): Markdown pages and `llms.txt`.
- [Ask AI](ask-ai.md): Answer readers' questions.
- [Public Ask AI](public-ask-ai.md): Limits for docs anyone can read.
:::

## Go live

:::cards
- [Hosting and caching](hosting.md): Addresses, caching and search engines.
- [Security policy](security-policy.md): Use Docly with a strict Content-Security-Policy.
- [GitHub Pages](../get-started/github-pages.md): Publish on every push.
:::

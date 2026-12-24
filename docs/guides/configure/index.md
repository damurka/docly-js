---
title: Configure Docly
tab: Configure
description: Options, themes, analytics, accounts and AI features.
icon: sliders
order: 4
---

Every option is optional, and nearly all work in both npm and .NET.

## Set an option

:::tabs
@tab JavaScript
```js
docly({ title: "Acme API", themePreset: "ocean" });
```
@tab Config file
```json
{ "title": "Acme API", "themePreset": "ocean" }
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithTitle("Acme API").WithThemePreset("ocean"));
```
:::

New to config files? [See how to use one](../get-started/static-site.md#use-a-config-file).

## Look up an option

:::cards
- [JavaScript options](options.md): For npm and the command line.
- [.NET options](options-dotnet.md): For ASP.NET Core.
:::

## Change how it looks

:::cards
- [Themes](themes.md): Colours, logo and your own CSS.
- [Header and links](header.md): Buttons, menus and sign-in links.
:::

## Learn from your readers

:::cards
- [Analytics](analytics.md): Count visits.
- [Feedback](feedback.md): Ask if a page was helpful.
- [Personalisation](personalisation.md): Show readers their own keys.
:::

## Add AI features

:::cards
- [AI tools](ai-tools.md): Markdown pages and `llms.txt`.
- [Ask AI](ask-ai.md): Answer readers' questions.
:::

## Go live

:::cards
- [Hosting and caching](hosting.md): Addresses, caching and search engines.
- [GitHub Pages](../get-started/github-pages.md): Publish on every push.
:::

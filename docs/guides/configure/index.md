---
title: Configure Docly
tab: Configure
description: Options, themes, analytics, accounts and AI features.
order: 4
---

The npm and NuGet packages share nearly all their options. In JavaScript, pass them to `docly()` or `createHandler()`, or put them in a [config file](../get-started/static-site.md#use-a-config-file). In .NET, set them in `MapDocly`.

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

:::cards
- [JavaScript options](options.md): The full list for npm and the command line.
- [.NET options](options-dotnet.md): The full list for ASP.NET Core.
- [Themes](themes.md): Colours, logo and custom CSS.
- [Header and links](header.md): Buttons, menus and sign-in links.
- [Analytics](analytics.md): Google Analytics, Plausible, Fathom and others.
- [Personalisation](personalisation.md): Show readers their own keys.
- [AI tools](ai-tools.md): Markdown pages and `llms.txt`.
- [Ask AI](ask-ai.md): Answer readers' questions.
- [Feedback](feedback.md): Ask if a page was helpful.
- [Hosting and caching](hosting.md): Addresses, caching and search engines.
:::

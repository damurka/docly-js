---
title: Languages
description: Translate your guides and the interface.
icon: language
order: 4
---

Each page can have a version in every language, and so do the menus:

:::result
![The Install page in English](/images/sidebar-light.webp#light)
![The Install page in English](/images/sidebar-dark.webp#dark)
@result
![The Install page in French, with French menus](/images/french-light.webp#light)
![The Install page in French, with French menus](/images/french-dark.webp#dark)
:::

:::steps
### List your languages

The first is the default.

:::tabs
@tab Config file
```json title="docly.config.json"
{ "locales": ["en", "fr", { "code": "pt-BR", "name": "Português" }] }
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.AddLocale("en").AddLocale("fr").AddLocale("pt-BR", "Português"));
```
:::

### Add the translated guides

Put them in a folder named after the language, at the same paths:

```
guides/get-started/install.md
guides/fr/get-started/install.md
```
:::

## What readers see

- A language picker
- An address for each other language, such as `/fr/`
- The original page, with a short note, where there's no translation

## Translate the interface

Buttons and menus are ready in English, French, German, Spanish, Portuguese and Japanese.

For another language, or different wording, use `strings`:

:::tabs
@tab Config file
```json title="docly.config.json"
{ "strings": { "fr": { "onThisPage": "Dans cette page" } } }
```
@tab C#
```csharp
o.Strings["fr"] = new Dictionary<string, string> { ["onThisPage"] = "Dans cette page" };
```
:::

:::note The API reference isn't translated
Its text comes from your OpenAPI document.
:::

---
title: Languages
description: Translate your guides and the interface.
order: 3
---

List the languages in `locales`. The first is the default:

```json
{ "locales": ["en", "fr", { "code": "pt-BR", "name": "Português" }] }
```

In .NET:

```csharp
app.MapDocly("/docs", o => o.AddLocale("en").AddLocale("fr").AddLocale("pt-BR", "Português"));
```

Readers get a language picker, and each other language has its own address, such as `/fr/`.

Put translated guides in a folder named after the language, at the same paths as the originals:

```
guides/get-started/install.md
guides/fr/get-started/install.md
```

A page with no translation shows the original with a short note.

Docly's interface is translated into French, German, Spanish, Portuguese and Japanese. For other languages, or different wording, use `strings`:

```json
{ "strings": { "fr": { "onThisPage": "Dans cette page" } } }
```

In .NET:

```csharp
o.Strings["fr"] = new Dictionary<string, string> { ["onThisPage"] = "Dans cette page" };
```

The API reference isn't translated, because its text comes from your OpenAPI document.

---
title: .NET options
description: Every option in Docly.AspNetCore.
icon: list
layout: wide
order: 2
---

Set these in `MapDocly`. They're all optional.

```csharp
app.MapDocly("/docs", o =>
{
    o.WithTitle("Acme API").WithThemePreset("ocean");   // methods can be chained
    o.LogoUrl = "/logo.svg";                             // the rest are properties
});
```

:::tip
Press `/` to search for an option by name.
:::

## Content

| Property | Method | Default | What it does |
|---|---|---|---|
| `Title` | `WithTitle` | `"API Reference"` | Page and sidebar title |
| `OpenApiRoutePattern` | `WithOpenApiRoutePattern` | `"/openapi/{documentName}.json"` | Where your app serves its OpenAPI documents |
| `DocumentNames` | `WithDocuments` | `v1` | The API's versions. The first is the default |
| `SpecProvider` | `WithSpecProvider` | none | A function that returns the OpenAPI text |
| `GuidesPath` | `WithGuides` | none | Folder of Markdown guides |
| `GuidesRoute` | | `"guides"` | URL segment for guides. `""` puts them at the root |
| `GuidesOnly` | | `false` | Serve guides without an API |
| `ApiReferenceUrl` | | none | Where the API menu leads on a guides-only site |
| `ChangelogPath` | `WithChangelog` | none | Markdown changelog file |
| `PublicPath` | | none | Folder of images and other files |
| `AllowHtml` | | `false` | Allow HTML blocks in guides |
| `EditUrl` | `WithEditUrl` | none | ["Edit this page"](edit-links.md) on each guide |
| `MermaidUrl` | | jsDelivr | Where diagrams load Mermaid from. `""` turns diagrams off |

## Appearance

| Property | Method | Default | What it does |
|---|---|---|---|
| `ThemePreset` | `WithThemePreset` | `"default"` | See [Themes](themes.md) |
| `Theme` | | `"system"` | `light`, `dark` or `system` |
| `AccentColor` | `WithAccentColor` | the preset's | Colour of links and buttons |
| `LogoUrl` | | none | Logo in the top bar |
| `FaviconUrl` | | `LogoUrl` | The browser tab's icon |
| `CustomCss` | | none | CSS added to every page |
| `TocPlacement` | | `"aside"` | `sidebar` lists a page's headings in the left sidebar |
| `PageLinks` | | `true` | Links to the previous and next guide |
| `HeaderLinks` | `AddHeaderLink` | none | See [Header and links](header.md) |
| `HelpLinks` | `AddHelpLink` | none | Links in the Help menu |
| `VersionLabel` | | none | [Text beside the site's name](header.md#a-version-beside-the-name), such as a version |
| `FooterText` | | none | [A line at the bottom of each page](header.md#a-line-in-the-footer) |
| `SignInUrl`, `SignUpUrl` | `WithSignIn` | none | Account links |

## API reference

| Property | Method | Default | What it does |
|---|---|---|---|
| `Languages` | `WithLanguages` | all eight | [Code sample](../api/code-samples.md) languages |
| `EnableTryIt` | | `true` | Show the [try-it console](../api/try-it.md) |
| `TryItPosition` | `WithTryItPosition` | `"right"` | `right` or `bottom` |
| `ServerUrl` | | the document's | Server used in samples and requests |
| `Responses` | `WithReturnsSection` | `"list"` | `returns` adds a Returns section |
| `ResponseObjects` | `WithResponseObjectsInline` | `"link"` | `inline` shows an object's attributes |
| `SplitPages` | | automatic | One page for each resource |
| `OAuth` | `WithOAuth` | none | `ClientId`, `Scopes`, `UsePkce` and `AdditionalQueryParameters`. See [Authorization](../api/authorization.md) |

## Languages

| Property | Method | Default | What it does |
|---|---|---|---|
| `Locales` | `AddLocale` | none | See [Languages](../writing/languages.md) |
| `PrefixDefaultLocale` | | `false` | Give the default language a prefix too |
| `Strings` | | none | Interface text by language and key |

## AI, feedback and accounts

| Property | Method | Default | What it does |
|---|---|---|---|
| `AskAiEndpoint` | `WithAskAi` | none | See [Ask AI](ask-ai.md) |
| `AskAiOwnModel` | | `false` | Let readers use their own model |
| `OpenInAi` | | `false` | "Open in ChatGPT" and "Open in Claude" |
| `LlmsInstructions` | `WithLlmsInstructions` | none | Guidance for AI agents in `llms.txt` |
| `ContentSignal` | `WithContentSignal` | none | Your terms for AI use, in `robots.txt` |
| `FeedbackEndpoint` | `WithFeedback` | none | See [Feedback](feedback.md) |
| `Personalize` | `WithPersonalization` | none | See [Personalisation](personalisation.md) |
| `PersonalizeEndpoint` | | none | The same, from an endpoint of your own |

## Serving

| Property | Method | Default | What it does |
|---|---|---|---|
| `Redirects` | `AddRedirect` | none | [Old addresses](hosting.md#keep-old-addresses-working) and where they lead now |
| `SocialImage` | `WithSocialImage` | none | The [picture shown when a page is shared](hosting.md#show-a-picture-when-a-page-is-shared) |
| `SiteUrl` | `WithSiteUrl` | the request's | Public address for canonical links and the sitemap |
| `ServerRendering` | | `true` | Render pages on the server |
| `CacheDuration` | | 1 minute | How long documents, guides and pages are reused |
| `Analytics` | `WithAnalytics` | none | See [Analytics](analytics.md) |
| `HeadScripts` | `WithHeadScripts` | none | HTML added to `<head>` |

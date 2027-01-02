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

## Keep the settings in a JSON file

With many settings, put them in `appsettings.json` and keep `Program.cs` short:

```json title="appsettings.json"
{
  "Docly": {
    "Title": "Acme",
    "ThemePreset": "ocean",
    "GuidesPath": "docs",
    "Locales": [{ "Code": "en" }, { "Code": "fr" }],
    "HeaderLinks": [
      { "Text": "Download", "Url": "/{locale}/download", "Primary": true, "Translations": { "fr": "Télécharger" } }
    ],
    "HelpLinks": [{ "Text": "Status", "Url": "https://status.acme.dev" }],
    "Redirects": { "guides/setup": "guides/install" }
  }
}
```

```csharp title="Program.cs"
builder.Services.AddDocly();

var app = builder.Build();
app.MapDocly("/docs");
```

- **Names:** use the names in the Property column below.
- **Code wins:** what you set in `MapDocly` replaces what's in the file. Links you add in code join the ones in the file.
- **Mistakes:** a name that doesn't exist, such as `Titel`, stops the app with an error.
- **Functions:** set `SpecProvider` and `Personalize` in `MapDocly`.
- **Changes:** restart the app to use a changed file.

To use a file of its own, add it before `AddDocly`. The settings stay inside `"Docly"`:

```csharp
builder.Configuration.AddJsonFile("docly.json");
builder.Services.AddDocly();
```

With several Docly sites in one app, each one gets these settings. Set what differs in its `MapDocly`.

:::tip
Press `/` to search for an option by name.
:::

## Content

| Property | Method | Default | What it does |
|---|---|---|---|
| `Title` | `WithTitle` | `"API Reference"` | Page and sidebar title. With `GuidesOnly`, the default is `"Documentation"` |
| `OpenApiRoutePattern` | `WithOpenApiRoutePattern` | `"/openapi/{documentName}.json"` | Where your app serves its OpenAPI documents |
| `DocumentNames` | `WithDocuments` | `v1` | The API's versions. The first is the default |
| `SpecProvider` | `WithSpecProvider` | none | A function that returns the OpenAPI text |
| `GuidesPath` | `WithGuides` | none | Folder of Markdown guides |
| `GuidesRoute` | | `"guides"` | URL segment for guides. `""` puts them at the root, the default with `GuidesOnly` |
| `GuidesOnly` | | `false` | Serve guides without an API |
| `ApiReferenceUrl` | | none | Where the API menu leads on a guides-only site |
| `ChangelogPath` | `WithChangelog` | none | Markdown changelog file |
| `PublicPath` | | none | Folder of images and other files |
| `ContentPath` | `WithContent` | see below | One folder with your guides and, in its `public` folder, your images |
| `AllowHtml` | | `false` | Allow HTML blocks in guides |
| `Book` | | none | A [PDF of all your guides](../writing/book.md#make-the-book-for-a-net-site), which the npm command makes |
| `EditUrl` | `WithEditUrl` | none | ["Edit this page"](edit-links.md) on each guide |
| `MermaidUrl` | | jsDelivr | Where diagrams load Mermaid from. `""` turns diagrams off |

:::tip One folder, no settings
A site with `GuidesOnly` that names no `GuidesPath` uses a folder called `content`, and `content/public` for images. `dotnet publish` [includes it](../get-started/aspnet-core.md#publish-your-guides-with-the-app).
:::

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
| `SignInUrl`, `SignUpUrl` | `WithSignIn` | none | Account links. [Behind a proxy](../get-started/aspnet-core.md#run-behind-a-proxy) |

## API reference

| Property | Method | Default | What it does |
|---|---|---|---|
| `Languages` | `WithLanguages` | all twelve | [Code sample](../api/code-samples.md) languages |
| `EnableTryIt` | | `true` | Show the [try-it console](../api/try-it.md) |
| `TryItPosition` | `WithTryItPosition` | `"right"` | `right` or `bottom` |
| `TryItProxy` | `WithTryItProxy` | `false` | [Send requests through your app](../api/try-it.md#send-requests-through-your-app), if your API blocks other sites |
| `ServerUrl` | | the document's | Server used in samples and requests |
| `Responses` | `WithReturnsSection` | `"list"` | `returns` adds a Returns section |
| `ResponseObjects` | `WithResponseObjectsInline` | `"link"` | `inline` shows an object's attributes |
| `SplitPages` | | automatic | One page for each resource |
| `Auth` | | none | `Preferred`, `Remember` and `Values`. See [Make testing easier](../api/authorization.md#make-testing-easier) |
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
| `AskAi` | `WithAskAi` | none | [Answers from your app](ask-ai.md#answer-from-your-server): `Enabled` for the `IChatClient` you have, `Rules`, `Instructions`, `ContextCharacters`, `PerReaderPerHour`, `PerDay`, `Reader` and `RateLimitPolicy` |
| `AskAiEndpoint` | `WithAskAi` | none | [Ask AI](ask-ai.md) through an endpoint of your own |
| `AskAiOwnModel` | | `false` | Let readers use their own model |
| `OpenInAi` | | `false` | "Open in ChatGPT" and "Open in Claude" |
| `Corpus`, `CorpusFields` | `WithCorpus` | `false` | [All your pages in one file](ai-tools.md#give-your-own-assistant-one-file) for your own assistant |
| `GuideVersions` | `WithGuideVersions` | none | [Versions of your guides](../writing/versions.md), the newest first |
| `Mcp` | `WithMcp` | `false` | [Lets AI tools search your docs](mcp.md), at `/mcp` |
| `LlmsInstructions` | `WithLlmsInstructions` | none | Guidance for AI agents in `llms.txt` |
| `ContentSignal` | `WithContentSignal` | none | Your terms for AI use, in `robots.txt` |
| `SaveFeedback` | `WithFeedback` | none | Gives ["Was this page helpful?"](feedback.md) answers to your function |
| `FeedbackFile` | `WithFeedbackFile` | none | Adds those answers to a file |
| `FeedbackEndpoint` | `WithFeedback` | none | Sends those answers to your own endpoint |
| `Personalize` | `WithPersonalization` | none | See [Personalisation](personalisation.md) |
| `PersonalizeEndpoint` | | none | The same, from an endpoint of your own |

## Serving

| Property | Method | Default | What it does |
|---|---|---|---|
| `Redirects` | `AddRedirect` | none | [Old addresses](hosting.md#keep-old-addresses-working) and where they lead now |
| `SocialImage` | `WithSocialImage` | none | The [picture shown when a page is shared](hosting.md#show-a-picture-when-a-page-is-shared) |
| `SiteUrl` | `WithSiteUrl` | the request's | Public address for canonical links and the sitemap |
| `ServerRendering` | | `true` | Render the API reference on the server. Guides-only sites always are |
| `FallThrough` | | `false` | Leave addresses that aren't the docs' [to your app](../get-started/aspnet-core.md#share-the-root-with-your-app) |
| `CacheDuration` | | 1 minute | How long documents, guides and pages [are reused](hosting.md#update-the-docs) |
| `Analytics` | `WithAnalytics` | none | See [Analytics](analytics.md) |
| `HeadScripts` | `WithHeadScripts` | none | HTML added to `<head>` |

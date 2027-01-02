---
title: JavaScript options
description: Every option for the npm package and the command line.
icon: list
layout: wide
order: 1
---

Pass these to `docly()` or `createHandler()`, or put them in a [config file](../get-started/static-site.md#use-a-config-file), which `docly("_docly.yml")` [reads on a server](../get-started/express.md#keep-the-settings-in-a-file). They're all optional.

```js
docly({
  spec: "/openapi.json",
  title: "Acme API",
  themePreset: "ocean",
});
```

:::tip
Press `/` to search for an option by name. For ASP.NET Core, see the [.NET options](options-dotnet.md).
:::

## Content

| Option | Type | Default | What it does |
|---|---|---|---|
| `spec` | URL, object, function or `false` | — | Your OpenAPI document. `false` gives a site of guides only |
| `title` | `string` | `"API Reference"` | The site's title. With guides only, the default is `"Documentation"` |
| `guides` | folder or list of files | — | Your [Markdown guides](../writing/index.md) |
| `changelog` | file or `{ source }` | — | Your [changelog](../writing/changelog.md) |
| `publicDir` | folder | — | Images and other files |
| `content` | folder | see below | One folder with your guides and, in its `public` folder, your images |
| `allowHtml` | `boolean` | `false` | Allows HTML blocks in guides |
| `mermaidUrl` | `string` | jsDelivr | Where diagrams load Mermaid from. `""` turns them off |
| `book` | `true` or `object` | — | Makes a [PDF book](../writing/book.md) |

## Page details

| Option | Type | Default | What it does |
|---|---|---|---|
| `editUrl` | `string` | — | ["Edit this page"](edit-links.md) on each guide. Use `{path}` for the file's path |
| `sourceLinks` | `boolean` or `string` | `true` | For R packages: [links to the source files](../get-started/r-packages.md#turn-off-the-source-links). An address can have `{path}` in it |
| `lastUpdated` | `boolean` | `false` | [When each guide changed](edit-links.md#last-updated), from Git. For static sites |
| `socialImage` | `string` | — | The [picture shown when a page is shared](hosting.md#show-a-picture-when-a-page-is-shared) |

## Addresses

| Option | Type | Default | What it does |
|---|---|---|---|
| `basePath` | `string` | `"/docs"` | Where the docs are served |
| `siteUrl` | `string` | the request's | The [public address](hosting.md#set-the-public-address) |
| `allowedHosts` | `string[]` | any | The [hosts a request may name](hosting.md#allow-only-your-own-hosts), when `spec` is a path |
| `redirects` | `object` | — | [Old addresses](hosting.md#keep-old-addresses-working) and where they lead now |
| `guidesRoute` | `string` | `"guides"` | Where the guides are, below the docs. `""` puts them at the root, the default with guides only |
| `apiReferenceUrl` | `string` | — | Where the API menu leads on a site of guides only |

## API versions

| Option | Type | Default | What it does |
|---|---|---|---|
| `documents` | list of `{ name, spec }` or names | `["v1"]` | [Several versions](../api/index.md#show-several-versions) of your API |
| `documentName` | `string` | `"v1"` | The name when there's only one |
| `openApiRoutePattern` | `string` | `"/openapi/{documentName}.json"` | Where to find a version by its name |

## API reference

| Option | Type | Default | What it does |
|---|---|---|---|
| `languages` | list of names | all twelve | [Code sample](../api/code-samples.md) languages, in order |
| `serverUrl` | `string` | the document's | The server for samples and requests |
| `enableTryIt` | `boolean` | `true` | Shows the [try-it console](../api/try-it.md) |
| `tryItPosition` | `"right"` or `"bottom"` | `"right"` | Where the console opens |
| `tryItProxy` | `boolean` | `false` | [Sends requests through your app](../api/try-it.md#send-requests-through-your-app), if your API blocks other sites |
| `auth` | `{ preferred, remember, values }` | — | [Easier sign-in](../api/authorization.md#make-testing-easier) for readers |
| `responses` | `"list"` or `"returns"` | `"list"` | `"returns"` shows the success answer in a Returns section |
| `responseObjects` | `"link"` or `"inline"` | `"link"` | `"inline"` shows an object's attributes under the response |
| `splitPages` | `boolean` or `"auto"` | `"auto"` | A page for each resource. `"auto"` does this above 150 operations |

## Appearance

| Option | Type | Default | What it does |
|---|---|---|---|
| `themePreset` | `string` | `"default"` | A [theme](themes.md): `default`, `purple`, `ocean`, `forest`, `solarized`, `sunset` or `mono` |
| `theme` | `string` | `"system"` | The first mode shown: `light`, `dark` or `system` |
| `accentColor` | CSS colour | the theme's | The colour of links and buttons |
| `logoUrl` | `string` | — | The logo in the header |
| `faviconUrl` | `string` | `logoUrl` | The browser tab's icon |
| `customCss` | `string` | — | [Your own CSS](themes.md#make-it-your-own). A config file can name a `.css` file |
| `tocPlacement` | `"aside"` or `"sidebar"` | `"aside"` | Where a page's headings are listed: on the right, or in the sidebar |
| `pageLinks` | `boolean` | `true` | Links to the previous and next guide |

## Header and accounts

| Option | Type | Default | What it does |
|---|---|---|---|
| `headerLinks` | list of `{ text, url, icon, primary }` | — | [Links in the header](header.md) |
| `helpLinks` | list of `{ text, url }` | — | Links in the Help menu |
| `versionLabel` | `string` | — | [Text beside the site's name](header.md#a-version-beside-the-name), such as a version |
| `footerText` | `string`, or one for each language | — | [A line at the bottom of each page](header.md#a-line-in-the-footer) |
| `signInUrl` | `string` | — | The "Sign in" link |
| `signUpUrl` | `string` | — | The "Create account" link |
| `personalize` | URL or function | — | Fills in a [reader's own details](personalisation.md) |
| `oauth` | `object` | — | [OAuth settings](../api/authorization.md#set-up-oauth): `clientId`, `scopes`, `usePkce`, `additionalQueryParameters` |

## Languages

| Option | Type | Default | What it does |
|---|---|---|---|
| `locales` | list of codes or `{ code, name }` | — | Your docs' [languages](../writing/languages.md). The first is the default |
| `prefixDefaultLocale` | `boolean` | `false` | Gives the default language a prefix too, such as `/en/` |
| `strings` | `object` | — | Your own interface text, by language and key |

:::tip One folder, no settings
A site of guides only (`spec: false`) that names no `guides` uses a folder called `content`, and `content/public` for images. The command line does so for a site with an API too.
:::

## AI and feedback

| Option | Type | Default | What it does |
|---|---|---|---|
| `askAi` | `{ answer, rules, instructions, contextCharacters, perReaderPerHour, perDay, reader }` | — | [Ask AI](ask-ai.md#answer-from-your-server), answered by your server |
| `askAiEndpoint` | `string` | — | [Ask AI](ask-ai.md), through your endpoint |
| `askAiOwnModel` | `boolean` | `false` | Ask AI, with the reader's own key |
| `openInAi` | `boolean` | `false` | "Open in ChatGPT" and "Open in Claude" on guides |
| `corpus` | `true` or `{ fields }` | — | [All your pages in one file](ai-tools.md#give-your-own-assistant-one-file) for your own assistant |
| `guideVersions` | `string[]` | — | [Versions of your guides](../writing/versions.md), the newest first |
| `mcp` | `boolean` | `false` | [Lets AI tools search your docs](mcp.md), at `/mcp` |
| `llmsInstructions` | `string` | — | [Advice for AI agents](ai-tools.md#guide-ai-agents) in `llms.txt` |
| `contentSignal` | `string` | — | Your [terms for AI use](ai-tools.md#set-terms-for-ai-use), in `robots.txt` |
| `feedback` | file or function | — | Saves answers to ["Was this page helpful?"](feedback.md) |
| `feedbackEndpoint` | `string` | — | Sends those answers to your own endpoint |

## Scripts and caching

| Option | Type | Default | What it does |
|---|---|---|---|
| `analytics` | `string` or `object` | — | Your [analytics](analytics.md) tool |
| `headScripts` | HTML | — | Anything else to add to `<head>` |
| `cacheSeconds` | `number` | `60` | How long a server [reuses documents and guides](hosting.md#update-the-docs) |

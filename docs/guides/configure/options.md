---
title: JavaScript options
description: Every option for the npm package and the command line.
order: 1
---

All options are optional. For ASP.NET Core, see the [.NET options](options-dotnet.md).

## Core

| Option | Type | Default | Description |
|---|---|---|---|
| `basePath` | `string` | `"/docs"` | URL prefix for all doc pages |
| `spec` | `string \| object \| function \| false` | — | OpenAPI spec: a URL, an object, an async function, or `false` for guides-only |
| `title` | `string` | `"API Reference"` | Page and sidebar title |
| `documents` | `Array<{ name, spec } \| string>` | `["v1"]` | Multiple API versions; each gets a spec picker entry |
| `documentName` | `string` | `"v1"` | Name for a single-document setup |
| `openApiRoutePattern` | `string` | `"/openapi/{documentName}.json"` | URL template for fetching specs by document name |
| `siteUrl` | `string` | request origin | Public origin for canonical links, sitemap and `llms.txt` |
| `serverUrl` | `string` | — | Override the server URL in samples and try-it |

## Appearance

| Option | Type | Default | Description |
|---|---|---|---|
| `themePreset` | `string` | `"default"` | Color preset: `default`, `purple`, `ocean`, `forest`, `solarized`, `sunset`, `mono` |
| `theme` | `string` | `"system"` | Starting mode: `light`, `dark` or `system` |
| `accentColor` | `string` | — | CSS color for links, active items and buttons |
| `logoUrl` | `string` | — | Logo image URL in the top bar |
| `customCss` | `string` | — | Extra CSS appended to the page |

## Navigation

| Option | Type | Default | Description |
|---|---|---|---|
| `headerLinks` | `Array<{ text, url, primary? }>` | `[]` | Buttons on the right of the header |
| `helpLinks` | `Array<{ text, url }>` | `[]` | Links in the "Help" menu on the guides tab row |
| `signInUrl` | `string` | — | "Sign in" link in the header |
| `signUpUrl` | `string` | — | "Create account" link next to sign-in |

## API reference

| Option | Type | Default | Description |
|---|---|---|---|
| `languages` | `string[]` | all eight | Code sample languages: `curl`, `csharp`, `javascript`, `python`, `go`, `java`, `php`, `ruby` |
| `enableTryIt` | `boolean` | `true` | Show the try-it console |
| `tryItPosition` | `string` | `"right"` | `"right"` (drawer) or `"bottom"` (Workbench with API Explorer and Inspector) |
| `responseObjects` | `string` | `"link"` | `"link"` (links to object page) or `"inline"` (expand attributes inline) |
| `responses` | `string` | `"list"` | `"list"` (all status codes) or `"returns"` (success answer with a Returns section) |
| `splitPages` | `boolean \| "auto"` | `"auto"` | One page per resource; auto splits above 150 operations |

## Guides and content

| Option | Type | Default | Description |
|---|---|---|---|
| `guides` | `string \| { dir } \| GuideFile[]` | — | Markdown guides folder or file list |
| `changelog` | `string \| { source }` | — | Markdown changelog file or source |
| `guidesRoute` | `string` | `"guides"` | URL segment for guides; `""` puts them at the docs root |
| `tocPlacement` | `string` | `"aside"` | `"aside"` (right column) or `"sidebar"` (headings in left nav) |
| `allowHtml` | `boolean` | `false` | Allow raw HTML blocks in guides |
| `publicDir` | `string` | — | Folder of images and files guides can reference |
| `mermaidUrl` | `string` | jsDelivr | URL for Mermaid diagram renderer; `""` disables |
| `apiReferenceUrl` | `string` | — | Link for the API menu on a guides-only site |

## Internationalization

| Option | Type | Default | Description |
|---|---|---|---|
| `locales` | `Array<string \| { code, name? }>` | `[]` | Languages the docs are available in; first is default |
| `prefixDefaultLocale` | `boolean` | `false` | Give the default locale its own URL prefix (e.g. `/en/...`) |
| `strings` | `Record<string, Record<string, string>>` | — | Interface text overrides by locale code and key |

## AI and feedback

| Option | Type | Default | Description |
|---|---|---|---|
| `askAiEndpoint` | `string` | — | Endpoint for "Ask AI" questions about the API |
| `askAiOwnModel` | `boolean` | `false` | Let readers use their own AI model (Anthropic, OpenAI, etc.) |
| `openInAi` | `boolean` | `false` | "Open in ChatGPT" / "Open in Claude" on guide pages |
| `feedbackEndpoint` | `string` | — | "Was this helpful?" endpoint for guide pages |
| `llmsInstructions` | `string` | — | Markdown instructions for AI agents in `llms.txt` |
| `contentSignal` | `string` | — | `Content-Signal` line in `robots.txt` for AI use terms |

## Accounts

| Option | Type | Default | Description |
|---|---|---|---|
| `personalize` | `string \| function` | — | URL or async function returning user context (name, auth, values) |
| `oauth` | `object` | — | OAuth2/OIDC defaults: `clientId`, `scopes`, `usePkce`, `additionalQueryParameters` |

## Book mode

| Option | Type | Default | Description |
|---|---|---|---|
| `book` | `boolean \| BookOptions` | — | Print-ready single page; `true` for defaults or `{ file, exclude, order, appendix, move, introduction }` |

## Caching and scripts

| Option | Type | Default | Description |
|---|---|---|---|
| `cacheSeconds` | `number` | `60` | How long loaded specs, guides and rendered pages are reused |
| `analytics` | `string \| object` | — | Analytics script. See [Analytics](analytics.md) |
| `headScripts` | `string` | — | Raw HTML injected into `<head>` for scripts `analytics` doesn't cover |


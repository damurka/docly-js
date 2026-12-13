# @damurka/docly

[![npm](https://img.shields.io/npm/v/@damurka/docly)](https://www.npmjs.com/package/@damurka/docly)
[![license](https://img.shields.io/badge/license-Elastic--2.0-blue)](https://github.com/damurka/docly-js/blob/master/LICENSE)

A three-column, interactive API reference for any OpenAPI document (JSON or YAML):
- **Pages:** a server-rendered page at a real URL for every section, plus Markdown guides.
- **AI and crawlers:** `.md` for every page, `llms.txt` and `sitemap.xml`.
- **Changelog:** your own notes plus an automatic diff between versions.
- **Code samples:** eight languages, plus your own SDK samples.
- **Workbench:** an API Explorer and request Inspector.
- **Accounts:** OAuth2 with PKCE, and personalised keys for signed-in readers.
- **Languages:** translated guides and interface, with a language picker.
- **Also:** search across everything, Ask AI, and theme presets.

Also available for [ASP.NET Core](https://github.com/damurka/docly-dotnet).

```bash
npm install @damurka/docly
```

No dependencies. Node 18+, or any runtime with `Request`/`Response`.

## Quick start

### Next.js (App Router)

```js
// app/docs/[[...slug]]/route.js
import { docly } from "@damurka/docly/next";

export const GET = docly({
  spec: "/api/openapi",
  title: "Acme API",
});
```

### Express

```js
import express from "express";
import { docly } from "@damurka/docly/express";

const app = express();
app.use("/docs", docly({ spec: "/openapi.json" }));
```

### Hono / Bun / Deno / Cloudflare Workers

```js
import { createHandler } from "@damurka/docly";

const docs = createHandler({ basePath: "/docs", spec: openapiObject });
```

### Static site

```bash
npx docly build --spec openapi.yaml --site-url https://docs.acme.dev
```

## Options

All options are optional. Pass them to `docly()`, `createHandler()` or the CLI.

### Core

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

### Appearance

| Option | Type | Default | Description |
|---|---|---|---|
| `themePreset` | `string` | `"default"` | Color preset: `default`, `purple`, `ocean`, `forest`, `solarized`, `sunset`, `mono` |
| `theme` | `string` | `"system"` | Starting mode: `light`, `dark` or `system` |
| `accentColor` | `string` | — | CSS color for links, active items and buttons |
| `logoUrl` | `string` | — | Logo image URL in the top bar |
| `customCss` | `string` | — | Extra CSS appended to the page |

### Navigation

| Option | Type | Default | Description |
|---|---|---|---|
| `headerLinks` | `Array<{ text, url, primary? }>` | `[]` | Buttons on the right of the header |
| `helpLinks` | `Array<{ text, url }>` | `[]` | Links in the "Help" menu on the guides tab row |
| `signInUrl` | `string` | — | "Sign in" link in the header |
| `signUpUrl` | `string` | — | "Create account" link next to sign-in |

### API reference

| Option | Type | Default | Description |
|---|---|---|---|
| `languages` | `string[]` | all eight | Code sample languages: `curl`, `csharp`, `javascript`, `python`, `go`, `java`, `php`, `ruby` |
| `enableTryIt` | `boolean` | `true` | Show the try-it console |
| `tryItPosition` | `string` | `"right"` | `"right"` (drawer) or `"bottom"` (Workbench with API Explorer and Inspector) |
| `responseObjects` | `string` | `"link"` | `"link"` (links to object page) or `"inline"` (expand attributes inline) |
| `responses` | `string` | `"list"` | `"list"` (all status codes) or `"returns"` (success answer with a Returns section) |
| `splitPages` | `boolean \| "auto"` | `"auto"` | One page per resource; auto splits above 150 operations |

### Guides and content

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

### Internationalization

| Option | Type | Default | Description |
|---|---|---|---|
| `locales` | `Array<string \| { code, name? }>` | `[]` | Languages the docs are available in; first is default |
| `prefixDefaultLocale` | `boolean` | `false` | Give the default locale its own URL prefix (e.g. `/en/...`) |
| `strings` | `Record<string, Record<string, string>>` | — | Interface text overrides by locale code and key |

### AI and feedback

| Option | Type | Default | Description |
|---|---|---|---|
| `askAiEndpoint` | `string` | — | Endpoint for "Ask AI" questions about the API |
| `askAiOwnModel` | `boolean` | `false` | Let readers use their own AI model (Anthropic, OpenAI, etc.) |
| `openInAi` | `boolean` | `false` | "Open in ChatGPT" / "Open in Claude" on guide pages |
| `feedbackEndpoint` | `string` | — | "Was this helpful?" endpoint for guide pages |
| `llmsInstructions` | `string` | — | Markdown instructions for AI agents in `llms.txt` |
| `contentSignal` | `string` | — | `Content-Signal` line in `robots.txt` for AI use terms |

### Accounts

| Option | Type | Default | Description |
|---|---|---|---|
| `personalize` | `string \| function` | — | URL or async function returning user context (name, auth, values) |
| `oauth` | `object` | — | OAuth2/OIDC defaults: `clientId`, `scopes`, `usePkce`, `additionalQueryParameters` |

### Book mode

| Option | Type | Default | Description |
|---|---|---|---|
| `book` | `boolean \| BookOptions` | — | Print-ready single page; `true` for defaults or `{ file, exclude, order, appendix, move, introduction }` |

### Caching

| Option | Type | Default | Description |
|---|---|---|---|
| `cacheSeconds` | `number` | `60` | How long loaded specs, guides and rendered pages are reused |
| `analytics` | `string \| object` | — | Analytics script (see examples below) |
| `headScripts` | `string` | — | Raw HTML injected into `<head>` for scripts `analytics` doesn't cover |

### Analytics

```js
// Google Analytics — just the measurement ID
docly({ analytics: 'G-XXXXXXXXXX' })

// Plausible
docly({ analytics: { src: 'https://plausible.io/js/script.js', 'data-domain': 'docs.example.com' } })

// Fathom
docly({ analytics: { src: 'https://cdn.usefathom.com/script.js', 'data-site': 'ABCDEFGH' } })

// Umami
docly({ analytics: { src: 'https://analytics.example.com/script.js', 'data-website-id': '3fa85f64-5717-4562-b3fc-2c963f66afa6' } })

// Simple Analytics
docly({ analytics: 'https://scripts.simpleanalyticscdn.com/latest.js' })

// Cloudflare Web Analytics
docly({ analytics: { src: 'https://static.cloudflareinsights.com/beacon.min.js', 'data-cf-beacon': '{"token":"XXXXXXXXXX"}' } })
```

A string starting with `G-` generates the full Google Analytics gtag snippet. Any other string is loaded as `<script defer src="...">`. An object with `src` and data attributes generates a single script tag.

## See also

- [`Docly.AspNetCore`](https://github.com/damurka/docly-dotnet) — the same engine for ASP.NET Core, on NuGet.

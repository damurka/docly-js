---
title: One HTML file
description: Show your API with a script tag. Nothing to install or build.
icon: file
order: 2.5
---

:::steps
### Make a page

Put this next to your OpenAPI document:

```html title="index.html"
<!doctype html>
<title>Acme API</title>
<script src="https://cdn.jsdelivr.net/npm/@damurka/docly@0.6.9"></script>
<script>
  Docly.create({ spec: "openapi.json" });
</script>
```

### Open it

Pages need a web server. This starts one on your computer:

```bash
npx serve
```
:::

You get the API reference, with search, code samples and the try-it console. To publish it, upload the two files to any web host.

## Change how it looks

Add settings beside `spec`:

```js
Docly.create({
  spec: "openapi.json",
  title: "Acme API",
  themePreset: "ocean",
  logoUrl: "logo.svg",
  headerLinks: [{ text: "Dashboard", url: "https://acme.dev" }],
});
```

These work here, and do the same as in the [JavaScript options](../configure/options.md):

| For | Settings |
|---|---|
| Your API | `spec`, `documents`, `serverUrl`, `languages`, `splitPages`, `responses`, `responseObjects` |
| Looks | `title`, `theme`, `themePreset`, `accentColor`, `logoUrl`, `faviconUrl`, `customCss` |
| Header and footer | `headerLinks`, `helpLinks`, `versionLabel`, `footerText`, `signInUrl`, `signUpUrl` |
| Trying the API | `enableTryIt`, `tryItPosition`, `auth`, `oauth` |
| Your own services | `askAiEndpoint`, `personalize` (an address) |

The browser's console names any other setting.

## Show several versions

```js
Docly.create({
  documents: [
    { name: "v2", spec: "v2.json" },
    { name: "v1", spec: "v1.json" },
  ],
});
```

## Put the document in the page

`spec` can be the document itself. The page then opens without a web server too:

```js
Docly.create({
  spec: {
    openapi: "3.1.0",
    info: { title: "Acme API", version: "1.0" },
    paths: {},
  },
});
```

## Good to know

- **Keep the version in the address**, such as `@0.6.9`. Without it, a new release can change your page.
- **To host the script yourself**, copy `dist/ui/docly.js` from the npm package.
- **Everyone who opens the page can read all of it**, so don't put a key in `auth.values`.
- **OAuth:** the redirect address to register is the page's own, such as `https://acme.dev/api.html`.

## When to choose something else

| You want | Use |
|---|---|
| Search engines and AI tools to read each page | A [static site](static-site.md) |
| Guides, a changelog or a PDF | A [static site](static-site.md) |
| To try an API that doesn't allow other sites (CORS) | [Docly in your app](../api/try-it.md#send-requests-through-your-app) |

---
title: One HTML file
description: Show your API and guides with a script tag. Nothing to install or build. Works with any language.
icon: file
order: 2.5
---

:::steps
### Make a page

Put this next to your OpenAPI document:

```html title="index.html"
<!doctype html>
<meta charset="utf-8">
<title>Acme API</title>
<script src="https://cdn.jsdelivr.net/npm/@damurka/docly@0.8.2"></script>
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

The reader's browser does all the work. So it doesn't matter whether your app is in Python, Java, Go, PHP or Ruby: send this page like any other.

## Add guides and a changelog

Write them in [Markdown](../writing/index.md), and list the files:

```js
Docly.create({
  title: "Acme",
  spec: "openapi.json",
  guides: ["guides/index.md", "guides/install.md", "guides/orders/refunds.md"],
  changelog: "CHANGELOG.md",
});
```

- **Add each new file to the list.** A browser can't see what's in a folder.
- **No API?** Leave out `spec`.
- **Folders become sections**, as on [other sites](../writing/index.md). The folder that all of them share, here `guides`, isn't one.
- **Pictures** are found from the HTML page, and not from the guide: `![Orders](images/orders.png)`.

Readers get the menu, search, tabs, diagrams and links between pages. If a file is missing, they see its name, and the other guides still work.

This suits a few guides, as the browser gets all of them first. For many, build a [static site](static-site.md).

## Let Google find each page

Pages normally have a `#` in their address, such as `/docs#/install`. Google ignores what's after it, so it sees one page. With `basePath`, each page gets an address of its own, such as `/docs/install`.

:::steps
### Say where your docs are

```html title="docs.html"
<!doctype html>
<meta charset="utf-8">
<title>Acme docs</title>
<script src="https://cdn.jsdelivr.net/npm/@damurka/docly@0.8.2"></script>
<script>
  Docly.create({
    basePath: "/docs",
    title: "Acme",
    guides: ["/guides/index.md", "/guides/install.md"],
  });
</script>
```

Start the address of every file with `/`: guides, pictures, `spec`, and the script if you host it yourself. Keep these files outside `/docs`.

### Send this page for every address below it

:::tabs
@tab Express
```js
app.use("/docs", (req, res) => res.sendFile("docs.html", { root: "." }));
```
@tab FastAPI
```python
@app.get("/docs")
@app.get("/docs/{page:path}")
def docs(page: str = ""):
    return FileResponse("docs.html")
```
@tab nginx
```nginx
location /docs {
    try_files /docs.html =404;
}
```
:::

### Check it

Open a page, such as `/docs/install`, and reload it. If you see your server's "not found", the second step is missing.
:::

Docly then gives each page its own title, description and main address (canonical) for search engines. Links with a `#` that people saved still work.

## Help other tools read your docs

Google runs the script, so it sees your text. Many AI tools and link previews don't. These files and lines tell them what's there. Update them when you add a guide.

### List your pages for search engines

Save this at the top of your site. It needs `basePath`, as an address with a `#` isn't a page of its own.

```xml title="sitemap.xml"
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://acme.dev/docs</loc></url>
  <url><loc>https://acme.dev/docs/install</loc></url>
</urlset>
```

Then say where it is:

```text title="robots.txt"
Sitemap: https://acme.dev/sitemap.xml
```

### Show AI tools your Markdown

Your guides are already files that they read well. Link to them at the end of your page. Readers only see this when scripts are off:

```html title="docs.html"
<noscript>
  <h1>Acme docs</h1>
  <p>Install Acme, take orders and give refunds.</p>
  <a href="/guides/install.md">Install</a>
</noscript>
```

Some tools also look for a list at the top of your site:

```markdown title="llms.txt"
# Acme

> Install Acme, take orders and give refunds.

## Guides

- [Install](https://acme.dev/guides/install.md): Set Acme up.
```

### Show a preview when a link is shared

Add these below the `<title>` of your page:

```html title="docs.html"
<meta name="description" content="Install Acme, take orders and give refunds.">
<meta property="og:title" content="Acme docs">
<meta property="og:description" content="Install Acme, take orders and give refunds.">
<meta property="og:image" content="https://acme.dev/docs.png">
```

Every page has the same preview, as your server sends the same file for each.

:::tip Want all of this done for you?
A [static site](static-site.md) has the full text and a preview for each page. It writes `sitemap.xml` and `llms.txt` too.
:::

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
| Addresses | `basePath` |
| Guides | `guides`, `changelog`, `guidesRoute`, `allowHtml`, `tocPlacement`, `pageLinks`, `editUrl`, `mermaidUrl`, `apiReferenceUrl` |
| Your API | `spec`, `documents`, `serverUrl`, `languages`, `splitPages`, `responses`, `responseObjects` |
| Looks | `title`, `theme`, `themePreset`, `accentColor`, `logoUrl`, `faviconUrl`, `customCss` |
| Header and footer | `headerLinks`, `helpLinks`, `versionLabel`, `footerText`, `signInUrl`, `signUpUrl` |
| Trying the API | `enableTryIt`, `tryItPosition`, `auth`, `oauth` |
| Your own services | `askAiEndpoint`, `feedbackEndpoint`, `personalize` (an address) |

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

## Put everything in the page

`spec` can be the document itself, and a guide can be its text. The page then opens without a web server too:

```js
Docly.create({
  spec: {
    openapi: "3.1.0",
    info: { title: "Acme API", version: "1.0" },
    paths: {},
  },
  guides: [
    { path: "index.md", source: "# Welcome\n\nStart here." },
    { path: "install.md", source: "# Install\n\nGet it." },
  ],
});
```

## Good to know

- **Keep the version in the address**, such as `@0.8.2`. Without it, a new release can change your page.
- **To host the script yourself**, copy `dist/ui/docly.js` from the npm package.
- **Everyone who opens the page can read all of it**, so don't put a key in `auth.values`.
- **OAuth:** the redirect address to register is the page's own, such as `https://acme.dev/api.html`. With `basePath`, register that address instead, such as `https://acme.dev/docs`.

## When to choose something else

| You want | Use |
|---|---|
| AI tools to read each page, or the best search results | A [static site](static-site.md) |
| Many guides, several languages or a PDF | A [static site](static-site.md) |
| To try an API that doesn't allow other sites (CORS) | [Docly in your app](../api/try-it.md#send-requests-through-your-app) |

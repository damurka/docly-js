---
title: Static site
description: Build plain files you can host anywhere.
icon: terminal
order: 1
---

One command turns your files into a website. Host it on [GitHub Pages, Netlify or any web server](#put-it-online).

```bash
npm install --save-dev @damurka/docly
npx docly build
```

Docly looks in your folder for these. You need at least one:

```text
openapi.yaml       ← your API (.json works too)
content/           ← your guides
  index.md
  public/          ← images and other files
```

Are yours somewhere else? Name them:

```bash
npx docly build --spec api/shop.yaml --guides docs --site-url https://docs.acme.dev
```

The site is now in the `dist` folder.

## What you get

:::facts
- :icon[globe] **A page for everything** Complete HTML, so it opens fast and search engines can read it.
- :icon[search] **Search** An index that works without a server.
- :icon[sparkle] **Ready for AI tools** A Markdown copy of each page, and `llms.txt`.
:::

## Put it online

The `dist` folder is ordinary files, so any host works. With these, your docs update each time you push:

:::tabs
@tab GitHub Pages
Follow the [GitHub Pages guide](github-pages.md). It has the whole workflow.
@tab Netlify
Add this file, then connect your repository in Netlify:

```toml title="netlify.toml"
[build]
  command = "npx --yes @damurka/docly build --config docs/docly.config.json"
  publish = "dist"
```
@tab Cloudflare Pages
Connect your repository, then set:

- **Build command:** `npx --yes @damurka/docly build --config docs/docly.config.json`
- **Build output directory:** `dist`
@tab Vercel
Add this file, then import your repository in Vercel:

```json title="vercel.json"
{
  "framework": null,
  "buildCommand": "npx --yes @damurka/docly build --config docs/docly.config.json",
  "outputDirectory": "dist",
  "trailingSlash": true
}
```
@tab nginx
Copy `dist` to your server:

```nginx title="nginx.conf"
server {
  server_name docs.acme.dev;
  root /var/www/docs;
  error_page 404 /404.html;

  location / {
    try_files $uri $uri/ =404;
  }
}
```
:::

:::note Docs under a path?
If your docs aren't at the root, such as `acme.dev/docs`, build with `--base /docs`.
:::

## See your changes as you write

```bash
npx docly dev --config docs/docly.config.json
```

Open `http://localhost:3000`. Pages reload when you save a guide, the OpenAPI document or the config file.

- It takes the same options as `docly build`, and `--port`.
- If a file has a mistake, the page says what to fix.

## Find links that lead nowhere

`docly build` checks every link and picture on your site:

```text title="docly build"
docly: 2 links lead nowhere:
    get-started/index.md: instal.md
    api/errors.md: /get-started/install#keys  (the page has no such heading)
```

Add `--strict` to stop the build when it finds one, such as in a workflow. Links to other sites aren't checked.

## Command options

| Option | What it's for |
|---|---|
| `--spec <file\|url>` | Your OpenAPI document, as JSON or YAML |
| `--guides <dir>` | A folder of [Markdown guides](../writing/index.md) |
| `--r-package <dir>` | An [R package](r-packages.md) to document |
| `--changelog <file>` | A Markdown changelog |
| `--public <dir>` | Images and other files to copy |
| `--title <text>` | The site's title |
| `--out <dir>` | The output folder. The default is `dist` |
| `--base <path>` | The path the site is served from, such as `/my-project` |
| `--site-url <url>` | The public address. Needed for `sitemap.xml` |
| `--config <file>` | A file with these and other options |
| `--strict` | Stop if a [link leads nowhere](#find-links-that-lead-nowhere), or a setting is misspelled |
| `--port <number>` | The port for `docly dev`. The default is 3000 |

## Use a config file

:::steps
### Create the file

Name it `docly.config.json`, `.js` or `.mjs`. Paths in it are relative to the file.

:::tip Prefer YAML?
Name it `_docly.yml`, and write the same options as `themePreset: ocean`. You can add comments with `#`.
:::

```json title="docs/docly.config.json"
{
  "title": "Acme API",
  "spec": "openapi.yaml",
  "guides": "guides",
  "themePreset": "ocean"
}
```

### Build with it

```bash
npx docly build --config docs/docly.config.json
```
:::

See [every option](../configure/options.md) you can put in it.

:::tip Have a server too?
[Express](express.md#keep-the-settings-in-a-file) and [Next.js](nextjs.md#keep-the-settings-in-a-file) can read the same file. For a .NET site, use its own: `--config appsettings.json`.
:::

## Build a site without an API

Put your Markdown files in a folder called `content`, and run `npx docly build`. That's all.

To set a title or another folder, add a config file:

```json title="docly.config.json"
{
  "title": "Handbook",
  "spec": false,
  "guides": "docs"
}
```

`docs/install.md` becomes `/install`. See [how to write guides](../writing/index.md).
